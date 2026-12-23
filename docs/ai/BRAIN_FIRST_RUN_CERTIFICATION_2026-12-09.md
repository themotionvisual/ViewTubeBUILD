# Brain first-run certification (task 19)

Status: implemented 2026-12-09. Owner:
`src/services/brain/firstRunCertification.ts`,
`src/components/brain/BrainFirstRunCard.tsx`.

## Why the states are separate

A creator's first attempt at the Brain fails in four different ways, and one
"something went wrong" message serves none of them. Each state below gets its own
headline, explanation, and remedy:

| State | Meaning | Remedy offered |
| --- | --- | --- |
| `no_key` | no key saved in this browser | open key settings, or use a hosted plan |
| `invalid_key` | Google rejected the key | paste a fresh key from AI Studio |
| `quota_exhausted` | key works, quota is spent (or the account's credit balance is zero) | wait for the window, raise the limit, or top up |
| `insufficient_evidence` | the key works but there is nothing to answer from | connect the channel or import a CSV |
| `ready` | key plus evidence | a starter question that the evidence can support |

`insufficient_evidence` is deliberately a blocking state. A Brain with no data
would either invent an answer or answer from general knowledge while sounding
like it read the creator's channel, and both are worse than saying so.

A zero credit balance is reported as `quota_exhausted` rather than as a key
problem, because the fix is different: top up, not repaste.

## Starter question

The question is chosen from the evidence, not hard-coded:

- two or more evidence rows: "Which of my recent videos gained the most watch
  time, and why do you think that is?"
- exactly one row: "What does the data I have here show about my channel this
  month?"
- no rows: no question at all, because there is nothing to ask.

## Cited answers

`certifyAnswerCitations(answer, evidenceIds)` checks a generated answer against
the evidence pack that was actually supplied and fails when:

- the answer cites nothing (ungrounded), or
- it cites an id that was never supplied (fabricated).

It reports which supplied rows went uncited so the prompt can be tightened
without guessing. Only ids matching `ev_…` count as citations, which keeps prose
containing the word "evidence" from passing as grounding.

## What is wired and what is not

`BrainFirstRunCard` renders the state and, when the state is `ready`, offers the
starter question through `onAsk`. It opens the existing key dialog for the two key
states. It reads the key through `useGeminiKey`, so it reflects the real stored
credential rather than a duplicate of it.

Not wired: the answer-citation check is not yet called inside the Brain's answer
pipeline. It is available, tested, and ready to gate a response; enforcing it in
the pipeline is the remaining step, and it is not claimed as done here.

## Tests

`src/services/brain/__tests__/firstRunCertification.test.ts` (12):

- each blocking state, its headline and remedy;
- zero credits reading as quota exhaustion;
- no evidence refusing to offer a question;
- the starter question narrowing with a single row;
- citation pass, uncited answer, fabricated id, and uncited-row reporting;
- the mapping from key validation to key state.
