#!/usr/bin/env bash
# Dry run by default. --apply moves files byte-for-byte. Run in a git checkout on a new branch.
# Afterwards add INDEX.md and manifest entries per archive/removed/README.md and run docs governance tests.
set -euo pipefail
APPLY=${1:-}
DEST=archive/removed/brain-phase1
FILES=(
  "docs/brain/AI_BRAIN_WORKSPACE_PHASE2_DISCOVERY.md"
  "docs/brain/AI_BRAIN_WORKSPACE_PHASE3_COMPOSER_DRAFT_RECOVERY.md"
  "docs/brain/AI_BRAIN_WORKSPACE_PHASE3_COMPOSER_HANDOFF.md"
  "docs/brain/AI_BRAIN_WORKSPACE_PHASE3_CONVERSATION_COMPOSER.md"
  "docs/brain/AI_BRAIN_WORKSPACE_PHASE4_LOCAL_DRAFT_RECOVERY.md"
  "docs/brain/BRAIN_HUB_FRONTEND_CLARITY_PLAN.md"
  "docs/brain/BRAIN_HUB_UI_REDESIGN.md"
  "docs/brain/BRAIN_SHARED_CONVERSATION_CONTROLLER_PHASE_2_2026-09-12.md"
  "docs/brain/PUBLIC_PAGE_RESOLVER_COMPLETION.md"
)
mkdir -p "$DEST"
for f in "${FILES[@]}"; do
  [ -f "$f" ] || { echo "missing: $f"; continue; }
  echo "== $f"
  grep -rIl --exclude-dir=node_modules --exclude-dir=.git --exclude-dir=archive -F "$(basename "$f")" . | grep -v "^\./$f$" | sed "s/^/   ref: /" || true
  if [ "$APPLY" = "--apply" ]; then git mv "$f" "$DEST/"; fi
done
