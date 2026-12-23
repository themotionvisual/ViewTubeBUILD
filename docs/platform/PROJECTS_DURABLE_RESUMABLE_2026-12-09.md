# Durable, resumable projects (task 20)

Status: implemented 2026-12-09. Owner:
`src/services/projects/durableProjectStore.ts`.

## What was wrong

A project lived in the browser that created it. Closing the tab on a phone lost
it; opening the same account on a laptop never showed it. Nothing in the record
said which creator or channel it belonged to, so two channels in one account
shared a namespace, and a retried save after a timeout could create a second copy
of the same project.

## Identity and scope

`projectIdentity(scope, title)` is `creatorId::channelId::slug`. Consequences:

- the same title on two channels is two projects;
- the same title retried on the same channel is the same project;
- a project can never be listed outside its creator and channel, because every
  read filters on both.

`channelId: null` is a real scope (pre-connection drafts), not a wildcard.

## Writing

`save(scope, { title, payload })` upserts by identity. Retrying a timed-out save
updates the existing record and keeps its original `id` and `createdAt`; only
`updatedAt` and `payload` change. Concurrent duplicate submissions converge on
one record, which is what a double-click produces.

## Durability, stated plainly

Every record carries `durability`:

- `server` — the write reached the server;
- `browser_only` — it did not, and the local copy is the only one.

If the server is unreachable the store still accepts the write, keeps it locally,
and returns `browser_only`. It never reports a project as saved server-side when
it is not. `describeDurability()` returns the count and a sentence the UI can
render, and `clearBrowserOnlyProjects()` removes local drafts for a reset or
sign-out.

`list()` treats the server as the record of truth and appends only local rows
whose identity the server does not already have, so a project cannot appear
twice.

## What is not done

- No server route or Postgres table for projects is added here; the store takes a
  `ProjectTransport`, and until one is supplied at boot the store runs in
  clearly-labelled browser-only mode. Wiring the transport to an API route is the
  next step.
- Existing project surfaces (`ProjectBuilder`, `ProjectStudioCanonical`, the
  Kanban workspace) are not yet migrated onto this store; they keep their current
  persistence until that cutover.

## Tests

`src/services/projects/durableProjectStore.test.ts` (12): identity scoping and
normalisation, server save, offline fallback and disclosure, clearing local
drafts, idempotent retry, concurrent duplicates, channel isolation, creator
isolation, reload resume, and delete scoped to the caller.
