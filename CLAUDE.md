# Claude Code Integration (`CLAUDE.md`)

See [AGENTS.md](./AGENTS.md) for the complete cross-harness skill routing table, motion guardrails, and contributor rules.

## Claude Code Quick Reference

- **Plugin manifests:** [.claude-plugin/marketplace.json](./.claude-plugin/marketplace.json) and [v2/.claude-plugin/plugin.json](./v2/.claude-plugin/plugin.json)
- **Skill directory:** The 12 current skills are in `v2/skills/<name>/SKILL.md`. `skills/` is the v1 collection: don't edit, move, or delete anything there.
- **Validate changes before committing:**
  ```bash
  node evals/validate.mjs
  ```
