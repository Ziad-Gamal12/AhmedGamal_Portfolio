#!/bin/sh
# Rebuild source/dist and (re)start a preview server on it.
# Usage: sh tools/review/serve.sh [port=8013] [--no-build]     (works from any folder)
# The build recreates dist/, so a server started before it serves a deleted folder: always restart through this script.
ROOT=$(cd "$(dirname "$0")/../.." && pwd)   # .../source
PORT=${1:-8013}
if [ "$2" != "--no-build" ]; then (cd "$ROOT" && node tools/build.mjs | tail -1); fi
pkill -f "http.server $PORT" 2>/dev/null; sleep 0.3
cd "$ROOT/dist" && (nohup python3 -m http.server "$PORT" > "/tmp/srv$PORT.log" 2>&1 &)
sleep 0.8; curl -s -o /dev/null -w "$PORT %{http_code}\n" "http://localhost:$PORT/"
