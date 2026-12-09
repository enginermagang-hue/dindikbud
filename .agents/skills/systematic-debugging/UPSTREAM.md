# Provenance

Vendored from **obra/superpowers** — MIT License, Copyright (c) 2025 Jesse Vincent.

| | |
| --- | --- |
| Upstream | https://github.com/obra/superpowers |
| Version | `v7.0.2` |
| Commit | `c62ffea8267a70de07583e153544d355b6748a56` |
| Source path | `skills/systematic-debugging/` |
| Vendored | 2026-12-09 |

## Why vendored, not installed as a plugin

Superpowers ships as an OpenCode plugin that injects a bootstrap into the first
user message of every session, mandating `brainstorming` before plan mode and
before any other skill. That directly conflicts with this repo's engineering
skills (mattpocock) and with `AGENTS.md`. Only the skills with no local
equivalent are taken. See `docs/adr/0004-superpowers-partial-vendor.md`.

The local `diagnosing-bugs` skill covers building a feedback loop. This one
supplies the four-phase discipline plus three technique docs
(`root-cause-tracing.md`, `defense-in-depth.md`, `condition-based-waiting.md`)
that `diagnosing-bugs` does not contain.

## Local modifications

Two skill cross-references rewritten to local skill IDs, because the upstream
`superpowers:` prefix does not resolve here and OpenCode skill IDs are bare
names:

| File | Line | Was | Now |
| --- | --- | --- | --- |
| `SKILL.md` | ~177 | `` `superpowers:test-driven-development` `` | `` `tdd` `` |
| `SKILL.md` | ~189 | `` `superpowers:verification-before-completion` `` | `` `verification-before-completion` `` |

No other changes. Supporting docs are verbatim.

## Updating

Re-download and diff against the upstream tag. Re-apply the two substitutions
above if upstream still carries the `superpowers:` prefix. Do not run
`npx skills@latest update` for this skill — it is not in `skills-lock.json`.
