---
description: "How the published counts were checked: classification by cause, stratified sample, blind judgment from the statute text, precision per stratum, 95% intervals, a second judgment, and the checked figures."
---

# How the figures are checked

The rule-based scripts list **review candidates**. A listed row is not an error: legal discretion and interpretation can make it valid. This page says how many listed rows survive a check against the statute text, and shows the checked number next to the listed one. Wherever the site gives a figure that an audit covers, it gives the checked figure and links here.

## Reference date and splits

- **Reference date**: 2026-12-09. The corpus is pinned to that date.
- **In force**: the law's pinned text takes effect on or before the reference date.
- **Text effective later**: the pinned text of 349 laws is a later version, with an effective date after the reference date (346 carry a date, 3 carry the placeholder date 9999-01-01). A row whose citing or cited law is one of them is counted under "text effective later". It never enters an in-force figure.
- **Legacy**: instruments promulgated before 1948-07-17 (colonial-era and military-government instruments). Their text is often garbled, so they are reported apart.
- **Interval**: a 95% interval from sampling alone. Counts that come from a deterministic rule or a join carry no interval.

## Method

1. **Classification by cause.** Every listed row is put by rule into one cause class, for example "the reference belongs to a law named earlier in the sentence", "an annex row", "the target law is a repeal stub", "the cited unit exists but is deleted".
2. **Stratified sample.** A seeded random sample is drawn from each cause class. Small classes are sampled in full or nearly so. The number judged per stratum is 2 to 60.
3. **Blind judgment from the source text.** A reviewer reads the citing text and the cited text without seeing the class or the flag, and gives a verdict and a reason. The statute text decides, never the flag. The reviewers were language models; no lawyer has reviewed the verdicts.
4. **Precision per stratum.** The share of sampled rows that are genuine, with its interval.
5. **Estimate.** The share is applied to the size of each stratum and summed. The interval of the total combines the strata and corrects for the finite population.
6. **Second judgment.** For broken references, an independent second reviewer judged 104 of the 208 sampled rows, again blind. Agreement over the seven verdict classes is 0.96 (Cohen's kappa 0.94). On "genuine or not" it is 0.98 (kappa 0.94). The two disagreements on genuine rows would lower the genuine count by about 2%, which is small next to the sampling interval. The other audits had one judge and one pass; reviewer error there is not measured.
7. **Cross-check against official data.** For delegation, hierarchy, broken references, the headline counts and the pending list, the lists were also joined to the delegation, hierarchy and in-force article lists that law.go.kr publishes. These are deterministic joins with no sampling and no judging, so they carry no interval. They show where the official data agrees, says otherwise, or has no entry.

## The checked figures

"Listed" is what the rules put on the list. "Checked" is the estimate after the audit. Intervals are 95%.

### Broken references

Listed by the first extractor: 7,526 rows.

| | Checked |
|---|---|
| Genuinely broken in the text in force on 2026-12-09 | about 1,040 (790 to 1,290); about 550 point to a deleted unit, about 380 to a unit that does not exist |
| Broken only in the later text of the 349 laws | about 780 (630 to 930) |
| Not a defect of the cited text (extraction or drafting convention) | the remaining 5,700 or so |

What the official in-force data says about the in-force estimate: it confirms about 560 (400 to 710), cannot test about 300 (190 to 430), and shows the unit exists in about 190 (120 to 270). Of the 780 that are listed as broken only in later text, about 370 are broken in the text in force as well.

After the extractor was revised for the causes below, the list holds **3,475 rows**. These are deterministic counts by rule, split as follows.

| Split | Rows |
|---|---:|
| Citing and cited law in force, not legacy | 2,286 |
| of these, confirmed (deleted target 649, missing target in a named law 193) | 842 |
| of these, likely (missing target in the parent law) | 283 |
| of these, candidate (missing target inside one law) | 851 |
| of these, withdrawn by rule (repeal stub, items held in an image or table, deliberate citation of the earlier wording) | 310 |
| A law's pinned text is effective later | 1,093 |
| Legacy instruments | 96 |

Precision of the grades, from the hand-judged sample: 38 of 40 deleted-target rows read as genuine, 11 of 12 missing-target rows in a named law, and 1 of 24 for candidates inside one law, which is why they stay a separate grade. Against the 208 judged rows, the revised extractor still flags 62 of the 63 genuine ones and no longer flags 98 of the 120 wrong ones.

Main causes of wrong rows: a law named earlier in the sentence (bare names without 「」, long article lists, 같은 법); annex rows, quoted replacement text, law numbers, tariff headings, treaty articles and tables; "법" or "영" in rules that govern several laws; an item attached to the wrong paragraph; omitted paragraphs that resolve to one unit; items held in images or tables; the later text of the 349 laws; legacy instruments.

### Delegation

Listed: 3,642 delegation gaps among 47,180 delegating articles, and 11,182 unanchored subordinate citations.

| | Checked |
|---|---|
| Delegation gaps: a real delegation, the right subordinate law, and no citation | about 2,700 (2,260 to 3,130); in force about 2,120 (1,780 to 2,460), text effective later about 580 |
| of these, no implementing article found: the review candidates | about 1,130 (700 to 1,560); in force about 810 |
| of these, implemented by a subordinate article that does not cite it | about 1,570 (1,130 to 2,010) |
| Listed but a subordinate law does cite the article | about 680 (290 to 1,080) |
| Unanchored subordinate citations: a real citation to an article with no delegation wording | about 9,740 (8,330 to 11,160); in force about 7,810 |
| Delegating articles by target | 43,474 to statute-level instruments, 3,706 to charters, ordinances and notices |

Official data: it agrees with 3,018 of the 3,642 gaps (no sample; the audit estimate is about 2,700), agrees that about 1,130 have no implementing article, finds no delegation in the article for 10,264 of the 11,182 unanchored rows, and confirms the 43,474 and 3,706 split for 96.1% of the delegating articles. Of the laws with no parent link, about 1,440 are not statutes and 1,079 of those have a parent in the official data.

### Sanctions

Listed: 27,877 sanction links and 28,120 unsanctioned duties. The sample was 43 sanction links and 40 articles, so the intervals are wide.

| | Checked |
|---|---|
| Sanction links where the penalised act violates the target or an order issued under it | about 21,500 ± 4,300; in force about 13,400 ± 3,700, text effective later about 8,100 ± 2,200 |
| of these, direct violation only | about 17,000 ± 4,500 |
| Unsanctioned duties: real duty wording and no sanction found | about 23,700 ± 4,100; in force about 17,900 ± 3,300, text effective later about 5,800 ± 1,500 |
| of these, binding duties on a private person | about 8,100 ± 4,300 |

Of the 43 sampled links, 18 are direct, 6 indirect, 5 joint-penalty links to a penalty article, and 14 wrong. The links cover 14,357 distinct violated articles. Of the 40 sampled articles, 22 are duties of the state or public bodies.

### Defined terms, cycles, counts

| Figure | Listed | Checked |
|---|---:|---|
| Terms defined differently across laws | 1,175 | about 595 (436 to 736) differ in their general definition; about 357 (230 to 549) clearly; about 408 (283 to 559) still differ when only laws in force are compared |
| 「유족」 | 29 wordings | about 13 distinct meanings across 32 laws |
| 「공공기관」 | 22 wordings | 29 full texts, about 20 distinct meanings across 32 laws |
| Laws in the largest citation cycle | 2,295 | about 2,282 (2,226 to 2,295); 1,596 without the 349 later-text laws |
| Articles in the largest article-level cycle | 6,514 | about 6,291 (5,747 to 6,508) |
| Cyclic groups at unit level (항·호·목) | 952 | about 915 (839 to 950); 447 are two paragraphs of one article |
| References between laws | 787k | 377,608 across laws, 409,597 within one law (787,205 reference edges in all) |
| Laws and rules | 5,793 | 1,766 Acts, 2,041 decrees, 1,986 other rules; 5,643 appear in the official current list, the other 150 are repealed, merged or legacy |
| Article headings | 208,312 | about 195,800 are not deleted (12,554 are shells of deleted articles) |
| Laws with a later pinned text | 346 | 349 (3 have the placeholder date 9999-01-01) |

The law-level cycle estimate rests on 40 sampled edges, all of which linked the right pair of laws.

## Limits

- The audits ran on the first full run of 2026-12-13. The extractor was revised afterwards, and the reruns list different row counts (4,572 delegation gaps, 10,913 unanchored citations, 27,846 sanction links, 28,121 unsanctioned duties, 1,174 term conflicts). Only the broken-reference rerun has been graded and split as above. The other rates have not been measured again on the rerun.
- Intervals cover sampling error only. Reviewer error is measured for broken references alone.
- Strata hold few sampled rows in the sanction audit.
- The reviewers were language models. A lawyer's reading may differ, and a row we count as not genuine can still be a legitimate drafting choice.
