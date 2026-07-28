# Domain docs

This repository uses a multi-context domain-documentation layout. Engineering skills should use these rules before exploring or changing code.

## Read before exploring

1. Read the root `CONTEXT-MAP.md` when it exists.
2. Follow the map to every `CONTEXT.md` relevant to the current task.
3. Read relevant system-wide decisions from `docs/adr/`.
4. Read relevant context-specific decisions from the context's `docs/adr/` directory.

If a context file, map, or ADR directory does not exist, continue silently. Do not report it as an error or create it speculatively; producer skills should add domain documentation when terminology or architectural decisions are actually established.

## Context layout

The expected map is:

```text
/
|-- CONTEXT-MAP.md
|-- docs/adr/                     # System-wide decisions
|-- backend/
|   |-- CONTEXT.md
|   `-- docs/adr/                 # API, persistence, jobs, and AI runtime
|-- frontend/
|   |-- CONTEXT.md
|   `-- docs/adr/                 # CRM interface and browser behavior
`-- whatsapp-plugin/
    |-- CONTEXT.md
    `-- docs/adr/                 # Embedded WhatsApp integration
```

## Use domain vocabulary

Use terms defined by the relevant `CONTEXT.md` in issue titles, implementation plans, hypotheses, tests, and code. Do not introduce synonyms that the glossary explicitly avoids.

If a required concept is absent, reconsider whether the project already uses another term. Record a documentation gap only when the concept is genuinely new or unresolved.

## Flag ADR conflicts

If a proposed change conflicts with an existing ADR, identify the ADR and explain why reopening the decision may be justified. Never silently override an accepted architectural decision.
