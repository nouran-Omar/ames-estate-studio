# Contributing

Thanks for improving Ames Estate Studio. Keep changes focused on the frontend, API/model service, or project handbook and state how a reviewer can verify them.

## Development workflow

1. Create a branch from `main` for a focused change.
2. Work inside `frontend/`, `backend/`, or `docs/` according to the responsibility map in the root README.
3. Keep the API contract synchronized between FastAPI schemas, TypeScript types, and `docs/API.md`.
4. Preserve the model-artifact/preprocessing contract unless the change includes a separately evaluated model release.
5. Add regression coverage for API/model behavior; do not update expected model references merely to make a failing test pass.
6. Run the relevant build, lint, and Python checks listed in the README.
7. Review accessibility, Arabic layout, dark theme, no-page-scroll behavior, photo fallback, and error states for user-facing changes.
8. Update docs and `CHANGELOG.md`, inspect the complete diff and staged paths, then open a pull request or push the requested branch.

## Commit guidance

Use a short imperative subject and one logical change per commit, for example `Add refreshable house photo endpoint`. Do not include raw dataset files, notebooks, local environments, credentials, `.env` files, build outputs, or dependency directories.

## Pull request description

Include purpose, visible/API behavior changes, validation commands and outcomes, deployment impact, and any known limitations. Do not claim current-market accuracy for the historical model.
