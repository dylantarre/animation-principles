# Contributing

Fixes to broken examples, better recipes, and reports of an agent getting motion wrong are all welcome.

## What makes a good change

- **It fixes something an agent gets wrong without it.** Models already know the twelve principles by name. Add judgment, current APIs, and tested code, not definitions.
- **The code runs.** Examples are compiled and played by the test suite.
- **It is short.** Detail goes in `references/`, which loads only when needed.
- **It works in any agent.** Write plain instructions, with no vendor-only frontmatter.

## v1 stays as it is

`skills/` and `docs/` are the original collection, and people still install and update from them. Changes go in `v2/skills/`, under a name v1 does not use.

## Check your change

```bash
node evals/validate.mjs
cd evals && npm install && node test-examples.mjs
```

Run one group with a filter, such as `node test-examples.mjs components`. Swift, Blender, and Chrome checks are skipped if those are not installed. Kotlin, GDScript, and C# examples are not compiled, so say how you checked those.
