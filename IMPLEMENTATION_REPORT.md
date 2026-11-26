# PlanForge AI 2.5 — implementation and QA report

## Scope and baseline

This is an enhancement of the supplied `planforge-ai-v2.zip`, not a separate application. Inspected the existing frontend, backend, configuration, exporters, tests and documentation. The eight pre-existing tests passed before modifications. The original Node.js/vanilla JavaScript architecture, Gemini provider, ES modules, localStorage key, seven section definitions, demo mode and Office/JSON/print exporters were retained. No external npm dependencies were added.

## Milestone 1 — Guided experience

**Files:** `public/model.js`, `public/wizard.js`, `public/app.js`, `public/style.css`, `public/index.html`.

Implemented 10-step EN/FR wizard with idea/discovery paths, individual identity questions, editable review, saved progress, back/continue, optional answers and quick start. Added schema version 3 with additive fields and best-effort small-workspace V2 migration backup. Existing IDs, drafts, evidence and finance are retained. Generation still saves profile before dossier, supporting dossier-only retry. Tests: additive migration, JSON roundtrip, wizard step movement and rendering, workspace module smoke harness. Outstanding: browser-local reload and keyboard/mobile acceptance checks on user's machine.

## Milestone 2 — AI intelligence

**Files:** `server/advisor.mjs`, `server/index.mjs`, `server/autoplan.mjs`, `server/agents.mjs`, `public/advisor-ui.js`, `public/wizard.js`, `public/app.js`.

Added contextual `/api/advisor` through existing Gemini service and cap. Validated structured advice and 3–5 qualitative audience segments. Context includes wizard answers, actual calculated results, evidence and recent advice. User explicitly chooses whether to apply suggested text or audience segments; confirmed fields and locked finance are preserved. Repeated identical consecutive advice uses the existing response. Demo mode supplies labelled illustrative responses. Profile prompt requests multi-stream finance and audience data, with single-stream fallback if the optional advanced object is omitted. Tests: demo advisor, response rejection, bilingual rendering, advanced profile validation and currency locking, HTTP integration. Outstanding: live Gemini JSON generation with the user's configured model/key; no live search grounding, and free-text constraints still require human verification.

## Milestone 3 — Financial intelligence

**Files:** `public/finance.js`, `public/simulator.js`, `public/charts.js`, `server/advisor.mjs`, `public/app.js`.

Expanded the deterministic engine: 60 monthly periods, 5 annual summaries, multiple streams, direct cost allocation, fixed/startup categories, recurring customers where applicable, ramp-up, calendar seasonality, editable scenarios and tax/interest inputs. Added live recalculation, charts, cost distribution, funding gap, break-even, ROI and payback, and non-mutating base-case what-if comparisons. Legacy inputs and numerical outputs are preserved. Tests: five illustrative business types, independent scenarios, monthly/annual aggregates, margin, payback, zero sales, negative cash, validation, what-if and rendering. Outstanding: model is simplified, not a full accounting or tax engine; cumulative cash is investment recovery rather than bank balance. What-if directly supports volume/fixed expense adjustments; other changes are made in the simulator.

## Milestone 4 — Dashboard and exports

**Files:** `public/app.js`, `public/style.css`, `public/exports.js`, `public/index.html`.

Upgraded selected-project projection cards, project counts, recent projects, missing information, warnings and quick actions. Retained original planning, evidence, settings, project management and navigation. Updated PDF/Word report blocks and pitch deck. Advanced XLSX includes eight sheets with scenario annual/monthly snapshots and revenue by stream; legacy XLSX formulas retained. JSON includes new fields. Tests: Office ZIP/XML structure, exact fixture values, legacy formulas and navigation markup. Additional verification: opened advanced DOCX with python-docx, advanced and legacy XLSX with openpyxl, and PPTX with python-pptx; all package XML parsed. Test fixture: NGN 1,500,000 month-one revenue and NGN 18,000,000 year-one revenue matched engine and workbook. Outstanding: advanced XLSX is a calculated snapshot rather than a formula-linked workbook; edit in the app to recalculate. PDF print and real visual fidelity not tested.

## Milestone 5 — Verification

**Files:** `tests/core.test.mjs` (unchanged), `tests/upgrade.test.mjs`, `tests/api.test.mjs`, `tests/workspace.test.mjs`, `README.md`, `IMPLEMENTATION_REPORT.md`, `package.json`.

- `npm test`: **22 tests passed, 0 failed**, including all eight original tests.
- All frontend and backend JS modules passed `node --check`.
- Local HTTP smoke exercised status, demo profile, dossier, single section, audience, financial what-if, invalid inputs, no-key live rejection, cross-origin rejection, static module serving and `.env` not served.
- Workspace module smoke exercised app startup against V2 data, main navigation, wizard input saving and next/back; direct render tests covered all 10 screens in English and French. These tests use a lightweight mock DOM rather than a real browser.
- Business fixtures: Kano restaurant, French e-commerce, software consultancy, Nigerian agriculture, photography. Figures are synthetic test data.
- Office package parsing and forecast values verified as above.

**Blocked checks:** Real Chromium navigation to localhost returned `net::ERR_BLOCKED_BY_ADMINISTRATOR`; real browser interactions, visual/responsive layout, browser printing, and accessibility audit are not certified. No private Gemini API key was available for live generation, so live Google model behavior is not certified. Retain the same `.env` when upgrading. No market research is independently verified. Local storage quotas and Google usage limits still apply.

**Design decisions:** Retained the navy/off-white/green identity, native controls and original navigation. Wizard and advanced modules are separate from the legacy workspace shell. Existing single-stream workbook formulas were preserved; advanced exports deliberately use exact calculated snapshots instead of incorrect legacy formulas. The version is suitable as a portfolio demonstration candidate after completing the local acceptance checks in README, not certified production SaaS software.
