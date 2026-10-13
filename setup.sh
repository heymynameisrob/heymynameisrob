#!/usr/bin/env bash
set -euo pipefail

readonly SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

printf 'setup.sh is retained for compatibility. Running setup init.\n'
exec "$SCRIPT_DIR/setup" init
