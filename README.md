# PlanForge AI 2.6.8

**Guided business planning and financial intelligence, powered by Gemini.**

PlanForge AI 2.6 refines V2.5.1 in place. It remains a local-first application using HTML, CSS, vanilla JavaScript, Node.js 22+, ES modules and browser localStorage. No external npm dependencies, database or paid hosting are required for local use. Google API access and free quotas depend on the model and project in your Google account.

## 1. Upgrade from V2.0 / V2.5 / V2.5.1

1. In the old application, open **Settings / Back up all projects**. Keep the JSON backup and original V2 directory.
2. Stop the old server with `Ctrl+C`.
3. Extract the V2.6.8 ZIP into a separate directory. Copy your **existing `.env` file** into the extracted `planforge-ai` folder, beside `package.json`. Do not share it or commit it to Git. Retain your working Gemini model and API key.
4. Open the folder in VS Code and run `npm start`. Node.js 22+ is required; **no `npm install` is needed**. Alternatively use `start-windows.bat`.
5. Open the same browser and exact URL as before (normally `http://127.0.0.1:3000`). Existing projects are stored under the original `planforge-v1` localStorage key. `localhost` and `127.0.0.1` are different browser origins. If necessary, use **Settings / Import backup**.

The schema extension is additive (`schemaVersion: 4`). Previous financial inputs, drafts, evidence, IDs and unknown fields are retained. Advanced forecasting is activated when financial assumptions are edited in the simulator or an advanced AI profile is generated. Small legacy workspaces receive an additional best-effort local migration backup under `planforge-v2-migration-backup`; storage limits can prevent that extra copy. Keep the manual JSON backup regardless. Imported copies receive new IDs, as in V2. To roll back, retain the original V2 directory and import the pre-upgrade backup instead of expecting V2 to understand the advanced model.

## 2. Fresh installation

Install Node.js 22+ from https://nodejs.org/. Launch with `npm start` for demo mode. To enable live Gemini, create or reuse a free-tier key at https://aistudio.google.com/apikey, copy `.env.example` to `.env`, set `GEMINI_API_KEY` and a model supported by your key. Restart Node. Your previous configuration is the recommended starting point; the example model name is not a guarantee of current availability.

```powershell
Copy-Item .env.example .env
npm start
```

The key stays on the Node server. The app binds to loopback by default. It is not designed for unauthenticated public hosting. Check https://aistudio.google.com/usage and https://ai.google.dev/gemini-api/docs/pricing before live use. The local per-process request cap is not a guarantee of free Google usage. Do not enable billing if zero expenditure is essential. Google can process project content submitted in live mode; review applicable terms and avoid confidential data.

## 3. Guided workflow

New projects start with the six-step wizard. Only a business idea is required; unknown information may be left blank. Use the contextual AI buttons or **Quick start** to retain the keyword-first workflow.

1. **Your business idea** — description, optional location and business status.
2. **Products & customers** — offerings and audience. Generate, edit or select suggested customer segments. Additional offer details are optional.
3. **Business model & operations** — revenue, sales channels and resources. Prior detailed wizard questions remain available in an optional collapsed group.
4. **Financial starting point** — budget, currency and known prices/sales. Request a financial estimate or enter/edit your own figures; a separate editable preview does not modify the active model until accepted. Startup and recurring cost totals proportionally rescale existing category allocations (or populate Other if no costs exist). Stream prices and volumes remain individually editable. For advanced assumptions use Financial Model.
5. **Review & generate** — verify answers, accepted assumptions and document language; edit any step; run the existing two-stage plan generation or retry the dossier alone after a successful profile.
6. **Export your plan** — automatically opens after successful generation. Review the business plan or generate the printable PDF using the existing browser Save as PDF dialog, without additional Gemini calls. Incomplete or stale drafts must be regenerated before the wizard export is available. Other export formats remain in the Document Centre.

Your wizard inputs are saved as you type. Previously saved ten-step wizard answers are retained; progress maps `[0,0,1,1,2,3,4,4,4,4]` from old zero-based steps to new zero-based steps. The old step is preserved in `wizard.legacyStep`; `planforge-v25-migration-backup` keeps a copy of the old workspace when browser storage permits. Export a JSON backup before upgrading. Financial estimates requested before final generation consume one additional API request; accepting a preview locks its financial inputs for generation unless you uncheck the keep-current-finance option. Free-tier limits still apply. Existing projects and the old financial calculation/export logic remain unchanged.

The compact advisor sits below the wizard and Planning Agent rather than beside them. It displays the question box, action buttons and most recent response; older responses and quota information are collapsible. Proposed text is never automatically applied. Accept or modify the suggestion, or edit the fields directly. Audience hypotheses remain separate until you choose to use them. No live web research is performed.

### Step 5: recovering from temporary Gemini errors (2.6.2)

The normal workflow still uses two requests. If the profile request fails with a recoverable temporary error, the app offers one additional profile attempt. If the full dossier request fails with a temporary service/timeout or invalid-output error, it offers up to seven smaller requests via the Planning Agent endpoint. These require explicit approval and count toward both the local request cap and Google usage. Quota and permission failures are not automatically retried. No automatic switch to demo mode is performed by recovery.

If an individual request fails, completed replacement sections are staged in localStorage, separately from existing drafts. Use **Retry dossier only** on Step 5 to continue; unchanged inputs and the same generation mode are required for staged sections to be reused. A new profile generation or changed inputs invalidate the checkpoint. Existing sections are replaced only when all seven new sections are available. Error messages identify Stage 1 or Stage 2 and HTTP status where available. The server logs the route and safe HTTP error code, never the API key.

For persistent errors run `npm run test:gemini` and inspect the server terminal. If you hit a quota, wait for quota availability; restarting the server only resets its local counter, not Google's quota. The maintenance release has simulated HTTP 503 recovery tests but no live request with a real user key.

## 4. Contextual AI advisor and audience intelligence

**V2.6.3 maintenance:** Advice and financial interpretation use the same ordinary Gemini text-generation transport as the individual Planning Agent. The server accepts valid JSON, fenced JSON, or readable advice text (audience data still requires validation). The panel stays open and shows a persistent result or error with Retry advice and, for live failures, Try demo instead. Demo output is labelled, never silently substituted. The remaining local request allowance appears under AI usage & information in the advisor. The default cap of 15 includes all live requests, including unsuccessful ones and section recovery. Check Google usage before raising the cap; restarting only resets the local cap. Live advisor requests require consent once per project per page session.

**V2.6.4:** Temporary live service, selected network and invalid-output failures can trigger one automatic retry after 1.2 seconds, provided the local request allowance remains available. Quota, credential, TLS and blocked-content errors are not automatically retried. No automatic demo fallback. If the retry fails, the persistent error and manual retry remain available.

Ask the advisor a question or choose Improve my answer, Suggest alternatives, Explain this or Identify missing information. Advice receives the current profile, wizard answers, selected financial assumptions, computed forecasts, evidence notes and short prior-draft excerpts. Recent advice is included for continuity. Identical consecutive advice requests with unchanged inputs reuse the previous result. Suggestions do not automatically overwrite inputs; choose a target field and confirm explicitly. Demo advice uses deterministic, clearly labelled illustrative responses.

Audience requests produce 3–5 candidate segments with needs, motivations, pain points, behaviour, affordability, channels, positioning and qualitative rationale. Accept, edit, prioritise or reject segments. **Use selected segments** explicitly updates the customer field. Selected or edited candidates are retained when refreshing suggestions. All AI/demo segments are hypotheses, not verified demographic or income statistics. The evidence register remains available; URLs are stored as notes, not opened or verified. No live search or search grounding is enabled.

## 5. Financial simulator

The advanced editor calculates 60 months and five annual summaries. It supports up to 30 product/service streams, prices, volumes, direct cost rate, annual growth, ramp-up and repeating seasonal factors. Select recurring-customer modelling only when appropriate: starting active customers, monthly acquisition and retention are applied separately from unit sales. Calendar start month defaults to January or the saved launch month when activating the simulator; adjust it explicitly. Seasonal demand uses the corresponding calendar month. Cost growth occurs at 12-month boundaries.

- Startup categories: equipment, renovation, registration, initial inventory, technology, other.
- Fixed monthly costs: rent, salaries, utilities, insurance, marketing, administration, other.
- Variable costs: percentage of revenue per stream. Optional allocation weights distribute that cost between materials, packaging, shipping, transaction fees, production and other costs; these weights do not create extra cost.
- Working capital, available capital, effective tax and monthly interest are editable. A funding gap is only shown when capital is known in the model currency.
- Conservative/base/optimistic scenarios independently configure volume, price, variable-cost rate, fixed costs, annual growth adjustment and seasonal intensity.
- Charts and tables update immediately on valid edits: annual revenue and profit, cumulative cash recovery, monthly sales versus month-one break-even, scenario profit comparison, expense distribution and per-stream revenue.

Calculation conventions:

- Revenue = modelled volume × price × scenario effects (growth, seasonality and ramp-up applied to volume).
- COGS = revenue × effective direct cost rate (capped at 100%). Gross profit = revenue − COGS. Operating profit = gross profit − fixed operating costs.
- Simplified net estimate = operating profit − entered monthly interest − effective tax on positive monthly earnings. Zero tax/interest may mean unknown; this is not an audited net profit.
- Cumulative cash recovery starts at negative CAPEX + working capital, then adds simplified net earnings. It is an investment-recovery proxy, not a full bank balance or accounting cash-flow statement. It excludes debt principal, depreciation, VAT, stock/receivable movements, replacement investment and working capital recovery.
- Break-even revenue is fixed costs divided by month-one contribution margin, using the modelled sales mix. Break-even units are indicative at that mix; no unique mixed-unit target is possible without a sales mix. A zero contribution margin produces no break-even estimate.
- Initial funding = startup costs + working capital. Funding gap is initial funding less known available capital, floored at zero; it excludes further financing needed for later losses. Operating ROI = year-one operating profit / initial funding. Advanced payback is the first crossing of cumulative cash recovery within 60 months; legacy single-stream projects retain the original simple payback formula.
- All amounts use one currency. Changing currency relabels the model after confirmation; it does not convert currencies. All figures are projections, not guaranteed income.

The financial advisor uses deterministic calculated figures. For what-if questions, enter a volume change and/or fixed-cost change (e.g. −20% and +500) and click **Calculate what-if** for a no-Google comparison, or **Ask advisor** in Gemini mode for interpretation. The comparison uses the base scenario and does not change the saved model. A common sales-decrease phrase may populate the change automatically; other hypothetical changes should be entered explicitly in the simulator. Gemini can propose or explain assumptions but is not the numeric calculation authority.

The old single-stream financial editor is still accessible under the simulator's legacy-editor disclosure. Returning to and saving that editor with an advanced model requires explicit confirmation because it replaces the advanced inputs. Back up first.

## 6. Documents and project portability

- **PDF:** browser Print / Save as PDF; business profile, plan, forecasts, assumptions and audience hypotheses. Printing was not visually certified in this environment.
- **DOCX:** editable report with detailed assumptions, audience profiles and forecast tables.
- **XLSX:** legacy workbooks retain their original editable formulas. Advanced workbooks include calculated snapshots: assumptions, annual and monthly results for each scenario, and monthly revenue by stream. The advanced workbook is not a formula-driven financial editor; change assumptions in PlanForge and export again to recalculate.
- **PPTX:** compact investor-presentation draft with key projections, sections and audience highlights when available.
- **JSON:** project and workspace backup, including wizard progress, advanced forecast assumptions and advisor history.

Stale or incomplete drafts remain marked and export warnings are retained. AI outputs and projections require human review.

## 7. Architecture

```text
planforge-ai/
  public/
    app.js          # existing workspace integration and orchestration
    index.html      # existing shell/navigation
    style.css       # extended PlanForge visual identity
    model.js        # additive project schema and wizard state
    wizard.js       # six-step guided UI and bilingual field definitions
    wizard-finance.js # isolated estimate editing and confirmation view
    overview.js     # dashboard and project card renderer
    advisor-ui.js   # contextual advisor and audience editor
    finance.js      # deterministic legacy-compatible forecasting engine
    simulator.js    # advanced assumption editor and scenario controls
    charts.js       # projection tables and accessible SVG charts
    sections.js     # original seven specialist section definitions
    exports.js      # existing native Office/print/JSON exporters, extended
  server/
    index.mjs       # local API, static serving, shared Gemini cap
    autoplan.mjs    # two-stage profile and dossier prompts/validation
    advisor.mjs     # contextual prompts, audience validation, what-if model
    agents.mjs      # existing individual specialist agents
  tests/
    core.test.mjs       # original regression suite
    upgrade.test.mjs    # migration, model and rendering tests
    api.test.mjs        # local HTTP integration tests
    workspace.test.mjs  # lightweight workspace/event smoke harness
```

## 8. Testing and limits

Run `npm test` from the extracted project. See [IMPLEMENTATION_REPORT.md](IMPLEMENTATION_REPORT.md) for milestone outcomes and verification details.

The test suite includes the original eight regression tests plus migration, guided-state recovery, bilingual render checks, contextual and audience validation, scenario calculations, monthly forecasts, multiple revenue streams, recurring behaviour, ramp-up, zero sales, negative cash, currency consistency, Office exports and local HTTP smoke tests. Business fixtures are illustrative, not market research. The actual browser's localhost navigation was blocked by the execution environment (`ERR_BLOCKED_BY_ADMINISTRATOR`), so real-browser end-to-end interaction, PDF printing and complete accessibility checks remain to be completed locally. Static snapshots generated from the actual renderer were checked in Chromium at 1440, 834, 390 and 320 px, with no document-width overflow for the dashboard and all five English wizard steps. A lightweight workspace-module harness and direct renderer tests cover logic, not browser fidelity. Live Gemini calls were not run with your private key; structured responses, cap handling and demo endpoints were tested instead. No real key is included.

### Suggested local acceptance test

1. Open V2.6 on the original URL and check old projects.
2. Create a new project: `Modern restaurant in Kano, affordable Nigerian and continental meals, catering`. Select NGN if known.
3. Navigate several wizard steps, reload, confirm answers and progress are retained.
4. Generate customer segments in Demo; accept one, edit another and reject another. Review the profile.
5. Complete the wizard in Demo and check seven drafts. If Gemini is configured, switch to Gemini and generate another test project.
6. Add meals and catering streams; vary selling prices and scenario volumes; observe the live projections. Test a −20% volume what-if.
7. Export DOCX, XLSX, PPTX and JSON; print to PDF. Check tables and preview at desktop and mobile widths. Import the JSON to verify portability.

### V2.5.1 — Gemini connectivity diagnostics

Run `npm run test:gemini` from the project folder with your existing `.env` file. This tests model access, then performs one small generation request if model access succeeds. It uses the configured API project and quota; keep billing disabled for strictly free usage. It never prints your API key or raw upstream errors. A successful test does not guarantee longer generation requests will succeed. The backend now returns specific network error codes and distinguishes HTTP errors. Optionally set `GEMINI_TIMEOUT_MS=300000` for long requests (maximum 600000). This does not fix DNS, TLS, quota or connection-establishment errors. For corporate proxies, Node 22.21+ supports `NODE_USE_ENV_PROXY=1` when appropriate proxy variables are configured. Use trusted organization CA configuration when required; never disable TLS verification. No automatic live retries are introduced, to avoid unexpected quota consumption.

## V2.6.5 interface refinement

The Financial Model now uses a shared projection summary, a scenario selector and four sections (Forecast, Assumptions, Scenarios, Financial advisor). Assumptions remain automatically saved; scenario multipliers are edited in one matrix. The annual forecast is shown first; monthly forecasts expand on demand. The legacy editor remains in Assumptions. Tables may scroll locally on narrow screens. No backend, storage schema, formula or export changes.

## V2.6.6 — Missing-information guidance

Optional inputs are not errors. Step 5 explains missing core answers and offers a single confirmation dialog with field-specific consequences and expandable additional optional details. Choose **Review my answers** to stay on the review screen or **Generate with AI suggestions** to continue. Demo mode is explicitly labelled. Quick start uses the same confirmation for its visible optional fields. Zero is treated as a valid amount. Locked financial assumptions remain unchanged. Actual available capital, dates and locations are not invented as confirmed facts. A business idea is still required, and existing numeric/currency validation and Gemini consent remain in place.

The full automated suite covers the original functionality plus missing-field messaging, English/French, confirmation/cancellation, and generation after confirmation. The native dialog itself requires a local browser acceptance check; no live Gemini key was used for these tests.

## V2.6.7 — Resilient audience profile generation

- Missing optional audience details (including marketing channels) are retained as blank, editable fields and listed under verification requirements. No missing market data are fabricated.
- Profile generation accepts incomplete or absent audience lists; named segments are retained and duplicate names are removed. A standalone audience request still requires at least three identifiable segments.
- English and French review notes identify the missing information. Common audience field aliases and lists of textual suggestions are normalised.
- Required profile data, financial bounds, selected currency and locked financial assumptions remain validated.
- Regression tests reproduce the missing `channels` error via a mocked live Gemini response and verify successful two-stage generation with exactly two requests. Actual provider behaviour requires local verification.

## V2.6.8 — Application confirmations

- All 21 application confirmation call sites now use the shared, asynchronous HTML dialog in `public/dialogs.js`. The existing incomplete-information dialog also uses this component. No browser confirm, alert or prompt calls remain in frontend code.
- English/French labels, explicit consent before sending project data, retry and recovery approvals, currency warnings, draft and project deletion, and stale export warnings are preserved. Destructive actions use a red primary button. Cancel is initially focused; Escape cancels. Background interaction is blocked by the modal; focus is restored after closure. Unsupported dialog environments fail closed. Modern Chrome, Edge and Firefox support the dialog API.
- Browser print/Save as PDF remains unchanged and is the only intentional browser-controlled export window.
- 56 automated tests passed, including demo and mocked live workflow, cancellation, focus, Escape and absence of browser prompt calls. Real-browser interaction and live Gemini requests with the user's private key have not been independently verified in this environment. No backend, storage schema, financial engine or export changes.
