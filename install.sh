#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
if [[ $# == 0 ]]; then
  echo 'Pilih tujuan dengan ./install.sh --dest DIREKTORI atau baca AGENTS.md langsung.'
  exec python3 "$ROOT/tools/skills.py" list
fi
exec python3 "$ROOT/tools/skills.py" link "$@"
