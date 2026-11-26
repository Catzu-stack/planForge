# PlanForge AI 2.6 — UI/UX refinement

Base: existing V2.5.1 ZIP (including Gemini connection diagnostics). No new npm dependencies. Server API, deterministic financial engine and document export implementation are unchanged.

## 1. Design system
- `public/style.css`, `public/index.html`: light neutral sidebar and workspace, green accents, restrained cards, responsive navigation, keyboard focus, reduced-motion support, status feedback.
- `public/overview.js`: dashboard with projected year-one revenue, operating expenses, operating profit and month-one break-even; gross-margin ring and five-year revenue trend; recent project cards and planning warnings. Large amounts use compact currency notation, full figures in title/aria-label. No hardcoded example values in the live dashboard.

## 2. Five-step workflow
- `public/wizard.js`, `public/app.js`, `public/model.js`: exactly five steps, only idea required, skip/back/review, auto-save, quick start, hidden optional legacy questions, contextual AI and customer segments. Retains all former answer keys. Schema v4 maps former step indexes to five-step indexes and records original index. Old localStorage key is unchanged. A migration backup is attempted when possible.
- `public/wizard-finance.js`: optional draft preview from one profile API call or current model, editable per-stream prices/volumes and startup/fixed totals, confirmation before active assumptions change. Advanced cost totals rescale existing category allocations proportionally. The original financial model remains the source of all totals. Accepting a preview locks it by default for subsequent generation; the preview consumes an extra request in live mode. Changing currency requires explicit confirmation; no FX conversion. A separate financial simulator remains available.
- The advisor uses current wizard context and existing API cap. Suggestions are accepted explicitly; source metadata recorded. No online market research introduced.

## 3. Quality checks
- `npm test`: 28 passed, 0 failed, including updated five-step tests and original finance, export, API and connectivity regression tests. Module event harness covers full five-step navigation, demo estimates and generation; actual demo HTTP API smoke remains in suite.
- 24 static Chromium layout checks: overview plus five wizard steps at 1440, 834, 390 and 320px; no document-width overflow. See QA_VISUAL.txt and QA_TEST_OUTPUT.txt.
- Original V2.5.1 `server/`, `public/finance.js` and `public/exports.js` unchanged. No live key used. Chromium blocks navigation to localhost (`ERR_BLOCKED_BY_ADMINISTRATOR`); screenshots render real application-generated HTML with illustrative data, not a live end-to-end session. Full keyboard/mobile interaction, PDF print and live Gemini generation require local acceptance testing. Previous README contains setup and diagnostics.
