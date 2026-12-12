# ADR 001: Keep inference artifacts and preprocessing as one serving contract

- **Status:** Accepted
- **Date:** 2026-12-12
- **Decision owners:** Repository maintainer

## Context

The trained estimator expects a fixed feature representation and scaler learned from the training data. A valid model file alone is not enough to reproduce predictions: structural missing values, baseline imputation, engineered values, one-hot encoding, and feature ordering also matter.

## Decision

Deploy the three existing serving artifacts together under `backend/app/artifacts/`. Keep preprocessing behavior in `backend/app/preprocessing.py`, load and validate the complete bundle at process startup, and reject deployment if the number or order of features does not match.

Keep large raw CSVs and notebooks out of the application repository. Preserve only the artifacts required to serve the existing model and the small regression reference used to check behavior.

## Consequences

- The backend repository remains deployable without access to the original notebook or raw Kaggle files.
- The model, scaler, and feature names must be reviewed/versioned together; changing any one independently can invalidate predictions.
- Model retraining is a separate, documented workflow and requires a new validation result and reference checks.
- The current serving artifacts are still subject to their source dataset/model redistribution terms; verify those terms before commercial redistribution.
