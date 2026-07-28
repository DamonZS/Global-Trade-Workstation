# GlobalTW Dark Glass Workstation - Design QA

- Implementation: `http://127.0.0.1:52777`
- Source of truth: GlobalTW black glass trade operations workstation plan
- Reviewed: 2026-07-28
- Scope: login, shell, 28 sales-visible views, database maintenance and system settings

## Visual conformance

- PASS: dark is the default theme (`#050606`) and light keeps the same spatial hierarchy with a green, not blue, primary language.
- PASS: the shell uses a 216px glass navigation rail, flexible work area and 304px intelligence rail at 1440px and above.
- PASS: panels use restrained silver borders, 6-8px radii and local glass highlights; no decorative orb, canvas or 3D background was introduced.
- PASS: fluorescent green is limited to current state, primary action, live status and selected entities. Amber and red remain semantic warning and danger colors.
- PASS: the dashboard is an operational surface with a four-metric strip, action queue, SVG funnel, perspective opportunity deck, trade timeline and synchronized intelligence context.
- PASS: customer, lead, pipeline and prospect pages share compact filters, 42-44px data rows, green selected states and detail entry points.
- PASS: AI Agent and Agent Skills use dark list/detail workspaces without legacy white headers, blue branding or pale action blocks.
- PASS: AI configuration, profile, reports, documents, training, collaboration and administrative views use the same tokenized surface hierarchy.

## Responsive evidence

- PASS: `1440x900` renders the fixed three-column shell.
- PASS: `1280x800` moves intelligence into a right drawer while retaining the 216px navigation.
- PASS: `390x844` uses a 52px three-column top bar, full-screen navigation and intelligence drawers, and no document-level horizontal overflow.
- PASS: theme and viewport checks were captured for dark/light at `1440x900`, `1280x800` and `390x844`.
- PASS: fresh screenshots cover the dashboard, opportunity deck and a populated daily-report comment state; computed browser scans cover the remaining workspaces.

## Surface scan

- PASS: browser-computed color scan visited all 28 sales-visible views in dark mode and found zero large high-brightness legacy surfaces.
- PASS: the same scan found zero large high-brightness surfaces in the two additional admin views.
- PASS: the dashboard blue-leak scan no longer finds the old scope banner, selected row or funnel palette.
- NOTE: WhatsApp is embedded in an iframe. Its host surface follows the current theme; the independently served plugin retains its own application contract.

## Behavior and accessibility

- PASS: theme controls expose `aria-pressed`, persist only `dark|light`, and synchronize login, top bar and profile controls.
- PASS: opportunity cards support click, double-click, ArrowLeft, ArrowRight, Enter and Space while updating the intelligence context.
- PASS: keyboard focus remains visible and reduced-motion mode suppresses entry motion, shimmer and pulsing transitions.
- PASS: navigation and intelligence drawers expose controlled/expanded state and close with backdrop or Escape.
- Manual screen-reader and complete WCAG audits remain outside this visual conformance pass.

## Revalidation coverage

- ADDED: cross-breakpoint rail cleanup, tablet flyout hit testing and single-open/Escape behavior, mobile brand containment, and synchronized control names.
- ADDED: real timeline-window semantics, reminder/memo/question-bank/inbox/lead-detail surface scans, specialist/admin legacy-blue scans, and reduced-motion presence checks.
- PASS: closed mobile navigation and intelligence drawers are inert, move focus inside when opened, and restore focus to their trigger when closed.
- PASS: `npm run test --workspace frontend` completed all 105 checks and the root test suite passed backend, frontend and 54 WhatsApp plugin tests.
- PASS: `npm run test:e2e --workspace frontend` completed all 72 Playwright tests with zero failures.
- PASS: the root build completed for backend, frontend and WhatsApp; both production dependency audits reported zero vulnerabilities.
- PASS: fresh dark/light screenshots were manually inspected at `1440x900`, `1280x800` and `390x844`, plus a populated daily-report comment state.

## Verdict

READY for deployment. Automated behavior, responsive contracts, dependency health and fresh visual evidence have all passed final revalidation.
