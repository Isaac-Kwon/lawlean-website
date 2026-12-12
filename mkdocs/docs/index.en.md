---
template: home.html
title: Lawlean
description: "Parsing, cross-referencing and checking 5,786 Korean statutes, and translating them into Lean 4."
og_title: "Lawlean: Korean statutes as checkable logic"
hide: [navigation, toc, footer]
---

<section class="lx-hero">
<div class="lx-hero-in">
<div class="lx-hero-text">
<p class="lx-eyebrow">Korean law × Lean 4</p>
<h1 class="lx-title">Korean statutes<br><span class="lx-grad">as checkable logic</span></h1>
<p class="lx-lede">Lawlean parses the Korean statute corpus (5,786 statutes, 208,178 articles) together with administrative rules, local ordinances and court decisions. It links cross-references, runs rule-based consistency checks, and aims to translate provisions into Lean 4.</p>
<div class="lx-cta">
<a class="lx-btn lx-btn-primary" href="analysis/">Explore the analysis →</a>
<a class="lx-btn" href="docs/">Read the docs</a>
<a class="lx-btn lx-btn-ghost" href="https://github.com/Isaac-Kwon/lawlean">GitHub</a>
</div>
<!-- dataset not uploaded yet: <p class="lx-doi"><a href="https://doi.org/10.5281/zenodo.25047670"><span>DOI</span>10.5281/zenodo.25047670</a> Dataset on Zenodo</p> -->
</div>
<div class="lx-hero-card" aria-label="Example: Personal Information Protection Act, Article 15(1)">
<div class="lx-card-head"><span class="lx-dot"></span><span class="lx-dot"></span><span class="lx-dot"></span><span class="lx-card-name">L011357.A15.P1 · collect</span></div>
<div class="lx-card-law" lang="ko">개인정보처리자는 다음 각 호의 어느 하나에 해당하는 경우에는 개인정보를 수집할 수 있으며 그 수집 목적의 범위에서 이용할 수 있다.<small lang="en">Personal Information Protection Act, Art. 15(1). The code below is the first of the sentence’s two permissions: collection.</small></div>
<pre class="lx-card-code"><code><span class="k">def</span> A15.P1.collect : NormB (Entity × Entity) :=
  { src := <span class="s">"L011357.A15.P1"</span>
    kind := .permission
    subject := <span class="k">fun</span> w (x, i) =&gt; «개인정보처리자» w x
    cond := <span class="k">fun</span> w (x, i) =&gt;
      «개인정보» w i ∧ A15.P1.ground w x i
    act := <span class="k">fun</span> w (x, i) =&gt;
      ∃ c, «수집» w c ∧ «행위자» w c x ∧ «대상» w c i }</code></pre>
<p class="lx-card-more"><a href="#a15">All three paragraphs ↓</a></p>
</div>
</div>
</section>

<section class="lx-strip">
<div><b>5,786</b><span>statutes</span></div>
<div><b>208,178</b><span>articles</span></div>
<div><b>781k</b><span>cross-references</span></div>
<div><b>97.7%</b><span>resolved by rules alone</span></div>
<div><b>2,290</b><span>laws in one citation cycle</span></div>
</section>

<section class="lx-section lx-a15" id="a15">
<h2 class="lx-h2">One article, all the way through: PIPA Article 15</h2>
<p class="lx-sub">We read the three paragraphs sentence by sentence and wrote them in Lean. Each code block is a whole declaration copied from <code>PIPA_A15_Reading.lean</code>, a hand-written file that compiles in the Lawlean library. Words for which the law sets no standard stay open judgments; readings on which lawyers may disagree are written down as named assumptions.</p>
<div class="tabbed-set tabbed-alternate" data-tabs="1:3">
<input checked="checked" id="a15-p1" name="a15" type="radio"><input id="a15-p2" name="a15" type="radio"><input id="a15-p3" name="a15" type="radio">
<div class="tabbed-labels"><label for="a15-p1">(1) Collection and use</label><label for="a15-p2">(2) Duty to inform</label><label for="a15-p3">(3) Further use without consent</label></div>
<div class="tabbed-content">
<div class="tabbed-block">
<div class="lx-a15-row">
<div class="lx-a15-law" lang="ko"><p class="lx-tag" lang="en">Statute text (Korean)</p><p><b>①</b> 개인정보처리자는 다음 각 호의 어느 하나에 해당하는 경우에는 개인정보를 수집할 수 있으며 그 수집 목적의 범위에서 이용할 수 있다.</p><ol><li>정보주체의 동의를 받은 경우</li><li>법률에 특별한 규정이 있거나 법령상 의무를 준수하기 위하여 불가피한 경우</li><li>공공기관이 법령 등에서 정하는 소관 업무의 수행을 위하여 불가피한 경우</li><li>정보주체와 체결한 계약을 이행하거나 계약을 체결하는 과정에서 정보주체의 요청에 따른 조치를 이행하기 위하여 필요한 경우</li><li>명백히 정보주체 또는 제3자의 급박한 생명, 신체, 재산의 이익을 위하여 필요하다고 인정되는 경우</li><li>개인정보처리자의 정당한 이익을 달성하기 위하여 필요한 경우로서 명백하게 정보주체의 권리보다 우선하는 경우. 이 경우 개인정보처리자의 정당한 이익과 상당한 관련이 있고 합리적인 범위를 초과하지 아니하는 경우에 한한다.</li><li>공중위생 등 공공의 안전과 안녕을 위하여 긴급히 필요한 경우</li></ol></div>
<div class="lx-a15-plain"><p class="lx-tag">In plain words</p><p>One sentence, two permissions. If any one of the seven items applies, a personal information controller may collect personal information (<code>collect</code>) and may use what it collected within the purpose of that collection (<code>use</code>). “May” grants a permission, not a duty, so the kind is <code>.permission</code>.</p><p>Items 2 to 7 turn on words such as “unavoidable”, “necessary” and “clearly overrides”, for which the law sets no standard. In Lean they are open judgments (<code>evaluative2</code>) that record only the phrase and the provision. Item 6 has a second sentence that narrows it again: the processing must be substantially related to the legitimate interest and stay within a reasonable range.</p></div>
</div>
<p class="lx-tag">Lean</p>
<pre class="lx-a15-code"><code><span class="k">def</span> A15.P1.I1 : Ground := <span class="k">fun</span> w x i =&gt; «정보주체의동의» w x i
<span></span>
<span class="k">def</span> A15.P1.I2 : Ground := <span class="k">fun</span> w x i =&gt;
  «법률의특별한규정» w x i ∨
  evaluative2 <span class="s">"법령상 의무를 준수하기 위하여 불가피한"</span>
    <span class="s">"L011357.A15.P1.I2"</span> w x i
<span></span>
<span class="k">def</span> A15.P1.I3 : Ground := <span class="k">fun</span> w x i =&gt;
  «공공기관» w x ∧
  evaluative2 <span class="s">"법령 등에서 정하는 소관 업무의 수행을 위하여 불가피한"</span>
    <span class="s">"L011357.A15.P1.I3"</span> w x i
<span></span>
<span class="k">def</span> A15.P1.I4 : Ground := <span class="k">fun</span> w x i =&gt;
  evaluative2 <span class="s">"정보주체와 체결한 계약을 이행하기 위하여 필요한"</span>
    <span class="s">"L011357.A15.P1.I4"</span> w x i ∨
  evaluative2 <span class="s">"계약을 체결하는 과정에서 정보주체의 요청에 따른 조치를 이행하기 위하여 필요한"</span>
    <span class="s">"L011357.A15.P1.I4"</span> w x i
<span></span>
<span class="k">def</span> A15.P1.I5 : Ground :=
  evaluative2 <span class="s">"명백히 정보주체 또는 제3자의 급박한 생명, 신체, 재산의 이익을 위하여 필요하다고 인정되는"</span>
    <span class="s">"L011357.A15.P1.I5"</span>
<span></span>
<span class="k">def</span> A15.P1.I6.main : Ground := <span class="k">fun</span> w x i =&gt;
  evaluative2 <span class="s">"개인정보처리자의 정당한 이익을 달성하기 위하여 필요한"</span>
    <span class="s">"L011357.A15.P1.I6"</span> w x i ∧
  evaluative2 <span class="s">"명백하게 정보주체의 권리보다 우선하는"</span>
    <span class="s">"L011357.A15.P1.I6"</span> w x i
<span></span>
<span class="k">def</span> A15.P1.I6.proviso : Ground := <span class="k">fun</span> w x i =&gt;
  evaluative2 <span class="s">"개인정보처리자의 정당한 이익과 상당한 관련이 있고"</span>
    <span class="s">"L011357.A15.P1.I6"</span> w x i ∧
  ¬ evaluative2 <span class="s">"합리적인 범위를 초과하는"</span>
    <span class="s">"L011357.A15.P1.I6"</span> w x i
<span></span>
<span class="k">def</span> A15.P1.I6 : Ground := <span class="k">fun</span> w x i =&gt;
  A15.P1.I6.main w x i ∧ A15.P1.I6.proviso w x i
<span></span>
<span class="k">def</span> A15.P1.I7 : Ground :=
  evaluative2 <span class="s">"공중위생 등 공공의 안전과 안녕을 위하여 긴급히 필요한"</span>
    <span class="s">"L011357.A15.P1.I7"</span>
<span></span>
<span class="k">def</span> A15.P1.ground : Ground := <span class="k">fun</span> w x i =&gt;
  A15.P1.I1 w x i ∨ A15.P1.I2 w x i ∨ A15.P1.I3 w x i ∨ A15.P1.I4 w x i ∨
  A15.P1.I5 w x i ∨ A15.P1.I6 w x i ∨ A15.P1.I7 w x i
<span></span>
<span class="k">def</span> A15.P1.use : NormB (Entity × Entity × Entity) :=
  { src := <span class="s">"L011357.A15.P1"</span>
    kind := .permission
    subject := <span class="k">fun</span> w (x, i, c) =&gt; «개인정보처리자» w x
    cond := <span class="k">fun</span> w (x, i, c) =&gt;
      «개인정보» w i ∧ A15.P1.ground w x i ∧ «수집함» w x i c
    act := <span class="k">fun</span> w (x, i, c) =&gt;
      ∃ e, «이용» w e ∧ «행위자» w e x ∧ «대상» w e i ∧
        «수집목적범위» w e c }</code></pre>
<div class="lx-a15-check"><p class="lx-tag">Readings a lawyer should check</p><ul class="lx-points"><li>The condition (“in any of the following cases”) is read as governing both verbs, so the use permission applies only to information collected on one of the grounds.</li><li>Where information concerns several data subjects, item 1 is read as requiring the consent of each of them.</li><li>The second sentence of item 6 (“limited to cases where …”) is read as a further condition of the same item.</li><li>Not covered here: how consent is obtained (Art. 22), children under 14 (Art. 22-2), minimum collection (Art. 16).</li></ul></div>
</div>
<div class="tabbed-block">
<div class="lx-a15-row">
<div class="lx-a15-law" lang="ko"><p class="lx-tag" lang="en">Statute text (Korean)</p><p><b>②</b> 개인정보처리자는 제1항제1호에 따른 동의를 받을 때에는 다음 각 호의 사항을 정보주체에게 알려야 한다. 다음 각 호의 어느 하나의 사항을 변경하는 경우에도 이를 알리고 동의를 받아야 한다.</p><ol><li>개인정보의 수집ㆍ이용 목적</li><li>수집하려는 개인정보의 항목</li><li>개인정보의 보유 및 이용 기간</li><li>동의를 거부할 권리가 있다는 사실 및 동의 거부에 따른 불이익이 있는 경우에는 그 불이익의 내용</li></ol></div>
<div class="lx-a15-plain"><p class="lx-tag">In plain words</p><p>A duty that comes with the consent of item 1 of paragraph 1. When obtaining consent, the controller must tell the data subject the purpose of collection and use, the items to be collected, the retention and use period, and that the data subject may refuse. If refusing brings a disadvantage, the controller must also say what it is.</p><p>The second sentence covers later changes. If any of these matters changes, the controller must give notice of the change and obtain consent again. Both sentences say “must”, so the kind is <code>.obligation</code>.</p></div>
</div>
<p class="lx-tag">Lean</p>
<pre class="lx-a15-code"><code><span class="k">inductive</span> A15.P2.Matter <span class="k">where</span>
  | purpose   <span class="c"> -- 제1호 개인정보의 수집ㆍ이용 목적</span>
  | items     <span class="c"> -- 제2호 수집하려는 개인정보의 항목</span>
  | retention <span class="c"> -- 제3호 개인정보의 보유 및 이용 기간</span>
  | refusal   <span class="c"> -- 제4호 동의를 거부할 권리가 있다는 사실</span>
  | detriment <span class="c"> -- 제4호 동의 거부에 따른 불이익이 있는 경우 그 불이익의 내용</span>
  <span class="k">deriving</span> DecidableEq, Repr
<span></span>
<span class="k">def</span> A15.P2.required (w : World) (x i : Entity) : A15.P2.Matter → Prop
  | .detriment =&gt; «거부불이익» w x i
  | _ =&gt; True
<span></span>
<span class="k">def</span> A15.P2.inform : NormB (Entity × Entity × Entity × Entity) :=
  { src := <span class="s">"L011357.A15.P2"</span>
    kind := .obligation
    subject := <span class="k">fun</span> w (x, y, i, d) =&gt; «개인정보처리자» w x
    cond := <span class="k">fun</span> w (x, y, i, d) =&gt;
      «정보주체» w y i ∧ «동의함» w y x i d
    act := <span class="k">fun</span> w (x, y, i, d) =&gt;
      ∀ m, A15.P2.required w x i m → A15.P2.notified w x y i d m }
<span></span>
<span class="k">def</span> A15.P2.onChange : NormB (Entity × Entity × Entity × Entity × A15.P2.Matter) :=
  { src := <span class="s">"L011357.A15.P2"</span>
    kind := .obligation
    subject := <span class="k">fun</span> w (x, y, i, d, m) =&gt; «개인정보처리자» w x
    cond := <span class="k">fun</span> w (x, y, i, d, m) =&gt;
      «정보주체» w y i ∧ «동의함» w y x i d ∧ «변경» w x i d m
    act := <span class="k">fun</span> w (x, y, i, d, m) =&gt;
      ∃ d', «동의함» w y x i d' ∧ A15.P2.notified w x y i d' m }
<span></span>
<span class="k">def</span> A15.reading.informedConsent : Assumption :=
  { name := <span class="s">"L011357.A15.P2.notice-conditions-consent"</span>
    claim := ∀ w x y i d, «동의함» w y x i d → «동의유효» w d →
      ∀ m, A15.P2.required w x i m → A15.P2.notified w x y i d m
    basis := <span class="s">"제2항은 알릴 의무만 정하고, 알리지 않은 동의의 효과는 정하지 않는다. "</span> ++
      <span class="s">"그 동의를 제1호의 동의로 보지 않는 읽기와 의무 위반에 그친다는 읽기가 있을 수 있다."</span> }</code></pre>
<div class="lx-a15-check"><p class="lx-tag">Readings a lawyer should check</p><ul class="lx-points"><li>Item 4 is split in two: the right to refuse is always told; the content of a disadvantage only when there is one.</li><li>“이를” (“this”) in the second sentence is read as the changed matter. A reading that requires all matters to be told again is possible.</li><li>The text does not say whether consent obtained without this notice still counts under item 1 of paragraph 1. The reading that it does not is the assumption <code>informedConsent</code>; any theorem that relies on it takes it as an argument.</li></ul></div>
</div>
<div class="tabbed-block">
<div class="lx-a15-row">
<div class="lx-a15-law" lang="ko"><p class="lx-tag" lang="en">Statute text (Korean)</p><p><b>③</b> 개인정보처리자는 당초 수집 목적과 합리적으로 관련된 범위에서 정보주체에게 불이익이 발생하는지 여부, 암호화 등 안전성 확보에 필요한 조치를 하였는지 여부 등을 고려하여 대통령령으로 정하는 바에 따라 정보주체의 동의 없이 개인정보를 이용할 수 있다.</p><p class="lx-a15-decree" lang="en">Enforcement Decree, Article 14-2 (the delegated provision)</p><p><b>①</b> 개인정보처리자는 법 제15조제3항 또는 제17조제4항에 따라 정보주체의 동의 없이 개인정보를 이용 또는 제공(이하 &quot;개인정보의 추가적인 이용 또는 제공&quot;이라 한다)하려는 경우에는 다음 각 호의 사항을 고려해야 한다.</p><ol><li>당초 수집 목적과 관련성이 있는지 여부</li><li>개인정보를 수집한 정황 또는 처리 관행에 비추어 볼 때 개인정보의 추가적인 이용 또는 제공에 대한 예측 가능성이 있는지 여부</li><li>정보주체의 이익을 부당하게 침해하는지 여부</li><li>가명처리 또는 암호화 등 안전성 확보에 필요한 조치를 하였는지 여부</li></ol><p><b>②</b> 개인정보처리자는 개인정보의 추가적인 이용 또는 제공이 지속적으로 발생하는 경우에는 제1항 각 호의 고려사항에 대한 판단 기준을 법 제30조제1항에 따른 개인정보 처리방침에 공개하고, 법 제31조제1항에 따른 개인정보 보호책임자가 해당 기준에 따라 개인정보의 추가적인 이용 또는 제공을 하고 있는지 여부를 점검해야 한다.</p></div>
<div class="lx-a15-plain"><p class="lx-tag">In plain words</p><p>A further way to use personal information without consent. The use must stay within a range reasonably related to the original purpose of collection and must follow what the Presidential Decree provides. Consent does not appear among the conditions.</p><p>The delegated provision, Article 14-2(1) of the Enforcement Decree, lists four matters to consider: relation to the original purpose, foreseeability, whether the data subject’s interests are unduly harmed, and safeguards such as pseudonymisation or encryption. It says only that they “must be considered”, not how they decide the question. The Lean therefore states two things separately: all four were considered, and an open judgment on the outcome (<code>weighed</code>).</p></div>
</div>
<p class="lx-tag">Lean</p>
<pre class="lx-a15-code"><code><span class="k">inductive</span> A15.P3.Factor <span class="k">where</span>
  | related     <span class="c"> -- 제1호 당초 수집 목적과 관련성이 있는지 여부</span>
  | foreseeable <span class="c"> -- 제2호 추가적인 이용에 대한 예측 가능성이 있는지 여부</span>
  | undueHarm   <span class="c"> -- 제3호 정보주체의 이익을 부당하게 침해하는지 여부</span>
  | safeguards  <span class="c"> -- 제4호 가명처리 또는 암호화 등 안전성 확보에 필요한 조치를 하였는지 여부</span>
  <span class="k">deriving</span> DecidableEq, Repr
<span></span>
<span class="k">def</span> A15.P3.use : NormB (Entity × Entity × Entity) :=
  { src := <span class="s">"L011357.A15.P3"</span>
    kind := .permission
    subject := <span class="k">fun</span> w (x, i, c) =&gt; «개인정보처리자» w x
    cond := <span class="k">fun</span> w (x, i, c) =&gt;
      «개인정보» w i ∧ «수집함» w x i c
    act := <span class="k">fun</span> w (x, i, c) =&gt;
      ∃ e, «이용» w e ∧ «행위자» w e x ∧ «대상» w e i ∧
        evaluative2 <span class="s">"당초 수집 목적과 합리적으로 관련된 범위"</span>
          <span class="s">"L011357.A15.P3"</span> w e c ∧
        (∀ f, «고려함» w x e f) ∧
        A15.P3.weighed w x e }
<span></span>
<span class="k">def</span> A15.reading.cumulative : Assumption :=
  { name := <span class="s">"L011357.A15.P3.factors-cumulative"</span>
    claim := ∀ w x e, A15.P3.weighed w x e → ∀ f, «충족» w x e f
    basis := <span class="s">"시행령 제14조의2제1항은 '고려해야 한다'고만 한다. 네 사항을 각각의 요건으로 "</span> ++
      <span class="s">"보는지, 종합하여 판단할 요소로 보는지는 해석에 달려 있다."</span> }
<span></span>
<span class="k">theorem</span> A15.P3.needs_safeguards (hr : A15.reading.cumulative.claim)
    (w : World) (x i c : Entity) (hno : ∀ e, ¬ «충족» w x e .safeguards) :
    ¬ A15.P3.use.act w (x, i, c) :=
  <span class="k">fun</span> ⟨e, _, _, _, _, _, hw⟩ =&gt; hno e (hr w x e hw .safeguards)</code></pre>
<div class="lx-a15-check"><p class="lx-tag">Readings a lawyer should check</p><ul class="lx-points"><li>The reading that each of the four matters must come out in favour of the use is the assumption <code>cumulative</code>. Only with it can one prove that a use without safeguards is not permitted under paragraph 3; the same claim without the assumption is a validation file that must fail to compile.</li><li>Article 14-2(2) of the Decree (publishing the criteria and review by the privacy officer) is read as a separate duty, not as a condition of the permission.</li><li>Paragraph 3 does not say whether the original collection needed a ground under paragraph 1, and this file does not add that condition.</li><li>Article 18(1) forbids use beyond “the range under Article 15(1)” without naming paragraph 3. How the two fit is not modelled here.</li></ul></div>
</div>
</div>
</div>
<p class="lx-note">That the Lean compiles does not show that it says what the law says. The readings above are candidates for review.</p>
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
<div class="lx-feat"><h3>Same term, different scope</h3><p>In 공익법인법, “공익법인” covers scholarships, research grants, learning and charity. 「상속세 및 증여세법」 Article 16 defines “공익법인등” more broadly, including religious work. 1,174 terms are defined differently across laws.</p></div>
<div class="lx-feat"><h3>Limited and implicit references</h3><p>공익법인법 Article 1 says it supplements the Civil Act’s rules on corporations, which suggests that the Civil Act’s rules on corporations apply as a whole without any article being named. 개인정보 보호법 Article 28-11 applies two articles <i>mutatis mutandis</i> and swaps the terms they use.</p></div>
<div class="lx-feat"><h3>Can a law be read on its own?</h3><p>The rules find no outside dependency in 2 of the 20 articles of 공익법인법, and in 40 of the 129 articles of 개인정보 보호법. The remaining articles appear to require another Act, a decree, or a term defined elsewhere.</p><p class="lx-more"><a href="analysis/#cases">Both laws, article by article →</a></p></div>
</div>
</section>


<section class="lx-section">
<h2 class="lx-h2">Pipeline</h2>
<p class="lx-sub">Scripts handle IDs, structure and references. The language model only sees what the rules leave over, so an error can be traced back to the stage that caused it.</p>
<div class="lx-steps">
<div class="lx-step"><i>1</i><h3>Enumerate</h3><p>Each 조, 항, 호 and 목 gets a stable ASCII ID such as <code>L011357.A15.P1</code>. The same ID is the Lean name, the file name and the database key.</p></div>
<div class="lx-step"><i>2</i><h3>Link</h3><p>781k citations, 109k delegations and 93k defined terms, resolved into one graph of laws, articles and terms.</p></div>
<div class="lx-step"><i>3</i><h3>Check</h3><p>Broken references, missing delegated legislation, duties without sanctions and conflicting definitions. No LLM involved.</p></div>
<div class="lx-step"><i>4</i><h3>Formalize</h3><p>Sentences are split into individual norms, a local model fills in what rules cannot, and Lean 4 checks the result for conflicts.</p></div>
</div>
</section>

<section class="lx-section lx-alt">
<h2 class="lx-h2">Counts across the corpus</h2>
<p class="lx-sub">Rule-based results on the 2026-12-09 snapshot. These are candidates for review, not confirmed errors.</p>
<div class="lx-findings">
<a href="analysis/#consistency"><b>12,924</b><span>references to deleted or non-existent articles</span></a>
<a href="analysis/#consistency"><b>3,137</b><span>delegations with no subordinate law citing them</span></a>
<a href="analysis/#consistency"><b>27,780</b><span>penalty → violated-duty links mapped</span></a>
<a href="analysis/#terms"><b>1,174</b><span>terms defined differently across laws</span></a>
</div>
<p class="lx-more"><a href="analysis/">See the full analysis →</a></p>
</section>

<section class="lx-section">
<h2 class="lx-h2">Design principles</h2>
<div class="lx-grid2">
<div class="lx-feat"><h3>Rules first</h3><p>IDs, structure, references and the scope of defined terms come from reproducible scripts. A language model handles only the remainder. Any provider works, and running an open model locally keeps the cost down.</p></div>
<div class="lx-feat"><h3>Two layers</h3><p>2,290 laws cite each other in one large cycle, so there is no import order by law. Defined terms and norms go into separate Lean layers. At article and clause level the cycles are small.</p></div>
<div class="lx-feat"><h3>Open texture stays open</h3><p>Terms like “justifiable grounds” or “without delay” are not given a meaning the law does not give them. They stay <code>opaque</code>, and court decisions narrow them as interpretations with a cited source.</p></div>
<div class="lx-feat"><h3>Measured against a gold set</h3><p>81 articles and 455 hand-checked norms. Every model and prompt change is scored against them, axis by axis.</p></div>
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

