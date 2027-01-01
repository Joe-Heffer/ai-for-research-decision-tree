#!/bin/bash
# Prepares a Claude Code cloud session: development tools and the pre-commit hook.
set -euo pipefail

# Leave people's own machines alone.
[ "${CLAUDE_CODE_REMOTE:-}" = "true" ] || exit 0

cd "$CLAUDE_PROJECT_DIR"
npm ci --no-audit --no-fund

export PATH="$HOME/.local/bin:$PATH"
command -v pre-commit >/dev/null || uv tool install pre-commit || pipx install pre-commit
pre-commit install --install-hooks
