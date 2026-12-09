# Domain docs

Where this repo's domain vocabulary and architectural decisions live.

## Files

| File | Purpose |
| --- | --- |
| `GLOSSARY.md` (repo root) | Domain vocabulary: the words this codebase uses, what they mean here, and the words we avoid |
| `docs/adr/` | Architecture Decision Records, one per decision, numbered `NNNN-<slug>.md` |

## Consumer rules

- **Read `GLOSSARY.md` before naming anything.** Ticket titles, spec prose, code identifiers, and commit messages should use the glossary term, not a synonym. If a concept has no entry, add one before inventing a name.
- **Read the ADRs for the area you are touching** before proposing a structural change. An ADR that still stands must be followed; one that has been superseded must be linked, not silently contradicted.
- **Update as you go.** When a grilling session settles a decision that constrains future work, write an ADR. When a term gets sharpened or renamed, edit `GLOSSARY.md` in the same change.
- **Do not duplicate `AGENTS.md`.** `AGENTS.md` holds operational commands and gotchas. `GLOSSARY.md` holds vocabulary. ADRs hold decisions and their rationale.
