# Documentation index

This directory is the project's working handbook. Product decisions live separately from API and deployment references so each can be updated without duplicating instructions.

## Product and planning

- [`product/PRODUCT_REQUIREMENTS.md`](product/PRODUCT_REQUIREMENTS.md) — product purpose, supported users, experience, boundaries, and acceptance criteria.
- [`planning/ROADMAP.md`](planning/ROADMAP.md) — delivery phases and completion gates.
- [`planning/WORKSTREAMS.md`](planning/WORKSTREAMS.md) — work grouped by frontend, API/model, documentation, and release folders.
- [`planning/BACKLOG.md`](planning/BACKLOG.md) — shipped capabilities and prioritized follow-up work.

## Engineering and operations

- [`engineering/ENGINEERING_STANDARDS.md`](engineering/ENGINEERING_STANDARDS.md) — code, data, security, accessibility, and dependency practices.
- [`quality/QUALITY_PLAN.md`](quality/QUALITY_PLAN.md) — verification layers and release acceptance.
- [`operations/RELEASE_CHECKLIST.md`](operations/RELEASE_CHECKLIST.md) — repeatable pre-deploy and post-deploy steps.
- [`decisions/ADR-001-model-inference.md`](decisions/ADR-001-model-inference.md) — why model preprocessing and serving artifacts are kept together.
- [`ARCHITECTURE.md`](ARCHITECTURE.md) — runtime flow and source map.
- [`API.md`](API.md) — HTTP contract.
- [`DEPLOYMENT.md`](DEPLOYMENT.md) — Vercel and Railway setup and support.

## Ownership and updates

The project is maintained by its repository owner. Keep decisions, build commands, measured model metrics, and deployment instructions aligned with the actual code. Mark estimates as estimates; don't invent validation results, dataset facts, commercial guarantees, or support commitments.
