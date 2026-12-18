#!/bin/sh
# Starts Trip Check and opens it. Needs only Python 3. Stop with Ctrl+C.
cd "$(dirname "$0")" || exit 1
( sleep 1; (xdg-open http://127.0.0.1:8770/rider.html || open http://127.0.0.1:8770/rider.html) >/dev/null 2>&1 ) &
exec python3 server.py "$@"
