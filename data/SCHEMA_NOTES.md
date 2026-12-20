# Sample Record Structure Notes

This document describes `data/sample_records.json`, which provides simulated student learning-level records for prototype views. **No real child data is used.**

## Fields Included

- `student_id`: Fictional student identifier (e.g., `STU-SIM-001`).
- `centre_label`: Simulated learning centre label (e.g., `Centre-North-Demo`).
- `attendance_dates`: List of `{ date, status }` entries (`present` / `absent`).
- `assessments`: Periodic assessment entries, each containing:
  - `assessment_period`: Period label (e.g., `2026-Q1 (Baseline)`).
  - `assessed_on`: ISO date string.
  - `subject_levels`: Levels for `kannada`, `english`, and `mathematics`.
  - `educator_observations`: Observations across all six brief categories:
    - `general_development`
    - `behaviour`
    - `memory`
    - `language_proficiency`
    - `comprehension`
    - `conceptual_understanding`

## Needs Confirmation (SparkL Materials)

SparkL's official materials were not present in the repository, so placeholder labels (prefixed with `[PLACEHOLDER]`) are used. Please confirm:
1. Official SparkL level names/tiers for Kannada, English, and Mathematics.
2. Official assessment period naming conventions.
3. Official rating scale or rubric for educator observations.
