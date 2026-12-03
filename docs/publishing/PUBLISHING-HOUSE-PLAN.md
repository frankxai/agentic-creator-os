# PUBLISHING HOUSE — MASTER PLAN

**Date:** 2026-11-29 · **Author:** opencode plan-author subagent · **Scope:** docs-only, no gates crossed
**Evidence base:** `C:\Users\frank\AppData\Local\Temp\opencode\publishing-house-evidence-2026-11-29.md` (three verified scout runs). Cited as **[EM §n]**. Repo paths cited directly. Everything not in the evidence is marked **[P]** (proposal). Facts in this document may not contradict EM.

> Frank's brief: "propose all books we should write, have, and should build out further (dozens to hundreds), how we publish and sell successfully, top-notch written and designed."

**How to read:** Tables over prose. Status vocabulary is fixed: `live-in-prod` | `complete-unlisted` | `in-progress` | `shell`. Brand lanes per DESIGN_TASTE register discipline [EM §7]: FrankX/Starlight = calm authority, Arcanea = mythic, GenCreator = bold.
**Money-path corrections folded:** the revenue steward's addendum `C:\Users\frank\AppData\Local\Temp\opencode\publishing-money-path-2026-11-29.md` is cited as **[MP §n]**. It corrects EM §6 in three places (§5B/§6 below): the checkout rail and signed fulfillment are **coded and fail-closed**, not absent; the **Polar webhook is missing** (top money-path build item); and the estate has an on-disk **price culture** that books aren't using.

---

## 1. HAVE — the reconciled catalog

### 1A. FrankX / Starlight nonfiction (frankx.ai registry of record)

Registry: `frankx.ai-vercel-website\app\books\lib\books-registry.ts` — **22 entries exactly** [Correction 2026-11-30, refuter-settled: registry = 22 entries exactly; the evidence map's 23rd was an overcount — the phantom brace was a `for` loop in `getPublishedBooks` (lines 1321-1329), not an entry; independent regex re-extraction also returned 22. Scout table's 22 rows are the complete enumeration.]

| # | Title (registry) | Slug | Corrected status | Registry says | Fix required |
|---|---|---|---|---|---|
| 1 | The Golden Age of Intelligence | `golden-age-of-intelligence` | **live-in-prod** (12 ch, ~38,634 words, live at frankx.ai/books/golden-age-of-intelligence, shipped `b974498b`) [EM §2] | "in-progress" — **wrong** | Registry status correction; production is SoT, never rebuild ch 6–12 from local (local holds only chapter-01) [EM §2] |
| 2 | The Wordless Laws | `the-wordless-laws` | live-in-prod | published [EM §1] | — |
| 3 | The Wordless Laws: In Practice | `the-wordless-laws-book-two` | live-in-prod | published [EM §1] | — |
| 4 | Love & Poetry | `love-and-poetry` | live-in-prod | published [EM §1] | Lane assignment [P]: poetry lane (I5) |
| 5 | The Next Repetition | `spartan-mindset` (**stale slug**) | in-progress | in-progress [EM §1] | Retitle defect D2; `book-publishing` SKILL.md still uses old title "Spartan Mindset" [EM §2] |
| 6 | The Golden Age of Creators | `golden-age` | live-in-prod | published [EM §1] | contentDir sits OUTSIDE `content/books/` at `content/golden-age-book` — path irregularity under D1 [EM §1] |
| 7 | A Life You Can Sustain | `self-development` (**stale slug**) | in-progress | in-progress [EM §1] | Retitle defect D2 |
| 8 | Before It Exists | `imagination` (**stale slug**) | in-progress | in-progress [EM §1] | Retitle defect D2 |
| 9 | From Intention to Action | `manifestation` (**stale slug**) | in-progress | in-progress [EM §1] | Retitle defect D2 |
| 10 | Hoffnung (DE) | `hoffnung` | live-in-prod | published [EM §1] | contentDir `hoffnung-de`; 8 ch, DE/EN pair via `hoffnungChapters` [EM §1] |
| 11 | Hope (EN) | `hope` | live-in-prod | published [EM §1] | contentDir named `hoffnung` (cross with #10) — path irregularity under D1 [EM §1] |
| 12 | The Work Behind the Work | `the-book-of-secrets` (**stale slug**) | live-in-prod | published [EM §1] | Retitle defect D2 |
| 13 | Fire Horse Poems | `fire-horse-poems` | live-in-prod | published [EM §1] | Lane [P]: poetry lane (I5) |
| 14 | The Great Transition | `great-transition` | live-in-prod | published [EM §1] | Lane [P]: Starlight Press |
| 15 | Fable | `fable` | live-in-prod | published [EM §1] | Lane [P]: undetermined in evidence |
| 16 | Wonderproof | `wonderproof` | in-progress (3 ch on disk) | in-progress [EM §1] | Finish (BUILD §2) |
| 17 | Warriors of the Golden Age — Book One: The Man Who Stood · An Arcanean Storybook | `warriors-of-the-golden-age` | in-progress (draft, "Gate V3 pending") | draft [EM §1] | Registry author field = "Starlight Publishing House"; title says "Arcanean Storybook" → lane = Arcanea storybook; Gate V3 defined in §2 item 7 [EM §1, §5] |

### 1B. Arcanea fiction (registry rows)

| # | Title | Slug | Corrected status | Note |
|---|---|---|---|---|
| 18 | The Bestiary of Creation | `arcanea-bestiary` | live-in-prod | published [EM §1] |
| 19 | The Chronicles of Arcanea | `arcanea-chronicles` | live-in-prod | published [EM §1]; treated as saga book 1 surface [P — EM does not state it] |
| 20 | The Arcanean Creator Principles | `arcanea-creator-principles` | live-in-prod | published [EM §1] |
| 21 | The Legends of Arcanea | `arcanea-legends` | live-in-prod | published [EM §1] |
| 22 | The Wisdom Scrolls of Arcanea | `arcanea-wisdom-scrolls` | live-in-prod | published [EM §1] |

### 1C. The 10 orphan directories — on disk, no registry entry [EM §1]

All: `frankx.ai-vercel-website\content\books\` — "finished-but-invisible, not shoppable, not linked" [EM §1]. Corrected status `complete-unlisted` (per scout group finding). Chapter counts only verified where cited.

| # | Directory | Corrected status | Chapter count |
|---|---|---|---|
| 23 | `vibe` | complete-unlisted | **17 ch** [EM §1] |
| 24 | `vibe-os` | complete-unlisted | **12 ch** [EM §1] |
| 25 | `agentic-builder` | complete-unlisted | not counted [EM §1] |
| 26 | `architects-playbook` | complete-unlisted | not counted [EM §1] |
| 27 | `coherence` | complete-unlisted | not counted [EM §1] |
| 28 | `decentralized-creator` | complete-unlisted | not counted [EM §1] |
| 29 | `gencreator` | complete-unlisted | not counted [EM §1]; lane → GenCreator [P] |
| 30 | `mcp-builders-guide` | complete-unlisted | not counted [EM §1] |
| 31 | `personal-ai-coe` | complete-unlisted | not counted [EM §1] |
| 32 | `the-father-code` | complete-unlisted | not counted [EM §1] |

**Disk total: 33 content directories vs 22 registry entries [EM §1; registry count corrected 2026-11-30, refuter-settled].**

### 1D. Arcanea fiction manuscripts (no frankx.ai registry presence) [EM §5]

| # | Manuscript | Corrected status | Evidence |
|---|---|---|---|
| 33 | Chronicles of Arcanea — Book 2: The Gate-Touched | in-progress (10 ch drafted incl. ch-10) | `Arcanea\chronicles-of-arcanea\book-02-the-gate-touched` [EM §5] |
| 34 | Chronicles of Arcanea — Book 3: The Dragon War | in-progress (through ch-09) | `book-03-the-dragon-war` [EM §5] |
| 35 | Forge of Ruin | council-audited (one audit 2026-04-21) [EM §5] | `book\forge-of-ruin` |
| 36 | Tides of Silence | shell — awaits council pass [EM §5] | one of six named shells |
| 37 | The Hall of White | shell — awaits council pass [EM §5] | — |
| 38 | Heart of Pyrathis | shell — awaits council pass [EM §5] | — |
| 39 | Song of Van Linh | shell — awaits council pass [EM §5] | — |
| 40 | Russian from Tashkent | shell — council-passed 2026-05-15, verdict SHIP WITH STRUCTURAL REVISION, 3 of 4 recommendations applied [EM §5] | — |
| 41 | Sixth one-book shell | shell — awaits council pass | name not enumerated in scout table → D1 enumeration task [EM §5 "six book shells"] |
| 42 | Dragonborne — Book 1: The Last Clutch | in-progress (7 ch) | `dragonborne/book-01-the-last-clutch` [EM §5] |
| 43 | Void Ascending — Book 1 | in-progress (4 ch) | `void-ascending/book-01` [EM §5] |
| 44 | Luminor Rising — The Sinking of Thalmaris | shell/draft, count not verified [EM §5] | `luminor-rising/` |
| 45 | Luminor Rising — The Night Nero Wept | shell/draft, count not verified [EM §5] | `luminor-rising/` |
| 46 | Das Mädchen der drei Sprachen (DE) | **live-in-prod** — PUBLISHED, "first native-language original, German first, English mirror" [EM §5] | mirror program precedent |
| 47–50 | starbound · companions · dungeon-scrolls · living-lore | collections present, depth not verified | `book/` tree = 54 entries, 17 collections [EM §5] |

### 1E. GenCreator and Life Commons

| Brand | Book content found in evidence | Note |
|---|---|---|
| GenCreator | `gencreator` orphan dir (#29) only | no other surface cited in EM |
| Life Commons | **none** | clean zero — WRITE tier §3 is where Life Commons begins [P] |

**HAVE totals (row counts, not asset counts):** exactly 50 rows across the four HAVE tables: 22 + 10 + 18 = 50 [derived: 22 registry rows exactly [Correction 2026-11-30, refuter-settled — the phantom 23rd was a for-loop, not an entry] + 10 orphan rows [EM §1] + 18 Arcanea-side rows, of which #47–50 is one row spanning four collections [EM §5] — the arithmetic now reconciles cleanly], of which 17 rows are live-in-prod.

---

## 2. BUILD — finish what's started (the compounding tier)

Every item: evidence-based next action → gate it must pass. Prioritized by shortest path to a shippable artifact.

| # | Item (evidence) | Next action [P unless cited] | Gate |
|---|---|---|---|
| B1 | `vibe` — 17 ch, complete-unlisted [EM §1] | Add registry entry + DNA record in book-publishing skill; render PDF via `scripts\generate-book-pdfs.mjs` [EM §1] | D1 reconcile clean + VISUAL_QA rendered-artifact pass on the book page [EM §7] |
| B2 | `vibe-os` — 12 ch, complete-unlisted [EM §1] | Same as B1; cross-link via `relatedBook` mechanism that exists in book-publishing skill [EM §3] | Same as B1 |
| B3 | Remaining 8 orphans (`agentic-builder`, `architects-playbook`, `coherence`, `decentralized-creator`, `gencreator`, `mcp-builders-guide`, `personal-ai-coe`, `the-father-code`) [EM §1] | Count chapters (part of D1 script output); registry entry per book; cover per book | D1 reconcile + cover gate (new seat, §5 D5) |
| B4 | Wonderproof — 3 ch on disk [EM §1] | Finish draft via PASS-2 agents (`book-author-team`/`book-chapter-draft`) once landed (B11); excellence-book-writing 5 cardinal rules as edit doctrine [EM §3] | excellence rubric pass by non-author reviewer (maker ≠ checker [EM §7]) |
| B5 | The Next Repetition (slug `spartan-mindset`) [EM §1] | Complete draft; apply D2 slug/title canon; update book-publishing SKILL.md old titles [EM §2] | D2 fix landed + edit pass |
| B6 | A Life You Can Sustain · Before It Exists · From Intention to Action (3 in-progress nonfiction) [EM §1] | Complete drafts in sequence after B5 (one writer per tree rule [EM §8]) | Same as B5 |
| B7 | Warriors of the Golden Age — "Gate V3 pending" is unexplained by any artifact [EM §5]. **Proposed definition of Gate V3** [P]: the gate keeps the pre-existing name of record "Gate V3" [EM §1]; its three rungs are (S1) fiction council craft pass (`/arcanea-author-council`, blocker_threshold 2 [EM §5]); (S2) VISUAL_QA_GATE rendered-artifact pass across states (360/768/1280, console, keyboard, reduced motion [EM §7]); (S3) MULTI_AGENT_DESIGN_COUNCIL pass with qa.verifier ≠ create.actor; priced/launch surface ⇒ different-vendor refuter [EM §7]. Failure of any rung ⇒ do not ship. | Run S1→S2→S3 in order on the storybook | Gate V3 as defined here, ratified by Frank (Decision §7-11) |
| B8 | Chronicles of Arcanea Book 2 (10 ch drafted) [EM §5] | Line edit via `/arcanea-author` T2 Line Editor + Continuity Guardian [EM §5]; then full `/arcanea-author-council` pass | Council verdict = SHIP (blocker_threshold 2 honored) + canon check vs CANON_LOCKED [EM §5] |
| B9 | Six one-book shells awaiting council passes [EM §5] | Queue council runs one shell at a time; start with Russian from Tashkent (apply the 4th outstanding recommendation [EM §5]) | Council verdict per shell; verdicts recorded like `forge-of-ruin/council-audits/2026-04-21` [EM §5] |
| B10 | 12 library books stuck at 5 FAQs (Dispenza ×3, Robbins ×3, Ferriss ×4, Flynn ×2) [EM §2] | Run `/library-deepen` per book to 9 FAQs (precedent: 10 books deepened 4–5 → 9 FAQs [EM §2]) | library-os AEO schema pass (FAQPage/Quotation [EM §3]) |
| B11 | PASS-2 batch plan unlanded (`FrankX\docs\ops\PASS-2-BATCH-PLAN-book-publishing.md`, branch `acos/pass-2-books`) [EM §2] | Land the 2 agents (`book-author-team` Opus composer, `book-chapter-draft` Sonnet) around the 7 shipped builtin subagents to reach 9/9 [EM §2] | Chapter-drafts-compound-across-books test — the plan's own stated motive [EM §2] |
| B12 | `generate-book-epubs.mjs` absent — named in skill, missing on disk [EM §1] | Build it, mirroring `generate-book-pdfs.mjs` shape; EPUB pipeline name already reserved: `epub-gen-memory` [EM §3] | One EPUB per shipped book validates (open in a reader; metadata correct) |
| B13 | Golden Age of Intelligence registry lie | One-line registry status flip; confirm no local rebuild happens (production = SoT [EM §2]) | D1 reconcile clean |
| B14 | `book/series-bible.md:54` Gate 8 "Shift" vs `CANON_LOCKED.md:62` "Starweave" [EM §5] | Edit series-bible to canon term | Canon-keeper review; promotion only via `/lock-decision` [EM §5] |
| B15 | **Polar webhook missing** — the #1 money-path build item [MP §0] | Build `polar` webhook → signed entitlement (spec in §5B MP1) | A test purchase delivers a working signed link end-to-end; until then no book SKU may open [MP §6] |

---

## 3. WRITE — the new-book catalog

Input assets to compound [all EM-cited]: Ten Gates canon (174→1111 Hz, God + Godbeast per Gate, ranks Apprentice→Luminor) [EM §5]; Arcanea Saga (book 1 live, book 2 at 10 ch, book 3 at 9 ch, BOOKS_4_10 outlines) [EM §5]; 22-book library + 277 curated quotes [EM §1]; newsletters (ai-architect-newsletter skill [EM §3]; "Signal Loop" newsletter sections — per the frankx-content-studio skill description, **not in EM** [P]); 10 orphans [EM §1]; **unprocessed input: `FrankX\.intake\inspo_authors_books_map.xlsx`** — book/author inspiration map in intake root [EM §2]; DE original precedent: Hoffnung/Hope [EM §1], Das Mädchen der drei Sprachen [EM §5].

### 3A. Twelve flagships — next 90 days [P]

| # | Working title | One-line concept | Audience | Format | Imprint lane | IP/asset it compounds |
|---|---|---|---|---|---|---|
| F1 | The Golden Age of Intelligence (paid edition) | The complete, live 38.6k-word book becomes the first paid SKU — zero draft risk [EM §2] | builders entering the AI age | ebook + PDF (print later) | I1 Starlight Press | itself: complete in prod [EM §2] |
| F2 | The Arcanea Saga — Book Two: The Gate-Touched | Ten drafted chapters edited to canon and council-passed | epic-fantasy readers | ebook + web-serial [P] | I2 Arcanea Books | 10 ch drafted + full series bible [EM §5] |
| F3 | Vibe | Steering code agents by feel into systems that ship — the 17-chapter invisible book goes visible | devs/creators adopting agent CLIs | ebook + PDF | I1 Starlight Press | `vibe` orphan, 17 ch [EM §1] |
| F4 | Vibe OS | The operating-system companion to Vibe: habits, files, loops | same, one step deeper | ebook + PDF | I1 Starlight Press | `vibe-os` orphan, 12 ch [EM §1]; `relatedBook` cross-sell [EM §3] |
| F5 | The Girl of Three Languages | English mirror of the published German original | storybook/gift readers, DE & EN | DE-EN mirror pair | I2 Arcanea Books / I6 Mirror | Das Mädchen der drei Sprachen, published [EM §5]; Hoffnung/Hope precedent [EM §1] |
| F6 | The Ten Gates: A Capability Map | Canon progression system rendered as nonfiction practice (ranks Apprentice→Luminor) | self-builders, Academy audience | ebook + web | I1 Starlight Press | CANON_LOCKED Ten Gates + Academy curriculum docs [EM §5] |
| F7 | The Father Code | The orphan on fathers, sons, and inherited operating systems — reconciled and launched | narrative-nonfiction readers | ebook + PDF | I1 Starlight Press | `the-father-code` orphan [EM §1] |
| F8 | The Architect's Playbook | Systems-architecture field guide from the orphan draft | technical founders | ebook + PDF | I1 Starlight Press | `architects-playbook` orphan [EM §1] |
| F9 | Signal Loop — Year One | The year's newsletter run, edited into a bound annual | newsletter readers converting to book buyers | ebook + print [P] | I1 Starlight Press | ai-architect-newsletter skill [EM §3]; Signal Loop per frankx-content-studio skill — not in EM [P] |
| F10 | What Twenty-Two Books Taught One Reader | Synthesis essays from the live library — the reading surface becomes an original work | library audience (22 books / 277 quotes live [EM §1]) | ebook + web serial on /library | I4 Life Commons Books | library-os engine + quote corpus [EM §1, §6] |
| F11 | Warriors of the Golden Age — Book Two | Second Arcanean storybook after Book One clears Gate V3 | storybook readers | ebook + print storybook | I2 Arcanea Books | Book One (registry row) + storybook format [EM §1] |
| F12 | Wonderproof (finished) | The 3-chapter start completed to harness length | Wonderproof's existing in-progress audience [EM §1] | ebook + PDF | I1 Starlight Press | 3 ch on disk [EM §1] + PASS-2 agents [EM §2] |

*(inspo_authors_books_map.xlsx is an unprocessed input [EM §2] — first action of the next planning pass is to open it and merge its author/title signals into this slate before F6–F12 titles are locked.)* [P]

### 3B. The 36-core — 12-month slate [P]

| # | Title | Concept | Lane |
|---|---|---|---|
| 1 | Agentic Builder | Builders' manual from the orphan draft | I1 |
| 2 | Coherence | The orphan on staying one system under load | I1 |
| 3 | Decentralized Creator | Owning your rails — orphan completion | I3 GenCreator |
| 4 | GenCreator | The brand-defining book from its own orphan | I3 |
| 5 | MCP Builders Guide | Build MCP servers that agents actually use — orphan completion | I1 |
| 6 | Personal AI CoE | Run your personal center of excellence — orphan completion | I1 |
| 7 | The Next Repetition (finished) | Discipline as repetition — in-progress completion | I1 |
| 8 | A Life You Can Sustain (finished) | Sustainable ambition — in-progress completion | I4 |
| 9 | Before It Exists (finished) | Imagination as build method — in-progress completion | I1 |
| 10 | From Intention to Action (finished) | Manifestation rendered mechanic — in-progress completion | I4 |
| 11 | The Arcanea Saga — Book Three: The Dragon War | 9 ch drafted → done | I2 |
| 12 | The Arcanea Saga — Book Four | From BOOKS_4_10_OUTLINES [EM §5] | I2 |
| 13 | The Arcanea Saga — Book Five | outline exists [EM §5] | I2 |
| 14 | The Arcanea Saga — Book Six | outline exists [EM §5] | I2 |
| 15 | The Arcanea Saga — Book Seven | outline exists [EM §5]; saga core closes at 7 [P — Decision D3] | I2 |
| 16 | Saga Expansion — Book Eight | expansion tier, only if Decision D3 allows [P] | I2 |
| 17 | Saga Expansion — Book Nine | ditto | I2 |
| 18 | Saga Expansion — Book Ten | ditto | I2 |
| 19 | Tides of Silence | shell → council pass → book [EM §5] | I2 |
| 20 | The Hall of White | shell → council pass → book | I2 |
| 21 | Heart of Pyrathis | shell → council pass → book | I2 |
| 22 | Song of Van Linh | shell → council pass → book | I2 |
| 23 | Russian from Tashkent | apply 4th council recommendation → ship [EM §5] | I2 |
| 24 | Sixth shell (name per D1 enumeration) | shell → council pass → book | I2 |
| 25 | Dragonborne — Book One: The Last Clutch (finished) | 7 ch → done [EM §5] | I2 |
| 26 | Dragonborne — Book Two | series continuation [P] | I2 |
| 27 | Void Ascending — Book One (finished) | 4 ch → done [EM §5] | I2 |
| 28 | Void Ascending — Book Two | continuation [P] | I2 |
| 29 | Luminor Rising: The Sinking of Thalmaris | manuscript present [EM §5] | I2 |
| 30 | Luminor Rising: The Night Nero Wept | manuscript present [EM §5] | I2 |
| 31 | Starbound | collection → book [EM §5] | I2 |
| 32 | Companions of Arcanea — Vol. 1 | companion bestiary material → book [EM §5] | I2 |
| 33 | Dungeon Scrolls — Vol. 1 | episodic scrolls → collected edition [EM §5] | I5 |
| 34 | Living Lore — Vol. 1 | living-lore collection → book [EM §5] | I2 |
| 35 | Fire Horse Poems — Vol. II | next poetry cycle; Vol. I live [EM §1] | I5 |
| 36 | The Wordless Laws — Book Three | third law volume [P]; two volumes live [EM §1] | I1 |

### 3C. The 100+ backlist architecture [P]

The mechanism that reaches hundreds without re-inventing each book: **templates × mirrors × formats**.

| Engine | Template | Count math | Rules |
|---|---|---|---|
| Series spines | Saga 7 (+3 expansion), Dragonborne 5, Void Ascending 3, Luminor Rising 3, Starbound 3 | 21–24 | Fiction: AI-council-assisted — `/arcanea-author-council` canon-bound, verdict recorded per book [EM §5]; no human-voice claim |
| One-shot shells | the six shells as a recurring "council novel" program, 2 new shells/year | 6 + 4/yr | Council pass = the gate; shells are cheap to queue [EM §5] |
| Companions & scrolls | one novella per companion (COMPANION_BESTIARY exists [EM §5]); Dungeon Scrolls episodic | 10 + 10 | `dragon`-codex/academy-codex docs feed canon [EM §5] |
| Nonfiction spines | Starlight systems nonfiction: Vibe, Coherence, CoE, MCP, Architect lines — one per estate capability | 12–15 | **Human-voice rule [P]:** nonfiction ships in Frank's voice under excellence-book-writing doctrine ("the reader discovers, the author disappears" [EM §3]); agents draft, Frank-voice pass closes, no council theater [EM §7 anti-pattern] |
| DE⇄EN mirror program | every flagship mirrored (precedent: Hoffnung→Hope, 8 ch each; DE-first original precedent: Das Mädchen [EM §1, §5]) | ×2 on ~25 flagships/cores = +25 | Mirror = new SKU, new slug pattern (`-de`/`-en` content dirs, lesson from the `hoffnung`/`hoffnung-de` cross [EM §1]) |
| Poetry & gift lines | Fire Horse vols I–IV; storybook pair per year | 6–8 | I5 register |
| Library derivatives | 2 synthesis volumes/year from the 22-book/277-quote surface [EM §1] | 2/yr | library-os ENRICH→PUBLISH [EM §3] |
| Newsletter annuals | Signal Loop Year One, Two, Three | 1/yr | anthology template, F9 as mold |

**Arithmetic:** ~24 spines + 10 shells/council novels + 20 companions/scrolls + 15 nonfiction + 25 mirrors + 8 poetry/gift + ~6 derivatives/annuals ≈ **108 distinct SKUs inside 24 months** — without a new format invention. [P]

**Cost control (steward finding):** a full council pass costs 8 model passes per round (7 seats + Lumina) with only one audit artifact on record — running it on all ~100 backlist books multiplies the estate's most expensive step by 100. **Rule: full `/arcanea-author-council` gates flagships only; backlist gets a single-seat craft pass** [MP §2]. Separately: **no per-book token cost receipt exists anywhere — one instrumented book must produce a receipt before any horizon is costed** [MP §2].

---

## 4. IMPRINTS — the six-imprint architecture [P → Decision §7-1, §7-2]

The `publishing-house` skill declares six imprints; no names exist anywhere found [EM §4]. Proposal, grounded in brands the evidence shows:

| # | Proposed imprint | Covers | Register discipline (hard rule [EM §7]) |
|---|---|---|---|
| I1 | **Starlight Press** | Systems nonfiction, FrankX/Starlight technical books | calm authority; no gradient-blob heroes, no bento-for-bento [EM §7] |
| I2 | **Arcanea Books** | The saga, shells, storybooks, companions, canon fiction | mythic register; cross-register leaks are P1 [EM §7] |
| I3 | **GenCreator Press** | Creator-economy and audience-ownership books | bold register [EM §7] |
| I4 | **Life Commons Books** | Sustainable living, life design (A Life You Can Sustain lands here) | calm authority, warmer temperature [P] |
| I5 | **Fire Horse Editions** | Poetry, gift books, scrolls, storybook-verse | mythic × gift register [P]; named after the live poetry asset [EM §1] |
| I6 | **Mirror Editions (DE⇄EN)** | All dual-language pairs | register inherited from the source imprint; DE-first allowed (precedent [EM §5]) |

**Naming conflict** [EM §4]: frankx.ai registry author = "Starlight Publishing House"; Arcanea's own name = "Arcanea Publishing House" (`.arcanea/prompts/luminor-claw-kernel.md:10`, `packages/publishing-house`); FrankX brand-matrix (`docs\strategy\brand-matrix.md:30`) lists Publishing House as an Arcanea product. → **Decision §7-1** (one umbrella, six imprints). Licensing note to reconcile under the same decision: `book/series-pack/book.yaml` says CC-BY-NC-SA-4.0 vs AGENTS.md pin "Luminor — CC-BY-NC" [EM §5].

---

## 5. PIPELINE — production line with gates

### 5A. Stage map (each stage names the existing tool)

| Stage | Nonfiction line | Fiction line | Gate at exit |
|---|---|---|---|
| 1 Idea | book-publishing DNA registry entry (slug/subtitle/status/theme/fonts/voice [EM §3]); inspo xlsx as input [EM §2] | series bible + CANON_LOCKED check [EM §5] | registry entry created; slug canon (D2) |
| 2 Outline | excellence-book-writing doctrine [EM §3] | `outline-story` command [EM §5] | outline reviewed by non-author |
| 3 Draft | PASS-2 agents `book-author-team` + `book-chapter-draft` (land first — B11 [EM §2]); `/author-team` | `write-chapter`/`ultrabook`/`ultrawrite` + Story Architect/Prose Weaver agents [EM §5] | chapter count vs outline |
| 4 Edit | excellence 5 cardinal rules, anti-self-congratulation [EM §3] | `/arcanea-author-council` (blocker_threshold 2 [EM §5]) + Line Editor/Continuity Guardian + `revision-ritual` [EM §5] | council verdict / edit sign-off, maker ≠ checker [EM §7] |
| 5 Cover/design | `arcanea-book-cover` (NB2/Gemini 3.1 Flash Image, Kidd/Mendelsund/Bickford-Smith principles [EM §3]) + `serenia-cover` [EM §3] | same | **NEW cover seat (D5):** VISUAL_QA_GATE rendered-artifact pass; priced surfaces get different-vendor refuter [EM §7] |
| 6 Artifact | `scripts\generate-book-pdfs.mjs` (6×9" PDF [EM §1, §3]); `generate-book-epubs.mjs` — **build (B12)** [EM §1]; `upload-book-pdfs-to-blob.mjs` | same | PDF opens; EPUB validates |
| 7 Publish | books-registry entry + library-os PUBLISH + `publish-distribute` [EM §1, §3] | same | D1 reconcile clean; register check vs DESIGN_TASTE [EM §7] |
| 8 Sell | agenticincome `/offers` (live HTTP 200 [EM §6]); checkout **coded and fail-closed**: `app\api\checkout\polar\route.ts:30-47` maps two book SKUs (`book-of-light-digital`, `book-of-light-deluxe`) behind three gates; 16 Stripe SKUs all `NOT_FOR_SALE` (`lib\checkout-products.ts:20-117`); HMAC-signed, expiring, Blob-streamed fulfillment BUILT (`app\api\download\paid\route.ts`, links from `lib\delivery.ts`) [MP §0] | same | Polar webhook must exist before any SKU opens (MP1, §5B); ladder law (§6); pricing = Frank's button [EM §8] |

### 5B. DEFECT FIX LIST — the seven proven defects

| # | Defect (evidence) | Fix [P] |
|---|---|---|
| D1 | **Registry↔disk mismatch:** 33 content dirs vs 22 registry entries (corrected 2026-11-30); 10 orphans; `golden-age` contentDir outside `content/books/`; Hope contentDir named `hoffnung` [EM §1] | New script `frankx.ai-vercel-website\scripts\reconcile-books.mjs`: diffs registry array vs `content/books/` dirs, prints chapter counts per dir, fails CI on orphan or ghost; run once, then gate every publish |
| D2 | **Slug/title canon broken:** 5 retitles with stale slugs (`spartan-mindset`, `self-development`, `imagination`, `manifestation`, `the-book-of-secrets`); `book-publishing` SKILL.md still uses old titles [EM §2] | Rule: slugs immutable forever, titles free; registry carries `title` + `slug` + `formerTitles[]`; one pass fixes skill doc; redirects for old title-bearing URLs if any exist |
| D3 | **Registry status lies:** Golden Age of Intelligence "in-progress" while complete in prod (12 ch / 38,634 words [EM §2]) | Status flip in registry (B13); reconcile script asserts status vs chapter count |
| D4 | **EPUB half is a ghost:** `generate-book-epubs.mjs` named in skill, absent on disk [EM §1] | Build it (B12) next to `generate-book-pdfs.mjs` |
| D5 | **Cover design has no gate:** today only a prompt recipe exists — no seat, no VISUAL_QA pass [EM §3, §7] | Add cover seat to pipeline stage 5: rendered cover artifact → VISUAL_QA_GATE verdict SHIP/DO NOT SHIP [EM §7]; priced covers require different-vendor refuter [EM §7] |
| D6 | **Missing stages:** no pricing stage, no distribution stage (no KDP/Ingram/print-on-demand, no ISBN step, no rights record — books have no equivalent of the sacred-texts rights records [EM §6]) | Design three stages: rights/ISBN record per book (rights file in book dir [P]); pricing stage (bands §6, Frank's button); distribution adapters spec'd: frankx.ai direct first, KDP/Ingram POD later [P] |
| D7 | **Skill basis stale/ghosted:** book-publishing declares "6-book publishing platform" vs 22-entry registry (corrected 2026-11-30) [EM §3]; publishing-house skill's doctrine root (`starlight\repos\publishing-house\`) and engine (`starlight\repos\author-os`) absent on disk — dead-ends any agent that follows it [EM §4] | Update book-publishing SKILL.md (22 entries, current titles per D2); either restore the publishing-house doctrine root or repoint the skill to this document + imprints §4 [P]; GitHub repos exist (`frankxai/arcanea-publishing-house`, `author-os`, `author-os-skills` [EM §4]) — classification decision is Frank's |

**Money-path build items (steward addendum [MP §3, §6], ranked by severity — MP1 outranks every pricing conversation):**

| # | Gap (evidence) | Fix [P] |
|---|---|---|
| **MP1** | **No Polar webhook** — `app\api\webhooks\` ships only `stripe` and `lemon-squeezy` [MP §0]. Flipping a book SKU open before this exists = **Polar takes money while nothing grants entitlement — a silent revenue leak that looks like a launch** | Build `polar` webhook: `order.created` mints a signed `/api/download/paid?...&sig=` link reusing `lib\paid-download.ts` / `lib\delivery.ts` (HMAC + expiry) — do not invent a second scheme [MP §3, §6] |
| MP2 | No book has a for-sale row: zero of the 16 `CHECKOUT_PRODUCTS` SKUs is a book; the 2 book SKUs in the Polar route are `pre-stage (not for sale)` **and unbuilt/contentless** [MP §0, §3] | Create a NEW Polar SKU for the first paid book (Golden Age of Intelligence) and flip that row `for sale` in a reviewed PR — **never flip the unbuilt `book-of-light-*` rows**; `POLAR_ACCESS_TOKEN` + product env var set; the three-gate design (`polar\route.ts:80-89`) means it cannot go live by accident [MP §6] |
| MP3 | Email continuity gap between domains: frankx.ai has a real Resend list (double opt-in, `app\api\subscribe\route.ts:14,70,363` — code complete, production delivery unproven); agenticincome has a webhook-or-mailto stub — a buyer crossing domains falls out of the list [MP §3] | Verify `RESEND_API_KEY` in production; bridge agenticincome subscribe to the same list |
| MP4 | No book→offer link: nothing on `/library` or `/books/{slug}` points at `/offers` — the 22-book surface never hands off to the live commercial surface [MP §3] | One buy affordance on one flagship page (not a store rollout) [MP §6] |
| MP5 | `/library/build` publishes €27 / €197 / €997 / €4,997-yr with a waitlist CTA — **published prices with no product behind them** (`app\library\build\page.tsx:89,107,127,146`) [MP §4] | Reconcile: page moves fully behind the waitlist or numbers align with Frank's ruled band (Decision §7-8) — two incompatible price stories must not stay live at once [MP §4] |

---

## 6. SELL — the playbook

**Framing, corrected by the steward:** EM §6's "no checkout, no entitlement anywhere in the book path" is true of the book *pages* and false of the book *repository* [MP §0]. **The rail exists and is closed by policy — finishing it is a switch, not a build** [MP §0]:

| Coded and closed (do not rebuild) | Evidence |
|---|---|
| Polar checkout route, fail-closed on three gates, with two book SKUs already mapped (`book-of-light-digital`, `book-of-light-deluxe`, both `pre-stage (not for sale)`) | `frankx.ai-vercel-website\app\api\checkout\polar\route.ts:30-47` [MP §0] |
| 16-SKU price catalog, every SKU `NOT_FOR_SALE` ($19/$29/$47/$67/$97/$147/$497/$2,997 — **zero are books**) | `lib\checkout-products.ts:20-117` [MP §0] |
| Signed paid-download fulfillment — HMAC `sig` + `exp`, streams Vercel Blob without exposing the storage URL; links issued per purchase email | `app\api\download\paid\route.ts` + `lib\delivery.ts` [MP §0] |

Genuinely absent: **Polar webhook (MP1)**, EPUB (D4), print/ISBN/rights (D6), and **any price decision** [MP §0].

**Ladder law (binding):** the ladder-launch ADRs apply to books — **one paid SKU before any second runs a gate**; the estate pays completion cost 5× against one shared gate when five half-built things run in parallel [EM §6]. Money-path form: **one book SKU, one price, one receipt, before a second book is priced** [MP §5]. Therefore: F1 (Golden Age of Intelligence paid edition) is the one paid book; nothing else gets a price until its receipt exists [P].

**Free vs paid split (steward's rule):** free = *reading, quoting, citing, linking* — `/library` stays free permanently; it is the SEO/AEO asset and the only acquisition engine actually running (22 books, 277 quotes [EM §1; MP §1]). Paid = *the artifact you can hold, keep, and hand to someone else* — single-file ebook, print later, packs, patron access [MP §1].

**Funnel map (corrected):** `/library` (free, live) → book page `/books/{slug}` → email capture **EXISTS on frankx.ai** (Resend, double opt-in, Supabase growth-capture, `app\api\subscribe\route.ts:14,70,363` — code complete, production delivery unproven → MP3) → price-ladder page **EXISTS** (`/library/build`: €27/€197/€997/€4,997-yr, CTA = waitlist — published prices, nothing transacts → MP5) → agenticincome `/offers` (live HTTP 200, $67 + $19/mo [MP §3]) → checkout **coded three ways, all closed** (Polar: 4 SKUs, no webhook · Stripe: 16 SKUs, frozen · LemonSqueezy: webhook only) → signed-download fulfillment **BUILT** [MP §3]. Payment rail ruling remains UNDECIDED — Frank's row 22; "Polar while Stripe frozen" is ledger context, not a handover ruling [EM §6; MP §7]. Polar buy path exists in agenticincome main (`7e2a164e3`) but production is deliberately held (`git.deploymentEnabled.main: false`) — releasing is Frank's button [EM §6].

**Pricing bands — steward's, calibrated to the on-disk price culture; PROPOSALS ONLY. Binding constraint stands: no price is decided and none should be published [EM §6; MP §4].** The estate's proven center of gravity for a digital artifact with a professional audience is **$47–$97 one-time** ($67 Blueprint, $97 System Architect Kit [MP §4]):

| SKU type | Proposed band [MP §4] | Anchor |
|---|---|---|
| Single ebook (PDF+EPUB) | $19–$29 | below the $47 pack rung — the cheap first yes |
| Print-on-demand | $34–$49 (buyer pays print+ship) | unit cost unknown — no printer selected; do not scope into horizon 1 [MP §1] |
| Pack/bundle (book + kit + templates) | $67–$97 | the proven rung |
| Library patron/subscription | $9–$19/mo or $97–$147/yr | $19/mo Private Intel precedent |
| Deluxe/collector | $129–$197 | only after a standard edition has receipts |

Decision is Frank's (§7-8) — including a ruling on the €27/€197/€997/€4,997 already live on `/library/build` [MP §7].

**Sellable TODAY with zero new infrastructure — strict answer: the estate cannot take a single dollar for a book today** [MP §6]. Free reading is live (value, not revenue); the only transactable thing is the free Starter Kit (`/delivery/starter-kit`, no payment dependency [MP §6]); Blueprint $67 is one env var away but its payment link is pending and production deploy is held [MP §6].

**Minimum build for the first paid book, ranked by severity** [MP §6, items 1–6]: (1) Polar webhook → signed entitlement (MP1); (2) one NEW book SKU row flipped to for-sale in a reviewed PR + env vars (MP2); (3) EPUB builder (D4/B12); (4) **price decision — Frank's one-line ruling, the actual critical path**; (5) one buy CTA on one flagship page (MP4); (6) reconcile `/library/build` published prices (MP5); **(7) [added over MP §6] rights base ruling (Decision §7-12 — EM §5's CC-BY-NC-SA-4.0 vs CC-BY-NC conflict) + the per-book rights record D6 requires for the first book.** Items 1–3 and 5 are engineering, days not weeks, because every component already exists [MP §6].

**Horizon earning truth** [MP §5]: only the flagship horizon can earn this quarter (one flagship at $29 = first receipt); the 36-core is second-order and wants the $67–$97 pack rung working first; the 100+ backlist **cannot earn on today's rails** (no fiction sell path at all — no SKU, domain, or checkout; `packages/publishing-house` is v0.5.0 WIP with an unbuilt bridge [EM §5; MP §5]) and must not set this plan's shape.

**MONEY-PATH ADDENDUM (folded):** the steward's full analysis is `C:\Users\frank\AppData\Local\Temp\opencode\publishing-money-path-2026-11-29.md` (spend: $0, read-only). Its open money decisions are mirrored in §7 (#6–#8, #13–#14). No revenue claim is made in this document; scenario arithmetic lives in MP §5 and is explicitly not a forecast — no `/library` analytics receipt exists.

---

## 7. FRANK'S DECISION LIST — the gate batch

| # | Decision | Recommendation |
|---|---|---|
| 1 | Umbrella imprint-name ruling ("Starlight Publishing House" vs "Arcanea Publishing House" [EM §4]) | **Starlight Publishing House** as umbrella (already the author string of record in the live registry — on the Warriors storybook row, which is itself draft [EM §1]); Arcanea Books as the fiction imprint — satisfies the brand-matrix listing at imprint level [EM §4] |
| 2 | The six imprint names | Approve I1–I6 in §4 (Starlight Press, Arcanea Books, GenCreator Press, Life Commons Books, Fire Horse Editions, Mirror Editions) [P] |
| 3 | Arcanea series-count lock: 7 vs 10 vs nine-film (three counts on record [EM §5]) | Lock **7-book Saga as the canonical core**; declare BOOKS_4_10 outlines + any "nine-film arc" an **expansion tier**, not canon contradiction — route via `/lock-decision` [EM §5] |
| 4 | Gate-8 name: "Shift" (`book/series-bible.md:54`) vs "Starweave" (`CANON_LOCKED.md:62`) [EM §5] | **Starweave wins** (canon is locked, series-bible drifts) — edit series-bible (B14) |
| 5 | Slug/title reconciliation | Slugs immutable, titles free, `formerTitles[]` tracked (D2) [P] |
| 6 | First paid book or pack | Candidates by readiness [MP §7]: the Multi-agent Ops pack (already gated, PR #54 at `586f81a`, awaiting different-provider review) or one flagship ebook. **Golden Age of Intelligence paid edition (F1)** — complete, live, zero draft risk [EM §2]; `vibe` is the fallback if Frank prefers a builder topic for the agenticincome funnel |
| 7 | Payment rail | Code supports all three: Polar (4 SKUs, **no webhook** → carries MP1 build item), Stripe (16 SKUs, frozen), LemonSqueezy (webhook only) [MP §7]. **Polar** (ledger context while Stripe frozen [EM §6]); releasing agenticincome main to production stays Frank's button |
| 8 | Pricing band | Approve/amend/reject the steward bands in §6; **no price published** until F1's checkout ships [EM §6]; **also rule on the €27/€197/€997/€4,997 already live on `/library/build`** — published prices with no product behind them (MP5) [MP §4, §7] |
| 9 | Cover budget | Generation-side covers via `arcanea-book-cover` (NB2 [EM §3]) — marginal cost exists but is **unmeasured**: cover gens per accepted cover unknown (1–3 typical, unmeasured [MP §2]); measuring it is a first-paid-book receipt item. Reserve human/designer budget only for print-wrap covers of F1 + Saga spines [P] |
| 10 | Fiction under Arcanea imprint or FrankX | **Arcanea Books imprint** (register discipline: mythic stays mythic [EM §7]); umbrella remains Starlight Publishing House |
| 11 | Ratify Gate V3 definition for Warriors (§2 B7) — the term exists but no artifact defines it [EM §5] | Approve the three rungs S1 (council), S2 (VISUAL_QA), S3 (design-council-with-refuter) as the gate named "Gate V3" |
| 12 | Rights/licensing base: `book.yaml` CC-BY-NC-SA-4.0 vs AGENTS.md "Luminor — CC-BY-NC" [EM §5] | one rights file per book dir (D6); recommend harmonizing to the AGENTS.md pin pending counsel [P] |
| 13 | Selling entity + merchant of record (Polar KYC; EU VAT for an NL-based BV — `POLAR-SETUP.md:12` lists it unstarted [MP §7]) | Choose Polar as MoR (it handles EU VAT) and start KYC before any SKU opens [P] |
| 14 | Free-chapter policy for books: does the two-SKU ruling's "six chapters ship free as they land" [EM §6] govern books too? | Books stay fully free to READ on `/library`; paid = the artifact (per the steward split §6); no chapter-count gate on web reading [P] |

---

*Plan ends. Companion contract: `docs\publishing\SUCCESS.md`. No push, no publish, no pricing, no money — all Frank's buttons [EM §8].*
