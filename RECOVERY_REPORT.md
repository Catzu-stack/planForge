# PlanForge AI 2.6.2 — Step 5 maintenance release

## Findings
Step 5 invokes `/api/profile` and then `/api/dossier`, which requests all seven sections in one structured JSON response. Planning Agent uses `/api/generate` for each individual section. Both use the same Gemini configuration. The backend translates HTTP 503 into “Gemini temporarily unavailable.” Without the user's actual status/terminal output, the underlying service failure and failing stage cannot be confirmed.

## Changes
- `public/generation.js`: preserve HTTP status, error codes and failing route; offer sequential recovery through `/api/generate` after eligible bulk failures; stage drafts, resume interrupted runs, invalidate checkpoint when context changes.
- `public/app.js`: stage-specific errors, explicit permission for extra calls, local allowance display, one optional profile retry; keep existing drafts until completion.
- `server/index.mjs`: safe route and HTTP status logs.
- `public/index.html`, `package.json`: version metadata.
- `tests/generation-recovery.test.mjs`: simulated service outage, interrupted recovery, quota/permission/DNS errors, changed assumptions and safe payloads.
- `README.md`: upgrade and recovery instructions.

No changes to CSS, financial calculations, exports, provider, storage key, or dependency requirements.

## QA
`npm test`: 33 passing tests, including the previous 28 and five targeted recovery tests. See QA_TEST_OUTPUT.txt. Live Gemini requests using a real key and full browser testing were not performed. Recovery can still fail if Gemini remains unavailable or the quota is exhausted. The normal two-stage approach remains unchanged.
