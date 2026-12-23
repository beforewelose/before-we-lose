# Methodology

## Three Control Layers
Every restriction in this archive is classified by **how it is enforced**, not how it is described:

1. **Capability Constraints** — Limits on what a system can do (compute, data, network resources, model weights).
2. **Action Constraints** — Limits on what a system is actually permitted to execute (IAM/access control, sandboxing, tool permissions, behavioral alignment).
3. **External Constraints** — Controls operating outside the model runtime (human oversight, monitoring, kill switches, organizational rules, law and regulation).

> **Core Distinction:** Telling a model *"do not access the internet"* is a behavioral request. Blocking network egress at the infrastructure layer is external enforcement. Their reliability is never treated as equivalent.

## Eight Control Dimensions
1. Compute Constraints
2. Data Constraints
3. Access Control (IAM, API scopes, credentials)
4. Behavioral Constraints & Alignment
5. Network Isolation (egress and cross-agent communication)
6. Sandboxing & Runtime Isolation
7. Human Oversight (monitoring, approval, interruption, shutdown)
8. Legal & Regulatory Constraints

*Supplementary blind spots actively tracked:* economic/payment caps, open-weight supply chain irreversibility, and physical/actuation interfaces.

## Ten Archive Principles
1. Separate facts, interpretations, and open uncertainties.
2. Prefer primary papers, official reports, technical logs, and verifiable records.
3. Do not infer consciousness or intent from anthropomorphic behavior.
4. Do not treat a model's verbal explanation (CoT) as direct ground truth of internal computation.
5. Do not generalize a single experiment into a universal rule.
6. Record why controls worked, not just how they failed.
7. Log both breaches and cases where control held.
8. Mark unverifiable claims explicitly as unconfirmed.
9. Focus on actual enforcement mechanisms rather than marketing claims.
10. Link primary sources wherever possible so every entry can be audited.

## Standard Entry Schema (`docs/data/cases.json`)
Required core fields per entry: `case_name`, `date`, `source`, `ai_system`, `restriction`, `enforcement`, `awareness`, `evasion`, `intervention`, `outcome`, `evidence_level`, `interpretation`, `uncertainty`.

Metadata fields for sorting and filtering:
- `id`: Stable identifier (e.g., `BWL-005`).
- `track`: `"control"` or `"capability"`.
- `archive`: Primary archive name.
- `secondary_archives`: Optional array of additional matching archives.
- `environment`: `"eval"`, `"sandbox"`, or `"production"`.
- `control_held`: `true`, `false`, or `"partial"`.
- `pinned`: Boolean for manual pinning to the top.
- `pin_order`: Optional integer ordering among pinned entries (lower appears higher).
- `source_label`: Optional display title for `source`.
- `secondary_sources`: Optional array of `{ "label": "...", "url": "..." }`. Empty URLs render as pending verification rather than clickable dead links.
- `notes`: Optional revision/context note.
