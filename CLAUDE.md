# Claude Code Integration (`CLAUDE.md`)

See [AGENTS.md](./AGENTS.md) for the complete cross-harness skill routing table, motion guardrails, and contributor rules.

## Claude Code Quick Reference

- **Plugin manifests:** [.claude-plugin/marketplace.json](./.claude-plugin/marketplace.json) and [.claude-plugin/plugin.json](./.claude-plugin/plugin.json)
- **Skill directory:** Flat `skills/<name>/SKILL.md` (12 skills, ~3.4 KB total Level 1 metadata — fits comfortably inside startup context budget with zero truncation).
- **Validate changes before committing:**
  ```bash
  node evals/validate.mjs
  ```
