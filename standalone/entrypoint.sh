#!/bin/bash
#
# entrypoint for JoinMarket NG on StartOS
#
# joinmarket-ng reads its configuration from environment variables (highest
# priority) and from a TOML file ($JOINMARKET_DATA_DIR/config.toml). Env vars
# use the SECTION__KEY convention (double underscore), e.g. BITCOIN__RPC_URL,
# NETWORK_CONFIG__NETWORK. StartOS sets all of them in the daemon definition;
# this image sets only fixed localhost/Tor defaults in the Dockerfile.
#
# This entrypoint does NOT generate config.toml — everything the user could
# change travels through env vars, and mainnet-only values are hardwired.
#
# See:
#   https://github.com/joinmarket-ng/joinmarket-ng/blob/main/jmcore/src/jmcore/data/config.toml.template
#   https://github.com/joinmarket-ng/joinmarket-ng/blob/main/jmcore/src/jmcore/settings.py
set -e

# JOINMARKET_DATA_DIR is set in the Dockerfile; DATADIR is kept for backwards
# compatibility with the legacy standalone image.
DATADIR=${JOINMARKET_DATA_DIR:-${DATADIR:-/root/.joinmarket-ng}}
export JOINMARKET_DATA_DIR="$DATADIR"

# ensure joinmarket-ng data directory exists
mkdir --parents "$DATADIR"

# ensure log directory structure exists
mkdir --parents /var/log/jam-ng/jmwalletd
mkdir --parents /var/log/jam-ng/obwatcher
mkdir --parents /var/log/jam-ng/tor

# optional: remove leftover wallet lockfiles from unclean shutdowns
if [ "${REMOVE_LOCK_FILES,,}" = "true" ]; then
    echo "Removing leftover wallet lockfiles before startup..."
    rm --force --verbose "${DATADIR}"/wallets/.*.jmdat.lock || true
fi

# generate ssl certificates for jmwalletd
if [ ! -f "${DATADIR}/ssl/key.pem" ]; then
    subj="/C=US/ST=Utah/L=Lehi/O=Your Company, Inc./OU=IT/CN=example.com"
    mkdir --parents "${DATADIR}/ssl/" \
      && pushd "$_" \
      && openssl req -newkey rsa:4096 -x509 -sha256 -days 3650 -nodes \
         -out cert.pem -keyout key.pem -subj "$subj" \
      && popd
fi

# Bitcoin RPC wait.
#
# Configuration is read from env vars set by StartOS:
#   BITCOIN__RPC_URL=http://host:port
#   BITCOIN__RPC_USER, BITCOIN__RPC_PASSWORD
#   BITCOIN__RPC_COOKIE_FILE              (alternative to user/password)
#
# jmwalletd serves the JAM UI even while Bitcoin is unreachable, but wallet
# creation and sync fail until the backend answers, so wait for a valid RPC
# response first when an RPC URL is configured. There is no block-height gate:
# on mainnet an IBD node answers getblockchaininfo long before it is usable,
# and the service keeps running (with errors surfaced in JAM) either way.
rpc_url="${BITCOIN__RPC_URL:-}"
rpc_user="${BITCOIN__RPC_USER:-}"
rpc_password="${BITCOIN__RPC_PASSWORD:-}"
rpc_cookie_file="${BITCOIN__RPC_COOKIE_FILE:-}"

if [ -n "${rpc_url}" ]; then
    rpc_call() {
        local method="$1"
        local params="${2:-[]}"
        local auth
        if [ -n "${rpc_cookie_file}" ] && [ -f "${rpc_cookie_file}" ]; then
            auth="$(cat "${rpc_cookie_file}")"
        else
            auth="${rpc_user}:${rpc_password}"
        fi

        curl --silent --location \
             --user "${auth}" \
             --header "Content-Type: text/plain" \
             --data "{\"jsonrpc\":\"1.0\",\"id\":\"jmng-entrypoint\",\"method\":\"${method}\",\"params\":${params}}" \
             "${rpc_url}"
    }

    echo "Waiting for Bitcoin at ${rpc_url} to accept RPC requests..."
    until rpc_call "getblockchaininfo" | python3 -c "import sys,json; d=json.load(sys.stdin); sys.exit(0 if d.get('result') else 1)" 2>/dev/null
    do
        sleep 5
    done
    echo "Bitcoin RPC is accepting requests."
else
    echo "BITCOIN__RPC_URL is not set; skip waiting for Bitcoin."
fi

# shellcheck source=/dev/null
source /opt/venv/bin/activate

exec /init
