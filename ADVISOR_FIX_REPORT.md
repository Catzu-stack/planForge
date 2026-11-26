# V2.6.3 contextual advisor maintenance

Base: V2.6.2. No changes to financial formulas, project schema, dossier recovery algorithm, exports or third-party dependencies.

## Confirmed code-level defects
- Advisor results could become hidden in a collapsed details panel after re-rendering. Failures were visible only briefly as toasts.
- A custom typed question took precedence over the intention of Improve/Explain/Alternatives buttons.
- Ordinary advice was treated as strict structured JSON, unlike the working individual Planning Agent. This was a potential source of upstream incompatibility, not a verified explanation for the user's live errors.
- The local request allowance was not displayed in the advice panel; full-dossier recovery can consume many requests.

## Changes
- Keep advisor open, show persistent success/error with code, preserve typed question on error, allow explicit retry or labelled demo fallback.
- Contextual buttons retain action intent; blank Ask advisor uses contextual review question. Live consent per project/page session. Financial advisor mode selector restored. Advisor payload excludes recovery drafts and other UI-only state and limits draft excerpts.
- Advice/financial requests use ordinary Gemini generation; parse JSON or fenced JSON, accept readable prose when appropriate; audience requests retain structured generation and 3–5 segment validation. No silent demo fallback, automatic extra Gemini requests or automatic changes to confirmed fields.
- Distinguish local request cap, provider status, incomplete response and invalid advice.

## Validation
37/37 automated tests passed (QA_TEST_OUTPUT.txt), including the existing suite, simulated UI action handlers, response parsing, compact context, and real local HTTP server with mocked upstream Gemini for text, audience, 503, request cap and demo. The mock uses no real Google API call. Full interactive browser and live Google verification remain outstanding. The actual provider error for the user's machine is unknown; use the persistent error message and npm run test:gemini if still failing.
