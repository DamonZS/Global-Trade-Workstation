# GlobalTW UI Design QA

- Prototype: `http://127.0.0.1:5288`
- Source of truth: approved light, high-density enterprise workstation plan
- Additional inspiration: `Claude-Codex-Pro重构UI提示词.md` (structure, density, state hierarchy and interaction discipline only; its dark glass palette was intentionally not adopted)
- Reviewed: 2026-07-27

## Visual conformance

- PASS: light enterprise palette, restrained borders and shadows, 6-8px control/panel radii, unified blue primary and teal Agent states.
- PASS: 232px desktop navigation, 56px command bar and full-width work area retain a stable workstation hierarchy.
- PASS: dashboard uses the agreed priority briefing, funnel and Agent activity composition without a marketing hero or decorative card stack.
- PASS: customer filters, dense table, sticky action column at intermediate widths, mobile cards and full-screen detail drawer remain readable.
- PASS: lead finder exposes source readiness, campaign inputs, queue state, cleaning metrics and candidate results in a compact workflow.
- PASS: AI Agent uses task list, conversation and execution-evidence columns; Agent Skills uses searchable list/detail columns.
- PASS: AI configuration visibly supports OpenAI native Responses and shows bounded success/failure feedback instead of an indefinite pending state.
- PASS: active-state emphasis is singular and consistent; idle Agent dots no longer pulse.

## Responsive evidence

- PASS: `1440x900` dashboard keeps the primary three-column first viewport and shows 10+ dense work items below it.
- PASS: `1280x800` dashboard, customers, lead finder, AI Agent, Agent Skills and AI configuration have no incoherent overlap or clipped controls.
- PASS: `1024x800` keeps readable sidebar labels, a usable 322px global search, horizontally scrollable customer data and a sticky actions column.
- PASS: `390x844` dashboard, customers, customer drawer, lead finder and AI Agent use visible active navigation, single-column content and no page-level horizontal overflow.
- Evidence captured locally under ignored `output/playwright/qa-*.png`.

## Behavioral conformance

- PASS: filters, segmented controls, navigation, customer drawer, campaign actions and Agent/Skills selection are real controls.
- PASS: mobile navigation scrolls the programmatically opened module into view and restores desktop disclosure state after resizing.
- PASS: the customer drawer preserves return focus, keeps focus contained and gives Escape priority to an open modal above the drawer.
- PASS: reduced-motion rules disable continuous decorative motion while preserving state communication.

## Accessibility sanity

- PASS: keyboard focus is visible on interactive controls.
- PASS: high-frequency customer actions provide approximately 32px targets while mobile primary controls are larger.
- PASS: status is communicated with text as well as color.
- Manual screen-reader and full WCAG audits remain outside this visual QA pass.

## Environment note

- The local visual session reported one console error because the optional embedded WhatsApp development server was not running. The plugin has an independent automated test and production build check; this did not affect the reviewed application pages.

## Verdict

READY for full automated regression, build and deployment verification. No blocking visual or interaction drift remains in the reviewed UI scope.
