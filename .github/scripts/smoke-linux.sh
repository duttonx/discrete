#!/usr/bin/env bash
set -euo pipefail

workdir="$(mktemp -d)"
trap 'rm -rf -- "$workdir"' EXIT
cd "$workdir"
export XDG_DATA_HOME="$workdir/data"

ldd /usr/bin/discrete > libraries.log
if grep -F 'not found' libraries.log; then
  exit 1
fi

xvfb-run -a bash -euc '
  /usr/bin/discrete > app.log 2>&1 &
  app_pid=$!
  trap "kill $app_pid 2>/dev/null || true" EXIT
  if ! timeout 30s xdotool search --sync --onlyvisible --name "^Discrete[.]"; then
    cat app.log >&2
    exit 1
  fi
  sleep 2
  kill -0 "$app_pid"
  test -s "$XDG_DATA_HOME/local.discrete.study/study.sqlite3"
'
