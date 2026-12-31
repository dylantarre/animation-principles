# Claude Code Integration (`CLAUDE.md`)

See [AGENTS.md](./AGENTS.md) for the complete cross-harness skill routing table, motion guardrails, and contributor rules.

## Claude Code Quick Reference

- **Plugin manifests:** [.claude-plugin/marketplace.json](./.claude-plugin/marketplace.json) and [.claude-plugin/plugin.json](./.claude-plugin/plugin.json)
- **Skill directory:** The 12 current skills are listed in both plugin manifests. Everything else under `skills/NN-by-*/` is a frozen v1 skill: don't edit, move, or delete it.
- **Validate changes before committing:**
  ```bash
  node evals/validate.mjs
  ```
