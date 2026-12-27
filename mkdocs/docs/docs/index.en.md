---
description: "Documentation for Lawlean, a staged pipeline that turns current Korean statutes into logic a machine can check in Lean 4."
---

# Lawlean documentation

**Methodology and tools for formalizing Korean statutes in Lean 4.**

Lawlean is a staged pipeline that takes the full body of current Korean statutes and turns their provisions into logic that a machine can check (Lean 4). The source data is the Markdown files of the [legalize-kr](https://github.com/legalize-kr) family: statutes, administrative rules, local ordinances and court decisions, plus former editions of statutes from the git history.

```mermaid
flowchart LR
  A[Statute text] -->|rules| B[Enumeration & IDs]
  B -->|rules| C[Reference &<br>defined-term graph]
  C -->|rules| D[Consistency analyses]
  C -->|LLM| E[Classification]
  E -->|LLM| F[Intermediate<br>representation IR]
  F -->|LLM| G[Lean declarations]
  G -->|Lean| H[Compile & conflict checks]
  H --> I[Human review]
  H -.error feedback.-> G
```

## Design notes

- **Legal propositions are not mathematical propositions.** What Lean checks is a mathematical proposition modelled on the legal one. The edition, the interpretation and the facts are stated as premises, and Lean confirms only that the conclusion follows from them. → [Legal propositions](legal-proposition.md)
- **The LLM only gets what rules leave over.** IDs, structure, reference resolution and the scope of defined terms are all produced first by deterministic (reproducible) scripts. The LLM receives that result as an input *packet*, so when a model gets something wrong, the stage where it went wrong can be traced.
- **Every unit gets a stable ASCII ID.** `L011357.A15.P1` = Personal Information Protection Act, Article 15(1). The same ID is used as the Lean name, file name and DB key. → [ID scheme](ids.md)
- **Two layers for the large cycle between laws.** The cross-reference graph has a strongly connected component of about 2,280 laws (2,295 listed; estimate, 95%: 2,226 to 2,295), so there is no import order at the level of whole laws. Splitting defined terms (vocabulary layer) from norms (norm layer) works around this. → [Lean design](lean/index.md)
- **Open-textured concepts stay open.** Concepts such as "justifiable grounds" (정당한 사유) or "without delay" (지체 없이) are not given an arbitrary concrete meaning; they stay `opaque`. Readings taken from court decisions are recorded separately as *interpretations* with their source, not as new rules. → [Open texture & case law](lean/open-texture.md)

## Statute corpus size (corpus as of 2026-12-09, counted 2026-12-12)

<div class="stat-grid" markdown>
<div><b>5,793</b><span>laws and rules (1,766 Acts)</span></div>
<div><b>208,312</b><span>article headings (about 195,800 not deleted)</span></div>
<div><b>422,494</b><span>paragraphs (항)</span></div>
<div><b>503,157</b><span>subparagraphs (호)</span></div>
<div><b>53,505</b><span>items (목)</span></div>
<div><b>99.4%</b><span>references resolved to a law (782,108 of 787,205 reference edges)</span></div>
</div>

0 parse errors, 0 out-of-order or duplicate numbers. The 258 empty articles are mostly deleted articles.

## Where to start

| Goal | Read |
|---|---|
| Run it yourself | [Getting started](getting-started.md) |
| Run everything unattended | [Getting started › Everything at once](getting-started.md#run-all) |
| How legal propositions differ from mathematical ones | [Legal propositions](legal-proposition.md) |
| Why it is designed this way | [Methodology](methodology.md) |
| What each script produces | [Pipeline](pipeline/index.md) |
| LLM prompts and server setup | [4. LLM tasks](pipeline/llm.md) |
| Measure LLM speed and accuracy | [LLM speed & accuracy](pipeline/bench.md) |
| Administrative rules, ordinances, case law | [Other corpora](pipeline/corpora.md) |
| Lean types and conventions | [Lean design](lean/index.md), [Example](lean/example.md), [Open texture & case law](lean/open-texture.md) |
| Browse the results | [Viewer & visualization](viewer.md) |
| Consistency problems found by rules alone | [3. Consistency analyses](pipeline/analyses.md) |
| What comes next | [Roadmap](../roadmap.md) |

!!! warning "Status"
    The rule-based stages run on all four corpora. The LLM stage (4) has prompts, scripts and a benchmark ready; full-corpus LLM results are not published yet. `lean/Lawlean/Core.lean` still has to be confirmed with `lake build`.
