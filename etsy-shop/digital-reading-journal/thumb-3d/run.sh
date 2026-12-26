#!/bin/sh
# run.sh <assets-dir> <out.png> <width> <samples> '<json options>'
"$1/venv/bin/python" -W ignore "$(dirname "$0")/scene.py" "$@" 2>&1 | grep -E "Error|error|Saved|Traceback|line " 
