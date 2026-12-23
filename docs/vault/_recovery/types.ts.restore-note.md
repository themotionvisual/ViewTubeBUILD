# CRITICAL: src/types.ts recovery

Commit `57920d64` accidentally replaced `src/types.ts` with the literal string `PLACEHOLDER`.

**Restore immediately** from the last good blob:

```bash
git checkout 4269cefdcb154b342295954dec59fc78317f336e -- src/types.ts
```

Then add to `VaultAsset`:

```ts
projectIds?: string[]
groupId?: string | null
```

Or use the patched local content from the agent workspace (50805 bytes, includes `groupId` and `projectIds`).

Do not leave `PLACEHOLDER` on the branch.
