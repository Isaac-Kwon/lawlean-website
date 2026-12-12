---
template: home.html
title: Interpretation example
description: "Article 15(1)-(3) of the Personal Information Protection Act in hand-written Lean 4, compared with the statute word by word."
og_title: "PIPA Article 15, word by word in Lean · Lawlean"
hide: [navigation, toc, footer]
---

<section class="lx-hero ix-top">
<div class="lx-hero-in lx-one">
<div>
<p class="lx-eyebrow">Personal Information Protection Act · Article 15(1)–(3)</p>
<h1 class="lx-title">One article,<br>word by word</h1>
<p class="lx-lede">Article 15 says when personal information may be collected and used. We read its three paragraphs, and the Decree article that paragraph 3 delegates to, and wrote them in Lean by hand. Each word of the text became a small element of its own. The same element is reused wherever the word comes back, so the paragraphs are tied together by the same symbols. The definitions of Article 2 are written as Lean definitions (<code>def</code>), and Article 15 uses them.</p>
<p class="ix-notice">This is an example of how a statute can be read in Lean; it is not actual output of lawlean. It does not guarantee any interpretation of the law. It is only an example, not a complete reading: some words of the statute are left out.</p>
</div>
</div>
</section>

<section class="lx-section" markdown="1">

## Text and Lean, element by element {: .lx-h2 }

<p class="lx-sub">The statute is on the left, the Lean on the right. Point at a part of the statute: the matching Lean is marked on the right and joined to it by a line. Click to keep it, Esc to release. It works from the Lean side too. Words with nothing in the Lean are struck through.</p>

<!-- ix:compare -->

</section>

<section class="lx-section" markdown="1">

## How the text is taken apart {: .lx-h2 }

<p class="lx-sub">Nouns, acts and the links between them are declared once. A phrase such as “the data subject’s consent” is not one opaque name. It is an act of consent, with the data subject as the one who gives it.</p>

| Kind | What it covers | Examples |
|---|---|---|
| Defined terms and acts | terms of Article 2, shared with the rest of the Act | `«개인정보»` `«정보주체»` `«개인정보처리자»` `«수집»` `«이용»` `«동의»` |
| Roles of an act | who does it, to whom, on what, with what content | `«행위자»` `«상대방»` `«대상»` `«내용»` |
| Things and acts of this article | nouns and verbs that appear in the text | `«목적»` `«이익»` `«범위»` `«불이익»` `«요청»` `«변경»` |
| Relations | the small words that join them: “of”, “for”, “within” | `«귀속»` (whose) `«목적의»` (purpose of an act) `«기준»` (range set by) `«범위안»` (inside a range) |
| Open words | words for which the law sets no standard | `«필요»` `«불가피»` `«명백히»` `«합리적»` |

An open word is one word for the whole article, but each use keeps its own meaning. “Necessary” in item 4 and “necessary” in item 7 share the symbol `«필요»` and are not forced to mean the same thing, because each use carries the number of its item.

### Where the paragraphs meet

The same symbols link the paragraphs. These links are what let a theorem carry a fact from one paragraph to another.

| Element | Paragraph 1 | Paragraph 2 | Paragraph 3 |
|---|---|---|---|
| `«동의받음»` consent received | item 1: a ground for collection | the duty to inform applies when it is received | not needed: use without consent |
| `«목적의» c p` purpose of the collection | the use stays in the range of this purpose | item 1: the purpose must be told | “the original purpose of collection” |
| `«범위»`, `«범위안»` range | range set by the purpose | — | range reasonably related to the purpose |
| `«불이익»` detriment | — | item 4: detriment from refusing | whether a detriment arises |
| `«이용»` use | the second permission | item 3: period of use | the permission |

</section>

<section class="lx-section" markdown="1">

## The norms {: .lx-h2 }

<p class="lx-sub">Six norms, each with a subject, a condition and an act. “May” gives a permission, “must” an obligation.</p>

| Text | Lean | Kind | Condition | Act |
|---|---|---|---|---|
| ① “…may collect” | `A15.P1.collect` | permission | personal information and one of items 1–7 | collecting it |
| ① “…may use within the range of that purpose” | `A15.P1.use` | permission | the same ground, and it was collected | using it inside the range set by the collection purpose |
| ② first sentence | `A15.P2.inform` | obligation | consent under item 1 of ① is received | telling every matter in items 1–4 |
| ② second sentence | `A15.P2.onChange` | obligation | a matter is changed | telling the change and receiving consent to it |
| ③ with Decree Art. 14-2(1) | `A15.P3.use` | permission | it was collected; consent is not a condition | use in a range reasonably related to the original purpose, after the matters were considered |
| Decree Art. 14-2(2) | `Decree.A14_2.P2` | obligation | use or provision without consent goes on continuously | publishing the criteria and having the privacy officer check |

### Paragraph 1

<!-- ix:decl A15.P1.collect A15.P1.use -->

### Paragraph 2

<!-- ix:decl A15.P2.inform A15.P2.onChange -->

### Paragraph 3

<!-- ix:decl A15.P3.use -->

</section>

<section class="lx-section" markdown="1">

## Shared vocabulary {: .lx-h2 }

<p class="lx-sub">Every element used above, with its declaration, the relations it takes part in (read from the Lean) and where it appears.</p>

<details class="ix-fold" markdown="1">
<summary>Show all elements and their relations</summary>

<!-- ix:vocab -->

</details>

</section>

<section class="lx-section" markdown="1">

## What follows, and what does not {: .lx-h2 }

<p class="lx-sub">Because the paragraphs share symbols, some facts carry over by proof alone. Others need a reading that the text does not settle; those take the reading as an explicit argument.</p>

Proved from the text as written:

- Consent of every data subject under item 1 licenses the collection (`A15.P1.consent_licenses`).
- Collecting on the consent ground triggers the duty to inform of ② (`A15.P2.consent_ground_triggers_notice`).
- If the duty of ② was met, the data subject was told the very purpose that bounds the use in ①:

<!-- ix:decl A15.P2.purpose_bounding_use_was_told -->

- Paragraph 3 applies with no consent at all (`A15.P3.applies_without_consent`).
- Without the second sentence of item 6, item 6 is not a ground (`A15.P1.I6_needs_proviso`).

Not provable without a further step:

- That the range of ① is a range “reasonably related” to the purpose in ③. Both use the same purpose and the same `«범위»`, but the text does not say the one is the other, so the theorem takes the link as a hypothesis. The same claim without it is a validation case that must fail to compile.

<!-- ix:decl A15.P3.range_from_P1 -->

- That consent given without the notice of ② does not count under item 1. This is the named reading `A15.reading.informedConsent`.
- That each matter of the Decree must come out in favour of the use, so a use without safeguards is barred. This is the named reading `A15.reading.cumulative`; the opposite reading weighs them together.

Readings made in the definitions, for a lawyer to check: the ground of ① governs both verbs (R1); item 1 needs the consent of every data subject of the information (R2); the second sentence of item 6 is a further condition on the same interest (R3); “이를” in ② is the change (R4); the outcome of the weighing under ③ is an open judgment (R5); a third party is anyone who is neither the data subject nor the controller (R6); “safety and well-being” in item 7 is read as either of the two (R7).

Not modelled: time (each formula speaks of one situation), Articles 16, 22 and 22-2, Article 17(4), and how ③ fits with Article 18(1). The whole file, with its header, is on the [example page](docs/lean/example.md).

<p class="lx-note">That the Lean compiles does not show that it says what the law says. The readings are candidates for review.</p>

<p class="lx-note">Every piece of Lean on this page is copied, at build time, from <code>lean/Lawlean/Examples/PIPA_A15_Reading.lean</code>, a file that compiles in the Lawlean library. The statute text is the <code>Source</code> text in that file, which a test compares with the pinned corpus. The build stops if the two drift apart.</p>

</section>
