---
template: home.html
title: Lawlean
description: "Parsing, cross-referencing and checking 5,793 Korean laws and rules, and translating them into Lean 4."
og_title: "Lawlean: Korean statutes as checkable logic"
hide: [navigation, toc, footer]
---

<section class="lx-hero">
<div class="lx-hero-in">
<div class="lx-hero-text">
<p class="lx-eyebrow">Korean law × Lean 4</p>
<h1 class="lx-title">Korean statutes<br><span class="lx-grad">as checkable logic</span></h1>
<p class="lx-lede">Lawlean parses the Korean statute corpus (5,793 laws and rules, 208,312 article headings) together with administrative rules, local ordinances and court decisions. It links cross-references, runs rule-based consistency checks, and aims to translate provisions into Lean 4.</p>
<div class="lx-cta">
<a class="lx-btn lx-btn-primary" href="analysis/">Explore the analysis →</a>
<a class="lx-btn" href="docs/">Read the docs</a>
<a class="lx-btn lx-btn-ghost" href="https://github.com/Isaac-Kwon/lawlean">GitHub</a>
</div>
<!-- dataset not uploaded yet: <p class="lx-doi"><a href="https://doi.org/10.5281/zenodo.25047670"><span>DOI</span>10.5281/zenodo.25047670</a> Dataset on Zenodo</p> -->
</div>
<div class="lx-hero-card" aria-label="Example: Personal Information Protection Act, Article 15(1)">
<div class="lx-card-head"><span class="lx-dot"></span><span class="lx-dot"></span><span class="lx-dot"></span><span class="lx-card-name">L011357.A15.P1 · collect</span></div>
<div class="lx-card-law" lang="ko">개인정보처리자는 다음 각 호의 어느 하나에 해당하는 경우에는 개인정보를 수집할 수 있으며 그 수집 목적의 범위에서 이용할 수 있다.<small lang="en">Personal Information Protection Act, Art. 15(1). The code is the first of the sentence’s two permissions, collection, copied from the compiled file.</small></div>
<!-- ix:decl A15.P1.collect .lx-card-code -->
<p class="lx-card-more"><a href="interpretation-example/">See the interpretation example →</a></p>
</div>
</div>
</section>

<section class="lx-strip">
<div><b>5,793</b><span>laws and rules (1,766 Acts)</span></div>
<div><b>208,312</b><span>article headings (about 195,800 not deleted)</span></div>
<div><b>377,608</b><span>references between laws</span></div>
<div><b>99.4%</b><span>resolved to a law by rules alone</span></div>
<div><b>2,282</b><span>laws in one citation cycle (estimate, 95%: 2,226 to 2,295)</span></div>
</section>

<section class="lx-section" id="finds">
<h2 class="lx-h2">What it finds</h2>
<p class="lx-sub">Below are examples of problems that surfaced when the statutes were analysed together. All of them were found by rule-based scripts, without a language model.</p>
<div class="lx-case">
<div class="lx-case-text">
<p class="lx-tag">Example · a law that no longer exists</p>
<h3>「문화재보호법」 was renamed and split, but 12 laws and rules still cite it</h3>
<p>Act No. 19590 (promulgated 2023-08-08) renamed the Cultural Heritage Protection Act to the Act on the Preservation and Utilization of Cultural Heritage, and natural monuments moved to a new Act on Natural Heritage. The current text of 3 Acts and 9 Enforcement Rules still names 「문화재보호법」, including Article 2 of the Fine Arts Promotion Act and Article 2 of the Wildlife Protection and Management Act.</p>
<p>These citations do not appear to lose effect, since the “relationship to other laws” clauses in the supplementary provisions of the two new Acts (Article 10 and Article 9) treat old citations as citing the corresponding new provision. Settling what a given citation means, however, requires consulting those clauses.</p>
<p class="lx-more"><a href="analysis/#vanished">More repealed and renamed laws →</a></p>
</div>
<div class="lx-case-side">
<div class="lx-cite"><b>미술진흥법 제2조</b><span>「문화재보호법」의 적용을 받는 문화재</span></div>
<div class="lx-cite"><b>야생생물 보호 및 관리에 관한 법률 제2조</b><span>「문화재보호법」 제25조에 따라 천연기념물로 지정된 동물</span></div>
<div class="lx-cite"><b>농촌공간 재구조화 및 재생지원에 관한 법률 제31조</b><span>「문화재보호법」 제35조제1항제1호ㆍ제2호ㆍ제4호에 따른 허가</span></div>
<div class="lx-cite lx-cite-more">+ 9 Enforcement Rules (법인세법, 건설기술 진흥법, 민방위기본법 …)</div>
</div>
</div>
<div class="lx-grid2 lx-problems">
<div class="lx-feat"><h3>Hidden dependence on the Civil Act</h3><p>개인정보 보호법 never cites 「민법」. Article 39 (damages) nonetheless appears to presuppose the Civil Act’s notions of damage and fault, and 친족 (relatives) in Articles 7-11 and 42 is most naturally read within the scope of Civil Act Article 777.</p></div>
<div class="lx-feat"><h3>Same term, different scope</h3><p>In 공익법인법, “공익법인” covers scholarships, research grants, learning and charity. 「상속세 및 증여세법」 Article 16 defines “공익법인등” more broadly, including religious work. About 595 of the 1,175 terms the rules listed are defined differently across laws (95%: 436 to 736).</p></div>
<div class="lx-feat"><h3>Limited and implicit references</h3><p>공익법인법 Article 1 says it supplements the Civil Act’s rules on corporations, which suggests that the Civil Act’s rules on corporations apply as a whole without any article being named. 개인정보 보호법 Article 28-11 applies two articles <i>mutatis mutandis</i> and swaps the terms they use.</p></div>
<div class="lx-feat"><h3>Can a law be read on its own?</h3><p>The rules find no outside dependency in 2 of the 20 articles of 공익법인법, and in 40 of the 129 articles of 개인정보 보호법. The remaining articles appear to require another Act, a decree, or a term defined elsewhere.</p><p class="lx-more"><a href="analysis/#cases">Both laws, article by article →</a></p></div>
</div>
</section>


<section class="lx-section lx-alt" id="proposition">
<h2 class="lx-h2">Legal propositions are not mathematical propositions</h2>
<p class="lx-sub">A legal proposition (법명제) such as “this collection was lawful” is not settled by proof alone. It rests on interpretation and facts, changes with amendments and case law, and is finally decided by a court. What Lean handles is not the legal proposition itself but a mathematical proposition modelled on it.</p>
<div class="lx-grid2">
<div class="lx-feat"><h3>Conflict without collapse</h3><p>In mathematics a contradiction brings the system down. In law a conflict is a problem to resolve. Norms are therefore not axioms but values (<code>Norm</code>) holding a subject, a condition and an act, so provisions that conflict can be handled together.</p></div>
<div class="lx-feat"><h3>Conclusions with their premises</h3><p>What Lean proves is “if this edition, this interpretation and these facts are accepted, this conclusion follows”. With the premises written down, someone who disagrees with a conclusion can point to the premise they reject.</p></div>
</div>
<p class="lx-more"><a href="docs/legal-proposition/">Read the theory →</a></p>
</section>

<section class="lx-section">
<h2 class="lx-h2">Pipeline</h2>
<p class="lx-sub">Scripts handle IDs, structure and references. The language model only sees what the rules leave over, so an error can be traced back to the stage that caused it.</p>
<div class="lx-steps">
<div class="lx-step"><i>1</i><h3>Enumerate</h3><p>Each 조, 항, 호 and 목 gets a stable ASCII ID such as <code>L011357.A15.P1</code>. The same ID is the Lean name, the file name and the database key.</p></div>
<div class="lx-step"><i>2</i><h3>Link</h3><p>787k reference edges (378k across laws), 88k delegation edges and 93k defined terms, resolved into one graph of laws, articles and terms.</p></div>
<div class="lx-step"><i>3</i><h3>Check</h3><p>Broken references, missing delegated legislation, duties without sanctions and conflicting definitions. No LLM involved.</p></div>
<div class="lx-step"><i>4</i><h3>Formalize</h3><p>Sentences are split into individual norms, a local model fills in what rules cannot, and Lean 4 checks the result for conflicts.</p></div>
</div>
</section>

<section class="lx-section lx-alt">
<h2 class="lx-h2">Counts across the corpus</h2>
<p class="lx-sub">Rule-based results on the corpus as of 2026-12-09, each checked against the statute text on a sample. These are the checked estimates with their 95% intervals, not the longer lists the rules first produced, and they are candidates for review, not confirmed errors. <a href="docs/audit/">How the figures are checked →</a></p>
<div class="lx-findings">
<a href="analysis/#consistency"><b>1,040</b><span>references to deleted or non-existent articles in the text in force (95%: 790 to 1,290)</span></a>
<a href="analysis/#consistency"><b>2,700</b><span>delegations with no subordinate law citing them (95%: 2,260 to 3,130)</span></a>
<a href="analysis/#consistency"><b>21,500</b><span>penalty → violated-duty links, checked (± 4,300)</span></a>
<a href="analysis/#terms"><b>595</b><span>terms defined differently across laws (95%: 436 to 736)</span></a>
</div>
<p class="lx-more"><a href="analysis/">See the full analysis →</a></p>
</section>

<section class="lx-section">
<h2 class="lx-h2">Design principles</h2>
<div class="lx-grid2">
<div class="lx-feat"><h3>Rules first</h3><p>IDs, structure, references and the scope of defined terms come from reproducible scripts. A language model handles only the remainder. Any provider works, and running an open model locally keeps the cost down.</p></div>
<div class="lx-feat"><h3>Two layers</h3><p>About 2,280 laws cite each other in one large cycle, so there is no import order by law. Defined terms and norms go into separate Lean layers. At article and clause level the cycles are small.</p></div>
<div class="lx-feat"><h3>Open texture stays open</h3><p>Terms like “justifiable grounds” or “without delay” are not given a meaning the law does not give them. They stay <code>opaque</code>, and court decisions narrow them as interpretations with a cited source.</p></div>
<div class="lx-feat"><h3>Measured against a gold set</h3><p>81 articles and 429 norms. Every model and prompt change is scored against them, axis by axis. The labels were drafted by a model and have not yet been reviewed by a person, so scores measure agreement with a strong draft.</p></div>
</div>
</section>

<section class="lx-section lx-alt">
<h2 class="lx-h2">Corpora</h2>
<div class="lx-chips">
<span>Statutes 법령</span><span>Enforcement decrees & rules 시행령·시행규칙</span><span>Administrative rules 행정규칙</span><span>Local ordinances 자치법규</span><span>Court decisions 판례</span><span>Constitutional Court 헌법재판소</span><span>Former editions 연혁</span>
</div>
<!-- dataset not uploaded yet: <p class="lx-note">Dataset: Minjae Kwon, <a href="https://doi.org/10.5281/zenodo.25047670">Lawlean Dataset, Zenodo, doi:10.5281/zenodo.25047670</a> (citation in <a href="https://github.com/Isaac-Kwon/lawlean/blob/main/CITATION.cff">CITATION.cff</a>).</p> -->
<p class="lx-note">Source texts: the <a href="https://github.com/legalize-kr">legalize-kr</a> Markdown corpora. Korean statutes and court decisions are public works and free to reuse.</p>
</section>

