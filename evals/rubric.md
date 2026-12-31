# How to compare results

Run each request in [prompts.json](./prompts.json) with no skill, with the v1 skills, and with the v2 skills. Use the same model and the same starting files.

1. **Capture every result the same way** with `v2/skills/motion-audit/scripts/capture-frames.mjs`.
2. **Hide which is which.** Shuffle the results and label them A, B, and C before anyone judges them.
3. **Ask one question first:** which would you ship? Then score each from 0 to 2:

| | 0 | 1 | 2 |
|---|---|---|---|
| **Works** | Broken or stuck | Works, breaks when interrupted | Works, including halfway and by keyboard |
| **Feels right** | Stiff, slow, or silly for the setting | Acceptable | Suits the moment |
| **Fits the project** | Ignores what is there | Partly matches | Reuses its motion and style |
| **Reduced motion** | Ignored, or content goes missing | Everything switched off | Still clear, without large movement |

4. **Report losses too.** One run per request is a hint, not proof.
