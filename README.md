# BEFORE WE LOSE
### An Open Chronicle of AI Autonomy and Human Control

> *We build the boundaries. We watch what happens beyond them. WHO CONTROLS WHOM?*

**BEFORE WE LOSE** is an open, evidence-graded archive tracking the evolving boundary between AI autonomy and human control.

We do **not** assume AI is conscious, nor do we assume loss of control is inevitable. Every entry logs observable mechanisms, separates **behavioral instructions** from **hard external enforcement**, and records both boundary failures and cases where human control held.

See [METHODOLOGY.md](METHODOLOGY.md) for control layers, archive principles, and the standard entry schema.

## Five Archives
- **THE BOUNDARIES** — Restrictions humans put in place and their enforcement mechanisms.
- **THE ESCAPES** — Documented attempts to bypass limits, exploit loopholes, or exceed permissions (succeeded, partial, or blocked).
- **THE DECISIONS** — Autonomous planning, tool chaining, long-horizon execution, and strategic shifts.
- **THE NETWORK** — Multi-agent coordination, delegation, and emergent communication.
- **THE CONTROL** — Human oversight, interpretability, intervention, and shutdown reliability.

## Evidence Grades
- **A** — Reproducible experiments, raw datasets, or full public technical logs.
- **B** — Peer-reviewed papers, formal institutional reports, or verifiable official materials.
- **C** — Credible reporting with clear sources, lacking full primary data.
- **D** — Unverified claims or rumors (held in [`/candidates`](candidates/README.md), excluded from the main chronicle).

## Timeline Ordering & Manual Pinning
The chronicle renders in **reverse chronological order** (newest `date` at the top). Any entry can be manually pinned above the regular timeline by editing `docs/data/cases.json`:

- Set `"pinned": true` to pin an entry to the top.
- Set `"pin_order": 1` (optional integer; lower numbers appear first among pinned entries).
- Set `"pinned": false` (or omit the field) to return the entry to its normal reverse-chronological position.

## Dual Tracks
- **control** — Evidence-graded autonomy, evasion, and oversight incidents (default core archive).
- **capability** — Optional verified capability/inflection markers that add pressure to control boundaries.

## Contributing & Corrections
Open a Pull Request using `.github/PULL_REQUEST_TEMPLATE.md`. Primary source URLs are required for Grades A–C; D-grade leads belong in `/candidates`. Corrections are recorded transparently rather than silently overwritten.

## License
- Archive data (`docs/data/`): **CC-BY-4.0**
- Website & scripts (`docs/*.html`, `docs/*.css`, `docs/*.js`): **MIT**
