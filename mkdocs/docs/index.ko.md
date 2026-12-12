---
template: home.html
title: Lawlean
description: "법령 5,786건을 연결하고 검사하고 Lean 4로 옮기는 작업입니다."
og_title: "Lawlean: 대한민국 법령을 검증 가능한 논리로"
hide: [navigation, toc, footer]
---

<section class="lx-hero">
<div class="lx-hero-in">
<div class="lx-hero-text">
<p class="lx-eyebrow">한국 법령 × Lean 4</p>
<h1 class="lx-title">대한민국 법령을<br><span class="lx-grad">검증 가능한 논리로</span></h1>
<p class="lx-lede">Lawlean은 법령 5,786건(조문 208,178개)과 행정규칙·자치법규·판례를 읽어 조문 사이의 참조를 모두 연결하고, 규칙으로 정합성을 검사한 뒤, 조문을 Lean 4 코드로 옮기는 것을 목표로 합니다.</p>
<div class="lx-cta">
<a class="lx-btn lx-btn-primary" href="analysis/">분석 결과 보기 →</a>
<a class="lx-btn" href="docs/">문서 읽기</a>
<a class="lx-btn lx-btn-ghost" href="https://github.com/Isaac-Kwon/lawlean">GitHub</a>
</div>
<!-- dataset not uploaded yet: <p class="lx-doi"><a href="https://doi.org/10.5281/zenodo.25047670"><span>DOI</span>10.5281/zenodo.25047670</a> Zenodo 데이터셋</p> -->
</div>
<div class="lx-hero-card" aria-label="예시: 개인정보 보호법 제15조제1항">
<div class="lx-card-head"><span class="lx-dot"></span><span class="lx-dot"></span><span class="lx-dot"></span><span class="lx-card-name">L011357.A15.P1 · 수집</span></div>
<div class="lx-card-law" lang="ko">개인정보처리자는 다음 각 호의 어느 하나에 해당하는 경우에는 개인정보를 수집할 수 있으며 그 수집 목적의 범위에서 이용할 수 있다.<small lang="ko">개인정보 보호법 제15조제1항. 아래 코드는 이 문장의 두 허용 가운데 수집입니다.</small></div>
<pre class="lx-card-code"><code><span class="k">def</span> A15.P1.collect : NormB (Entity × Entity) :=
  { src := <span class="s">"L011357.A15.P1"</span>
    kind := .permission
    subject := <span class="k">fun</span> w (x, i) =&gt; «개인정보처리자» w x
    cond := <span class="k">fun</span> w (x, i) =&gt;
      «개인정보» w i ∧ A15.P1.ground w x i
    act := <span class="k">fun</span> w (x, i) =&gt;
      ∃ c, «수집» w c ∧ «행위자» w c x ∧ «대상» w c i }</code></pre>
<p class="lx-card-more"><a href="#a15">세 항 모두 보기 ↓</a></p>
</div>
</div>
</section>

<section class="lx-strip">
<div><b>5,786</b><span>법령</span></div>
<div><b>208,178</b><span>조문</span></div>
<div><b>78만</b><span>법령 간 참조</span></div>
<div><b>97.7%</b><span>규칙만으로 해소</span></div>
<div><b>2,290</b><span>하나의 순환에 묶인 법령</span></div>
</section>

<section class="lx-section lx-a15" id="a15">
<h2 class="lx-h2">조문 하나를 끝까지: 개인정보 보호법 제15조</h2>
<p class="lx-sub">세 항을 문장 단위로 읽고 Lean으로 옮겼습니다. 코드는 Lawlean 라이브러리에서 컴파일되는 손작성 파일 <code>PIPA_A15_Reading.lean</code>에서 선언 단위로 그대로 가져왔습니다. 법이 기준을 정하지 않은 말은 열린 판단으로 두고, 해석이 갈릴 수 있는 곳은 이름을 붙인 가정으로 따로 적었습니다.</p>
<div class="tabbed-set tabbed-alternate" data-tabs="1:3">
<input checked="checked" id="a15-p1" name="a15" type="radio"><input id="a15-p2" name="a15" type="radio"><input id="a15-p3" name="a15" type="radio">
<div class="tabbed-labels"><label for="a15-p1">제1항 · 수집과 이용</label><label for="a15-p2">제2항 · 알릴 의무</label><label for="a15-p3">제3항 · 동의 없는 추가 이용</label></div>
<div class="tabbed-content">
<div class="tabbed-block">
<div class="lx-a15-row">
<div class="lx-a15-law" lang="ko"><p class="lx-tag" lang="ko">조문</p><p><b>①</b> 개인정보처리자는 다음 각 호의 어느 하나에 해당하는 경우에는 개인정보를 수집할 수 있으며 그 수집 목적의 범위에서 이용할 수 있다.</p><ol><li>정보주체의 동의를 받은 경우</li><li>법률에 특별한 규정이 있거나 법령상 의무를 준수하기 위하여 불가피한 경우</li><li>공공기관이 법령 등에서 정하는 소관 업무의 수행을 위하여 불가피한 경우</li><li>정보주체와 체결한 계약을 이행하거나 계약을 체결하는 과정에서 정보주체의 요청에 따른 조치를 이행하기 위하여 필요한 경우</li><li>명백히 정보주체 또는 제3자의 급박한 생명, 신체, 재산의 이익을 위하여 필요하다고 인정되는 경우</li><li>개인정보처리자의 정당한 이익을 달성하기 위하여 필요한 경우로서 명백하게 정보주체의 권리보다 우선하는 경우. 이 경우 개인정보처리자의 정당한 이익과 상당한 관련이 있고 합리적인 범위를 초과하지 아니하는 경우에 한한다.</li><li>공중위생 등 공공의 안전과 안녕을 위하여 긴급히 필요한 경우</li></ol></div>
<div class="lx-a15-plain"><p class="lx-tag">쉬운 말로</p><p>한 문장에 허용이 두 개 들어 있습니다. 일곱 개 호 가운데 하나에 해당하면 개인정보처리자는 개인정보를 수집할 수 있고(<code>collect</code>), 그렇게 수집한 정보를 그 수집 목적의 범위에서 이용할 수 있습니다(<code>use</code>). ‘할 수 있다’는 의무가 아니라 허용이므로 <code>.permission</code>입니다.</p><p>제2호부터 제7호까지의 ‘불가피한’, ‘필요한’, ‘명백하게 우선하는’은 법이 기준을 정하지 않은 말입니다. Lean에서는 문구와 조문 번호만 기록한 열린 판단(<code>evaluative2</code>)으로 둡니다. 제6호는 둘째 문장이 범위를 다시 좁힙니다. 정당한 이익과 상당한 관련이 있고 합리적인 범위를 넘지 않아야 합니다.</p></div>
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
<div class="lx-a15-check"><p class="lx-tag">법률가가 확인할 읽기</p><ul class="lx-points"><li>‘…경우에는’이 수집과 이용 모두에 걸린다고 읽었습니다. 이용 허용은 근거가 있고 그 근거로 수집한 정보에만 적용됩니다.</li><li>정보 하나에 정보주체가 여럿이면 모두의 동의가 있어야 제1호에 해당한다고 읽었습니다.</li><li>제6호 둘째 문장(‘이 경우 … 에 한한다’)을 같은 호의 추가 조건으로 읽었습니다.</li><li>동의의 방법(제22조), 만 14세 미만 아동(제22조의2), 최소 수집(제16조)은 이 파일에서 다루지 않습니다.</li></ul></div>
</div>
<div class="tabbed-block">
<div class="lx-a15-row">
<div class="lx-a15-law" lang="ko"><p class="lx-tag" lang="ko">조문</p><p><b>②</b> 개인정보처리자는 제1항제1호에 따른 동의를 받을 때에는 다음 각 호의 사항을 정보주체에게 알려야 한다. 다음 각 호의 어느 하나의 사항을 변경하는 경우에도 이를 알리고 동의를 받아야 한다.</p><ol><li>개인정보의 수집ㆍ이용 목적</li><li>수집하려는 개인정보의 항목</li><li>개인정보의 보유 및 이용 기간</li><li>동의를 거부할 권리가 있다는 사실 및 동의 거부에 따른 불이익이 있는 경우에는 그 불이익의 내용</li></ol></div>
<div class="lx-a15-plain"><p class="lx-tag">쉬운 말로</p><p>제1항제1호의 동의를 받을 때 지켜야 하는 의무입니다. 개인정보처리자는 동의를 받으면서 수집·이용 목적, 수집할 항목, 보유·이용 기간, 동의를 거부할 권리가 있다는 사실을 정보주체에게 알려야 합니다. 거부하면 불이익이 있는 경우에는 그 내용도 알려야 합니다.</p><p>둘째 문장은 그 뒤에 생기는 일을 정합니다. 알린 사항 가운데 하나라도 바꾸면 바뀐 내용을 알리고 동의를 다시 받아야 합니다. 두 문장 모두 ‘하여야 한다’이므로 <code>.obligation</code>입니다.</p></div>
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
<div class="lx-a15-check"><p class="lx-tag">법률가가 확인할 읽기</p><ul class="lx-points"><li>제4호를 둘로 나누었습니다. 거부할 권리는 언제나, 불이익의 내용은 불이익이 있을 때만 알립니다.</li><li>둘째 문장의 ‘이를’은 바뀐 사항으로 읽었습니다. 모든 사항을 다시 알려야 한다는 읽기도 가능합니다.</li><li>알리지 않고 받은 동의가 제1호의 동의로 인정되는지는 조문에 없습니다. 인정되지 않는다는 읽기를 <code>informedConsent</code>라는 가정으로 두었고, 이 가정을 쓰는 정리는 가정을 인자로 받습니다.</li></ul></div>
</div>
<div class="tabbed-block">
<div class="lx-a15-row">
<div class="lx-a15-law" lang="ko"><p class="lx-tag" lang="ko">조문</p><p><b>③</b> 개인정보처리자는 당초 수집 목적과 합리적으로 관련된 범위에서 정보주체에게 불이익이 발생하는지 여부, 암호화 등 안전성 확보에 필요한 조치를 하였는지 여부 등을 고려하여 대통령령으로 정하는 바에 따라 정보주체의 동의 없이 개인정보를 이용할 수 있다.</p><p class="lx-a15-decree" lang="ko">시행령 제14조의2 (위임받은 조문)</p><p><b>①</b> 개인정보처리자는 법 제15조제3항 또는 제17조제4항에 따라 정보주체의 동의 없이 개인정보를 이용 또는 제공(이하 &quot;개인정보의 추가적인 이용 또는 제공&quot;이라 한다)하려는 경우에는 다음 각 호의 사항을 고려해야 한다.</p><ol><li>당초 수집 목적과 관련성이 있는지 여부</li><li>개인정보를 수집한 정황 또는 처리 관행에 비추어 볼 때 개인정보의 추가적인 이용 또는 제공에 대한 예측 가능성이 있는지 여부</li><li>정보주체의 이익을 부당하게 침해하는지 여부</li><li>가명처리 또는 암호화 등 안전성 확보에 필요한 조치를 하였는지 여부</li></ol><p><b>②</b> 개인정보처리자는 개인정보의 추가적인 이용 또는 제공이 지속적으로 발생하는 경우에는 제1항 각 호의 고려사항에 대한 판단 기준을 법 제30조제1항에 따른 개인정보 처리방침에 공개하고, 법 제31조제1항에 따른 개인정보 보호책임자가 해당 기준에 따라 개인정보의 추가적인 이용 또는 제공을 하고 있는지 여부를 점검해야 한다.</p></div>
<div class="lx-a15-plain"><p class="lx-tag">쉬운 말로</p><p>동의 없이 개인정보를 이용할 수 있는 길을 하나 더 엽니다. 이용은 당초 수집 목적과 합리적으로 관련된 범위 안이어야 하고, 대통령령이 정하는 바에 따라야 합니다. 동의는 조건에 나오지 않습니다.</p><p>위임을 받은 시행령 제14조의2제1항은 고려할 사항 네 가지를 듭니다. 당초 목적과의 관련성, 예측 가능성, 정보주체 이익의 부당한 침해 여부, 가명처리나 암호화 같은 안전조치입니다. 시행령은 ‘고려해야 한다’고만 하고 네 사항으로 결론을 내는 방법은 정하지 않습니다. 그래서 Lean에는 네 사항을 모두 고려했다는 조건과, 고려한 결과에 대한 열린 판단(<code>weighed</code>)을 따로 둡니다.</p></div>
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
<div class="lx-a15-check"><p class="lx-tag">법률가가 확인할 읽기</p><ul class="lx-points"><li>네 사항이 하나하나 모두 이용 쪽이어야 한다는 읽기는 <code>cumulative</code>라는 가정입니다. 이 가정이 있을 때만 ‘안전조치가 없으면 제3항으로 이용할 수 없다’가 증명됩니다. 가정 없이 같은 주장을 하면 컴파일에 실패하는 검증 파일도 함께 있습니다.</li><li>시행령 제14조의2제2항(판단 기준 공개와 보호책임자의 점검)은 제3항 허용의 조건이 아니라 별도 의무로 읽었습니다.</li><li>제3항은 당초 수집에 제1항의 근거가 있어야 하는지 말하지 않습니다. 이 파일도 그 조건을 더하지 않았습니다.</li><li>제18조제1항은 ‘제15조제1항에 따른 범위’를 넘는 이용을 금지하면서 제3항은 들지 않습니다. 두 조문의 관계는 여기서 다루지 않습니다.</li></ul></div>
</div>
</div>
</div>
<p class="lx-note">Lean이 컴파일된다고 해서 법의 뜻과 같다는 것이 증명되지는 않습니다. 위의 읽기는 검토를 위한 후보입니다.</p>
</section>

<section class="lx-section" id="finds">
<h2 class="lx-h2">찾아낼 수 있는 문제</h2>
<p class="lx-sub">아래는 법령 전체를 함께 놓고 분석하였을 때 드러난 문제의 예입니다. 모두 언어모델 없이 규칙 기반 스크립트로 찾은 것입니다.</p>
<div class="lx-case">
<div class="lx-case-text">
<p class="lx-tag">사례 · 사라진 법령</p>
<h3>「문화재보호법」은 이름이 바뀌고 둘로 나뉘었지만, 아직 법령 12건이 이 이름을 인용합니다</h3>
<p>법률 제19590호(2023. 8. 8. 공포)로 「문화재보호법」의 제명이 「문화유산의 보존 및 활용에 관한 법률」로 바뀌었고, 천연기념물과 명승은 새로 만든 「자연유산의 보존 및 활용에 관한 법률」로 옮겨 갔습니다. 그런데 지금 시행 중인 법률 3건과 시행규칙 9건의 본문에는 여전히 「문화재보호법」이 적혀 있습니다. 미술진흥법 제2조, 야생생물 보호 및 관리에 관한 법률 제2조도 그중 하나입니다.</p>
<p>이 인용이 곧바로 효력을 잃는 것은 아닌 것으로 보입니다. 두 새 법률의 부칙에 있는 ‘다른 법령과의 관계’ 조항(제10조, 제9조)이 종전 인용을 새 법의 해당 규정을 인용한 것으로 보도록 정하고 있기 때문입니다. 다만 인용의 뜻을 확정하려면 사람이든 프로그램이든 이 부칙 조항을 함께 확인할 필요가 있습니다.</p>
<p class="lx-more"><a href="analysis/#vanished">폐지·개명된 법령 더 보기 →</a></p>
</div>
<div class="lx-case-side">
<div class="lx-cite"><b>미술진흥법 제2조</b><span>「문화재보호법」의 적용을 받는 문화재</span></div>
<div class="lx-cite"><b>야생생물 보호 및 관리에 관한 법률 제2조</b><span>「문화재보호법」 제25조에 따라 천연기념물로 지정된 동물</span></div>
<div class="lx-cite"><b>농촌공간 재구조화 및 재생지원에 관한 법률 제31조</b><span>「문화재보호법」 제35조제1항제1호ㆍ제2호ㆍ제4호에 따른 허가</span></div>
<div class="lx-cite lx-cite-more">외 시행규칙 9건 (법인세법, 건설기술 진흥법, 민방위기본법 등)</div>
</div>
</div>
<div class="lx-grid2 lx-problems">
<div class="lx-feat"><h3>인용하지 않은 민법 의존</h3><p>개인정보 보호법은 「민법」을 한 번도 인용하지 않습니다. 그러나 제39조(손해배상책임)의 손해와 과실은 민법의 개념을 전제로 하는 것으로 보이며, 제7조의11과 제42조의 ‘친족’ 역시 민법 제777조의 범위로 읽는 것이 자연스럽습니다.</p></div>
<div class="lx-feat"><h3>같은 용어, 다른 범위</h3><p>공익법인법의 ‘공익법인’은 학자금·장학금·연구비 지원, 학술, 자선 사업을 하는 법인입니다. 「상속세 및 증여세법」 제16조의 ‘공익법인등’은 종교 사업까지 포함하여 그 범위가 더 넓습니다. 법령마다 정의가 다른 용어는 1,174개입니다.</p></div>
<div class="lx-feat"><h3>제한적·암묵적 인용</h3><p>공익법인법 제1조는 법인에 관한 「민법」의 규정을 보완한다고만 규정합니다. 조문 번호를 들지 않은 채 민법의 법인 규정 전반이 전제되는 것으로 해석됩니다. 개인정보 보호법 제28조의11은 두 조문을 준용하면서 그 안의 용어를 바꿔 읽게 합니다.</p></div>
<div class="lx-feat"><h3>법령 하나만 떼어 읽을 수 있을까</h3><p>규칙으로 찾은 외부 의존이 없는 조문은 공익법인법 20개 중 2개, 개인정보 보호법 129개 중 40개였습니다. 나머지 조문은 다른 법률이나 하위법령, 다른 곳에서 정의된 용어를 함께 참조해야 하는 것으로 나타났습니다.</p><p class="lx-more"><a href="analysis/#cases">두 법률을 조문별로 보기 →</a></p></div>
</div>
</section>


<section class="lx-section">
<h2 class="lx-h2">처리 단계</h2>
<p class="lx-sub">ID와 구조, 참조는 스크립트가 처리합니다. 언어모델은 규칙으로 풀리지 않는 부분만 맡기 때문에, 오류가 어느 단계에서 생겼는지 추적할 수 있습니다.</p>
<div class="lx-steps">
<div class="lx-step"><i>1</i><h3>열거</h3><p>조·항·호·목마다 <code>L011357.A15.P1</code> 같은 고정 ID를 붙입니다. 이 ID가 그대로 Lean 이름, 파일 이름, DB 키가 됩니다.</p></div>
<div class="lx-step"><i>2</i><h3>연결</h3><p>인용 78만 건, 위임 10.9만 건, 정의어 9.3만 개를 하나의 관계도로 묶습니다.</p></div>
<div class="lx-step"><i>3</i><h3>검사</h3><p>깨진 참조, 하위법령이 없는 위임, 제재 없는 의무, 서로 다른 정의를 LLM 없이 찾습니다.</p></div>
<div class="lx-step"><i>4</i><h3>형식화</h3><p>문장을 규범 단위로 나누고, 남은 부분은 로컬 모델이 채우며, Lean 4로 컴파일해 충돌을 찾습니다.</p></div>
</div>
</section>

<section class="lx-section lx-alt">
<h2 class="lx-h2">코퍼스 전체 수치</h2>
<p class="lx-sub">2026-12-09 기준 규칙 기반 분석 결과입니다. 확정된 오류가 아니라 검토가 필요한 후보입니다.</p>
<div class="lx-findings">
<a href="analysis/#consistency"><b>12,924</b><span>삭제되었거나 존재하지 않는 조문을 가리키는 참조</span></a>
<a href="analysis/#consistency"><b>3,137</b><span>인용하는 하위법령이 없는 위임 조문</span></a>
<a href="analysis/#consistency"><b>27,780</b><span>벌칙 → 위반 대상 의무 연결</span></a>
<a href="analysis/#terms"><b>1,174</b><span>법령마다 다르게 정의된 용어</span></a>
</div>
<p class="lx-more"><a href="analysis/">전체 분석 보기 →</a></p>
</section>

<section class="lx-section">
<h2 class="lx-h2">설계 원칙</h2>
<div class="lx-grid2">
<div class="lx-feat"><h3>규칙 우선</h3><p>ID, 구조, 참조, 정의어의 적용 범위는 재현 가능한 스크립트로 만듭니다. 언어모델은 나머지만 처리하며, 다른 모델 제공자나 직접 돌리는 로컬 모델을 써서 비용을 줄일 수 있습니다.</p></div>
<div class="lx-feat"><h3>두 층 구조</h3><p>법령 2,290개가 서로 인용하며 하나의 순환을 이루기 때문에 법령 단위로는 import 순서를 정할 수 없습니다. 그래서 정의어와 규범을 Lean의 서로 다른 층에 둡니다. 조문·호 단위로 보면 순환은 작습니다.</p></div>
<div class="lx-feat"><h3>불확정 개념은 그대로</h3><p>“정당한 사유”, “지체 없이”처럼 법이 뜻을 정하지 않은 말에 임의로 의미를 붙이지 않습니다. <code>opaque</code>로 두고, 판례에서 나온 해석은 출처와 함께 따로 기록합니다.</p></div>
<div class="lx-feat"><h3>정답지로 측정</h3><p>사람이 확인한 정답지(조문 81개, 규범 455개)로 모델과 프롬프트를 바꿀 때마다 항목별로 채점합니다.</p></div>
</div>
</section>

<section class="lx-section lx-alt">
<h2 class="lx-h2">대상 코퍼스</h2>
<div class="lx-chips">
<span>법령 Statutes</span><span>시행령·시행규칙 Decrees & rules</span><span>행정규칙 Administrative rules</span><span>자치법규 Local ordinances</span><span>판례 Court decisions</span><span>헌법재판소 Constitutional Court</span><span>연혁 Former editions</span>
</div>
<!-- dataset not uploaded yet: <p class="lx-note">데이터셋: Minjae Kwon, <a href="https://doi.org/10.5281/zenodo.25047670">Lawlean Dataset, Zenodo, doi:10.5281/zenodo.25047670</a> (인용 정보는 <a href="https://github.com/Isaac-Kwon/lawlean/blob/main/CITATION.cff">CITATION.cff</a>).</p> -->
<p class="lx-note">원문: <a href="https://github.com/legalize-kr">legalize-kr</a>의 Markdown 코퍼스. 법령과 판결문은 자유 이용이 가능한 공공저작물입니다.</p>
</section>

