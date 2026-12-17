---
name: quotanap
description: >-
  Resume, checkpoint, watch, or inspect quota-aware autonomous work with QuotaNap
  (schema-compatible with oranmcclintock/quotanap).
---

# `/quotanap` — Quota-Aware Checkpoint, Watch & Resume

Based on **oranmcclintock/quotanap** (MIT License).

## Behavior

1. Check `.quotanap/handoff.json` (or `handoff.json`) in the active workspace.
2. If an incomplete handoff (`"completed": false`) exists, hydrate `goal`, `current_phase`, `completed_steps`, `working_set`, `next_action`, and `blockers`, and continue execution cleanly.
3. On `[QuotaNap RED]`, immediately summarize progress into `.quotanap/handoff.json` (`completed: false`) and stop cleanly so the engine can rotate to a healthy account or schedule an auto-resume after quota reset.
