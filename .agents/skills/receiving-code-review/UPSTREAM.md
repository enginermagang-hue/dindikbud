# Provenance

Vendored from **obra/superpowers** — MIT License, Copyright (c) 2025 Jesse Vincent.

| | |
| --- | --- |
| Upstream | https://github.com/obra/superpowers |
| Version | `v7.0.2` |
| Commit | `c62ffea8267a70de07583e153544d355b6748a56` |
| Source path | `skills/receiving-code-review/` |
| Vendored | 2026-12-09 |

## Why vendored, not installed as a plugin

Superpowers ships as an OpenCode plugin that injects a bootstrap into the first
user message of every session, mandating `brainstorming` before plan mode and
before any other skill. That directly conflicts with this repo's engineering
skills (mattpocock) and with `AGENTS.md`. Only the skills with no local
equivalent are taken. See `docs/adr/0004-superpowers-partial-vendor.md`.

The local `code-review` skill covers *giving* a review. This one covers
*receiving* it, which nothing else in the set does.

## Local modifications

None. File copied verbatim from upstream.

## Updating

Re-download and diff against the upstream tag. Do not run
`npx skills@latest update` for this skill — it is not in `skills-lock.json`.
