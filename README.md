# Hydration Monitoring Dashboard Prototype

React + TypeScript localhost prototype for a hospital-style hydration monitoring workflow using smart cup sensor mock data. The app is designed as clinical decision-support and workflow support only. It does not diagnose dehydration or delirium.

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Start the local dev server:

   ```bash
   npm run dev
   ```

3. Open the printed localhost URL, typically `http://127.0.0.1:5173`.

4. Create a production build:

   ```bash
   npm run build
   ```

## What The Prototype Includes

- Ward Overview dashboard with sortable refill priority and hydration concern columns.
- Patient Detail page with bedside cup level, intake timeline, refill history, rule explanations, and nurse action controls.
- Nurse Task Queue grouped into `Refill now`, `Encourage oral fluids`, and `Review patient`.
- Mock dataset with 16 patients and varied profiles, including stable, refill-needed, low-intake, fluid-restricted, and NPO examples.
- Separate rules-based scoring for:
  - Refill Priority Score
  - Hydration Concern Score
- Browser `localStorage` persistence for nurse acknowledgements, suppression, task completion, and manual refill actions.

## Architecture Decisions

- `src/data/` holds typed mock patient profiles, bedside sensor traces, and default nurse state.
- `src/domain/` contains business logic only: score calculations, patient derivations, explanations, and task queue generation.
- `src/hooks/` bridges persistent nurse state and derived dashboard data.
- `src/components/` contains reusable layout, table, card, badge, action, and chart components.
- `src/pages/` keeps screen composition separate from scoring logic.
- `react-router-dom` handles navigation between the ward overview, patient detail, and task queue views.
- `Recharts` is used for intake and refill visualizations to keep charts lightweight and readable.

## Scoring Model Notes

- Refill priority is influenced by cup remaining, recent intake demand, time since refill, assistance needs, and delayed follow-up.
- Hydration concern is influenced by intake versus expected-by-now target, age, low body weight, medication risk flags, delirium vulnerability flags, time since last drink, and repeated low-intake patterns.
- `npoFlag` suppresses normal refill and intake prompting logic.
- `fluidRestrictionFlag` keeps concern review visible but changes the framing toward caution and review rather than generic encouragement.
- Explanations shown in the UI come directly from score components so nurses can see why a patient was flagged.

## Assumptions And Guardrails

- All data is mock data and uses a fixed mock ward time to keep demos consistent.
- The app is desktop-first, with tablet-friendly responsiveness.
- Intake progress is compared to expected intake by the current time of day, not only the daily total.
- Nurse-entered refill actions update UI state and refill history without altering the base mock dataset on disk.
- The prototype has no authentication, backend, audit logging, or PHI protections.
- Alert language intentionally uses support-oriented wording such as `needs review`, `hydration concern`, and `refill priority`.

## Future Extension Ideas

- Replace `src/data/sensor-events.ts` with streaming bedside sensor ingestion over WebSocket, MQTT, or a polling adapter.
- Introduce a lightweight local mock API, then swap to a real service layer for EMR/EHR and device integration.
- Add event reconciliation rules to distinguish true drink events from cup movement or cleaning workflows.
- Pull patient demographics, orders, fluid restrictions, and NPO status from EMR/EHR interfaces rather than static files.
- Add authentication, role-based visibility, audit trails, and acknowledgement provenance for clinical environments.
- Add configurable thresholds per ward, patient population, or service line.
- Add trend analysis across multiple days and shift handoff summaries.
