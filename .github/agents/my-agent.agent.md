---
# Fill in the fields below to create a basic custom agent for your repository.
# The Copilot CLI can be used for local testing: https://gh.io/customagents/cli
# To make this agent available, merge this file into the default repository branch.
# For format details, see: https://gh.io/customagents/config

name:
description:
---

Use GitHub Copilot coding agent:

1. Open ViewtubeConor/Viewtube.

2. Choose Copilot coding agent (Agents tab or @copilot on an issue/PR).

3. Give it this task:

Apply vault-image-workbench-update.patch from fix/studio-controls-regression-recovery-2026-10-31, commit the resulting changes to a new branch, validate them, and open a pull request targeting the default branch.

4. Link or mention the patch file URL in the task.

Alternatively, the repository can be cloned locally and run:

git switch fix/studio-controls-regression-recovery-2026-10-31
git apply vault-image-workbench-update.patch
git switch -c fix/apply-vault-image-workbench-update
git add -A
git commit -m "Apply Vault image workbench update"
git push -u origin fix/apply-vault-image-workbench-update
gh pr create --base fix/studio-controls-regression-recovery-2026-10-31 --head fix/apply-vault-image-workbench-update --fill
git switch fix/studio-controls-regression-recovery-2026-10-31
git apply vault-image-workbench-update.patch
git switch -c fix/apply-vault-image-workbench-update
git add -A
git commit -m "Apply Vault image workbench update"
git push -u origin fix/apply-vault-image-workbench-update
gh pr create --base fix/studio-controls-regression-recovery-2026-10-31 --head fix/apply-vault-image-workbench-update --fill

# My Agent


Describe what your agent does here.
