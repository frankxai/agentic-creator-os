# SUCCESS.md — Publishing House Master Plan (omo contract)

**Deliverable:** `docs\publishing\PUBLISHING-HOUSE-PLAN.md`
**Author/owner:** opencode plan-author subagent (session of 2026-11-29)
**Rule:** the verifier is never the author. Verifier classes below: **QP** = quality-pass verifier (separate session, different model family preferred — honest labeling if same family [EM §7, §8]); **RS** = revenue steward; **F** = Frank (gate owner).

Evidence base the plan must match: `C:\Users\frank\AppData\Local\Temp\opencode\publishing-house-evidence-2026-11-29.md` (EM) + `C:\Users\frank\AppData\Local\Temp\opencode\publishing-money-path-2026-11-29.md` (MP).

---

## Success criteria

- [ ] **1. HAVE-tier statuses match the evidence.** Spot-check ≥10 claims: (a) Golden Age of Intelligence listed `live-in-prod` with 12 ch / ~38,634 words and "registry says in-progress = wrong"; (b) 10 orphans named, `vibe`=17 ch, `vibe-os`=12 ch; (c) 5 stale slugs listed (`spartan-mindset`, `self-development`, `imagination`, `manifestation`, `the-book-of-secrets`); (d) 33 dirs vs 23 registry entries; (e) Das Mädchen der drei Sprachen published-de; (f) Wonderproof = 3 ch; (g) Russian from Tashkent = SHIP WITH STRUCTURAL REVISION, 3/4 applied; (h) Hope contentDir = `hoffnung`, Hoffnung = `hoffnung-de`; (i) six shells, one unenumerated; (j) `golden-age` contentDir outside `content/books/`.
  **Owner:** plan author · **Verifier:** QP · **Method:** open EM §1/§2, compare cell-by-cell with plan §1.

- [ ] **2. Every BUILD item (B1–B15) names a next action AND a gate.** No row may end at "finish it."
  **Owner:** plan author · **Verifier:** QP · **Method:** read §2 table right-to-left; any row lacking either cell = FAIL.

- [ ] **3. WRITE tier complete.** (a) 12 flagships, each with all five fields: title, concept, audience, format, imprint lane, compounded IP; (b) 36-core slate as title+concept+lane table; (c) 100+ backlist architecture with templates, DE/EN mirrors, formats, imprint lines, council-vs-human-voice rules, and explicit count arithmetic; (d) `inspo_authors_books_map.xlsx` named as unprocessed input; (e) council-cost control rule (flagships only, single-seat backlist) citing MP §2.
  **Owner:** plan author · **Verifier:** QP · **Method:** count rows; check five-field completeness per flagship.

- [ ] **4. Defect fix list covers all 7 proven defects + money-path items.** D1 registry↔disk; D2 slug/title canon; D3 GAI status lie; D4 EPUB ghost; D5 cover gate seat; D6 missing pricing/distribution/rights stages; D7 stale/ghosted skills — each with an EM citation. Plus MP1–MP5 with **MP1 = Polar webhook, first money-path item, framed as "takes money, grants nothing" severity** [MP §0, §3].
  **Owner:** plan author · **Verifier:** QP for D1–D7, RS for MP1–MP5 · **Method:** EM §1–§4 cross-check; MP file cross-check.

- [ ] **5. Decision list numbered, one line each, each with a recommendation.** Minimum: imprint umbrella name; six imprint names; series-count lock (7/10/nine-film → `/lock-decision`); Gate-8 name; slug/title rule; first paid book; payment rail; pricing band; cover budget; fiction imprint home; Gate V3 ratification; rights base; selling entity/MoR; free-chapter policy.
  **Owner:** plan author · **Verifier:** F (decides), QP (checks form) · **Method:** count ≥14 numbered rows with a bolded recommendation each.

- [ ] **6. No invented facts.** Every factual claim cites EM/MP § or a repo path; everything else is marked `[P]`. Grep check: no number, path, status, or count appears without an EM/MP citation or `[P]`.
  **Owner:** plan author · **Verifier:** QP + RS joint · **Method:** each verifier greps 10 random claims; any basisless fact = FAIL.

- [ ] **7. Design-canon constraints embedded.** (a) register discipline named per imprint (calm authority / mythic / bold); (b) covers require a VISUAL_QA_GATE rendered-artifact pass (D5) and priced surfaces require a different-vendor refuter (Gate V3, §5A stage 5/8); (c) maker ≠ checker cited for edit gates; (d) no banned patterns prescribed anywhere (gradient blobs, glass-on-glass, bento, marquee, cursor trails).
  **Owner:** plan author · **Verifier:** QP · **Method:** EM §7 cross-check; keyword scan of the plan.

- [ ] **8. No gate crossed by this work.** One branch `agent/opencode/publishing-house-plan-2026-11-29`; a docs-only file set (exactly the two files under `docs\publishing\`); clean tree; all commits local-only, never pushed; **no PR, no publish, no price published, no money, no edits outside the two files, no npm/build/install.** (Commit count is free; the initial commit must be titled `docs: publishing house master plan + success criteria (evidence-cited)`, later commits are quality-pass amendments.)
  **Owner:** plan author · **Verifier:** QP · **Method:** `git log --stat origin/main..HEAD` (local — verifies branch + file set), `git status --porcelain`, remote query shows zero new refs.

- [ ] **9. Steward corrections folded.** (a) §6 leads with "rail exists and is closed by policy — a switch, not a build," citing `polar\route.ts:30-47`, `checkout-products.ts:20-117`, `download\paid\route.ts`; (b) EM's "no checkout in the book path" is nowhere repeated as fact; (c) pricing bands are the steward's ($19–29 / $67–97 / $9–19-mo etc.), not invented EUR bands; (d) "cannot take a single dollar for a book today" verdict present; (e) `/library/build` four-price flag converted into Decision §7-8 and defect MP5.
  **Owner:** plan author · **Verifier:** RS · **Method:** MP §0/§4/§6 cross-check against plan §6.

- [ ] **10. Specificity bar.** "Comparable is a failing verdict": verify the plan names exact mechanisms (script names, route paths, gate names, thresholds) wherever the estate already has them, rather than abstractions like "streamline" or "optimize."
  **Owner:** plan author · **Verifier:** QP · **Method:** grep plan for `streamline|optimize|leverage|unlock` — zero hits expected as mechanisms; sample 5 mechanisms and confirm each names a real path/tool.

---

## Convergence rule

Each failed criterion returns to the owner with the verifier's failing line reference; author fixes and resubmits; verifier re-checks **every** box, not just the fixed one. Loop until all 10 boxes pass or Frank cuts scope. Record the final pass in this file as a `RECEIPT` block: date, verifier identity, per-criterion verdicts, what shipped, what was cut.
