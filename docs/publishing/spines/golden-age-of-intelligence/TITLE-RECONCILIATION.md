# TITLE RECONCILIATION — The Golden Age of Intelligence (F1)

**Run:** 2026-11-30 · **Seat:** book-spine-architect (Run 1) · **Base:** `89be299326a4cfc58df78f91099da22a3b5e6440` on `agent/opencode/publishing-house-plan-2026-11-29`
**Rule applied:** production is the source of truth; the spine's [P] working titles are binding targets, not claims about the existing text; **production wins discrepancies** (OUTLINE.md:3).

**Sources (read-only):**

- Spine [P] working titles: `docs/publishing/spines/golden-age-of-intelligence/OUTLINE.md:11-22` (read at `89be2993`).
- Production titles: `frankx.ai-vercel-website\content\books\golden-age-of-intelligence\chapter-*.md`, H1 line 1 of each file (local production checkout, read-only, nothing modified).
- Handover record: `FrankX\docs\ops\HANDOVER-2026-04-30-golden-age-book-complete.md:9,28,31`.

## Reconciliation table

| # | Spine [P] working title | Production actual title (file-cited) | Verdict |
|---|---|---|---|
| 1 | The Week the Leverage Arrived | The Two Intelligences Awakening (`chapter-01-the-two-intelligences-awakening.md:1`) | RETITLE SPINE→PRODUCTION |
| 2 | The Abundance Problem | The 20-Watt Miracle (`chapter-02-the-twenty-watt-miracle.md:1`) | RETITLE SPINE→PRODUCTION |
| 3 | Judgment Compounds | What the Ancients Knew (`chapter-03-what-the-ancients-knew.md:1`) | RETITLE SPINE→PRODUCTION |
| 4 | Build the Builder | The Space Between Stimulus and Response (`chapter-04-stimulus-and-response.md:1`) | RETITLE SPINE→PRODUCTION |
| 5 | The Daily Rep | States, Not Stages (`chapter-05-states-not-stages.md:1`) | RETITLE SPINE→PRODUCTION |
| 6 | Attention Is the Factory Floor | The Imagination Engine (`chapter-06-the-imagination-engine.md:1`) | RETITLE SPINE→PRODUCTION |
| 7 | The Feedback Spine | Memory, Sleep, and the Replay Brain (`chapter-07-memory-sleep-replay.md:1`) | RETITLE SPINE→PRODUCTION |
| 8 | Taste Is Trained | AI as Mirror, Not Master (`chapter-08-ai-as-mirror.md:1`) | RETITLE SPINE→PRODUCTION |
| 9 | The Council of Dead Builders | The Personal Center of Excellence (`chapter-09-personal-center-of-excellence.md:1`) | RETITLE SPINE→PRODUCTION |
| 10 | Leverage Without Drift | The Creator's Renaissance (`chapter-10-creators-renaissance.md:1`) | RETITLE SPINE→PRODUCTION |
| 11 | The Long Decade | Governance of the Self (`chapter-11-governance-of-the-self.md:1`) | RETITLE SPINE→PRODUCTION |
| 12 | The Golden Stance | Transmission (`chapter-12-transmission.md:1`) | RETITLE SPINE→PRODUCTION |

**Count: 0 MATCH · 12 RETITLE SPINE→PRODUCTION · 0 FLAG.** All twelve spine working titles must move to the production titles above. Production wins; there is no row where the spine may keep its working title.

## Deltas (spine → production, the exact title each cell must adopt)

1. ch1: `The Week the Leverage Arrived` → `The Two Intelligences Awakening`
2. ch2: `The Abundance Problem` → `The 20-Watt Miracle`
3. ch3: `Judgment Compounds` → `What the Ancients Knew`
4. ch4: `Build the Builder` → `The Space Between Stimulus and Response`
5. ch5: `The Daily Rep` → `States, Not Stages`
6. ch6: `Attention Is the Factory Floor` → `The Imagination Engine`
7. ch7: `The Feedback Spine` → `Memory, Sleep, and the Replay Brain`
8. ch8: `Taste Is Trained` → `AI as Mirror, Not Master`
9. ch9: `The Council of Dead Builders` → `The Personal Center of Excellence`
10. ch10: `Leverage Without Drift` → `The Creator's Renaissance`
11. ch11: `The Long Decade` → `Governance of the Self`
12. ch12: `The Golden Stance` → `Transmission`

## Discrepancies flagged

**FLAG-1 — On-disk vs handover word counts (minor).** Handover records 12 chapters / ~38,634 words (`HANDOVER-2026-04-30…:9,31`: ch1–5 = 15,202, ch6–12 = 23,432). On-disk whitespace-split counts today: **38,567 total** (ch1–5 = 15,189; ch6–12 = 23,378) — a 67-word delta (0.17%). Per chapter: ch1 3,292 / ch2 2,766 / ch3 3,548 / ch4 2,838 / ch5 2,745 / ch6 2,825 (record 2,856, Δ31) / ch7 2,945 (exact) / ch8 3,227 (record 3,238, Δ11) / ch9 3,821 (record 3,823, Δ2) / ch10 3,375 (record 3,385, Δ10) / ch11 3,763 (exact) / ch12 3,422 (exact). Chapter **count matches the record (12)**; the word deltas are within counting-method noise (footnote markers, blockquotes, markdown syntax) and no chapter is missing or empty. No action; noted for the record.

**FLAG-2 — The title delta is a symptom, not the disease.** The spine's per-row scene-missions, gaps, reversals, and payoffs (OUTLINE.md:11-22) architect a *different* book than production ships (production arc: two intelligences → the 20-watt brain → ancients → Frankl's gap → flow states → imagination → memory/sleep → AI mirror → personal CoE → creator's renaissance → self-governance → transmission; spine arc: leverage week → abundance problem → judgment account → builder/rep/floor → feedback → taste → dead builders → hand-off → long decade → golden stance). The spine's own standing rule names production SoT and its gate-1 checkbox records the full production-read reconciliation as **NOT DONE** (OUTLINE.md:50). Title-cell updates are the mechanical first step (held for the post-refuter run per the dispatch); the scene-mission/gap/payoff cells need the same production-wins pass before the spine can drive chapter drafting. This file touches nothing else; `OUTLINE.md`, `BOOK-BIBLE.md`, and `SPINE-STATUS.md` are untouched at `89be2993`.
