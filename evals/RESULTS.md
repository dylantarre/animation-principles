# Test results, December 2026

Two models built the same requests with and without the skills. Every page was captured the same way, shuffled, and labeled A, B, C. Two judges, Opus 5.6 and Sonnet, scored each one from 0 to 10 for motion without being told which was which.

This is a small test: one build per request, judged by models, not people. Treat it as a hint.

## Round 1

A mascot jump, a settings menu, a $25,000 wire confirmation, and a side panel in an existing app (small model only).

| Average score | No skill | v1 | v2 draft |
|---|---|---|---|
| Haiku | 5.9 | 5.9 | **7.2** |
| Opus 5.6 | **8.4** | 7.7 | 8.0 |

The draft helped the small model and did not help the large one. Judges said its menu was too plain, and that some confirmations went blank between states. We rewrote those parts.

## Round 2, new requests

A to-do list with undo, a pricing switch, a startled ghost, and an "export ready" message in an existing app. None of these were used to write the changes.

| Average score | No skill | v2 | v2 preferred |
|---|---|---|---|
| Haiku | 5.1 | 5.2 | 6 of 8 judgments |
| Opus 5.6 | 7.6 | **8.4** | 7 of 8 judgments |

The small model did better on three requests, but its to-do list had a real bug: an undone task disappeared again. That is why its average barely moved. We then added a tested recipe for deleting and undoing.

After that, Haiku rebuilt the to-do list, plus an email inbox with archive and undo that it had not seen before. Undo worked in both, with reduced motion on and off. It also rebuilt the wire confirmation, which no longer goes blank, though the amount still moves instead of staying put. These rebuilds were checked frame by frame, not judged.

## What this does not show

- Results for mobile, video, or games. Only web pages were compared.
- How people would score the same pages.
- Whether another run would give the same numbers.

The method is in [rubric.md](./rubric.md).
