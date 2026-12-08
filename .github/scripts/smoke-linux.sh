#!/usr/bin/env bash
set -euo pipefail

workdir="$(mktemp -d)"
trap 'rm -rf -- "$workdir"' EXIT
cd "$workdir"
export XDG_DATA_HOME="$workdir/data"
export XDG_RUNTIME_DIR="$workdir/runtime"
mkdir -m 700 "$XDG_RUNTIME_DIR"

ldd /usr/bin/discrete > libraries.log
if grep -F 'not found' libraries.log; then
  exit 1
fi

xvfb-run -a -e "$workdir/xvfb.log" bash -euc '
  wm_pid=
  if command -v openbox >/dev/null; then
    openbox > wm.log 2>&1 &
    wm_pid=$!
  fi
  /usr/bin/discrete > app.log 2>&1 &
  app_pid=$!
  trap "kill $app_pid $wm_pid 2>/dev/null || true" EXIT
  for ((attempt=0; attempt<40; attempt++)); do
    if xdotool search --onlyvisible --name "^Discrete[.]" >/dev/null 2>&1 &&
       test -s "$XDG_DATA_HOME/local.discrete.study/study.sqlite3" &&
       kill -0 "$app_pid" 2>/dev/null; then
      exit 0
    fi
    kill -0 "$app_pid" 2>/dev/null || break
    sleep 0.5
  done
  xdotool search --name ".*" getwindowname %@ >&2 || true
  find "$XDG_DATA_HOME" -maxdepth 3 -type f >&2 || true
  exit 1
' || {
  cat "$workdir/xvfb.log" "$workdir/app.log" >&2
  if test -f "$workdir/wm.log"; then cat "$workdir/wm.log" >&2; fi
  exit 1
}
