---
template: home.html
title: Lawlean
description: "법령 5,793건을 연결하고 검사하고 Lean 4로 옮기는 작업입니다."
og_title: "Lawlean: 대한민국 법령을 검증 가능한 논리로"
hide: [navigation, toc, footer]
---

<section class="lx-hero">
<div class="lx-hero-in">
<div class="lx-hero-text">
<p class="lx-eyebrow">한국 법령 × Lean 4</p>
<h1 class="lx-title">대한민국 법령을<br><span class="lx-grad">검증 가능한 논리로</span></h1>
<p class="lx-lede">Lawlean은 법령·규칙 5,793건(조문 표제 208,312개)과 행정규칙·자치법규·판례를 읽어 조문 사이의 참조를 모두 연결하고, 규칙으로 정합성을 검사한 뒤, 조문을 Lean 4 코드로 옮기는 것을 목표로 합니다.</p>
<div class="lx-cta">
<a class="lx-btn lx-btn-primary" href="analysis/">분석 결과 보기 →</a>
<a class="lx-btn" href="docs/">문서 읽기</a>
<a class="lx-btn lx-btn-ghost" href="https://github.com/Isaac-Kwon/lawlean">GitHub</a>
</div>
<!-- dataset not uploaded yet: <p class="lx-doi"><a href="https://doi.org/10.5281/zenodo.25047670"><span>DOI</span>10.5281/zenodo.25047670</a> Zenodo 데이터셋</p> -->
</div>
<div class="lx-hero-card" aria-label="예시: 개인정보 보호법 제15조제1항">
<div class="lx-card-head"><span class="lx-dot"></span><span class="lx-dot"></span><span class="lx-dot"></span><span class="lx-card-name">L011357.A15.P1 · 수집</span></div>
<div class="lx-card-law" lang="ko">개인정보처리자는 다음 각 호의 어느 하나에 해당하는 경우에는 개인정보를 수집할 수 있으며 그 수집 목적의 범위에서 이용할 수 있다.<small lang="ko">개인정보 보호법 제15조제1항. 아래 코드는 이 문장의 두 허용 가운데 수집이며, 컴파일된 파일에서 그대로 옮겼습니다.</small></div>
<!-- ix:decl A15.P1.collect .lx-card-code -->
<p class="lx-card-more"><a href="interpretation-example/">해석예시 보기 →</a></p>
</div>
</div>
</section>

<section class="lx-strip">
<div><b>5,793</b><span>법령·규칙 (법률 1,766)</span></div>
<div><b>208,312</b><span>조문 표제 (삭제되지 않은 것 약 195,800)</span></div>
<div><b>377,608</b><span>법령 사이의 참조</span></div>
<div><b>99.4%</b><span>규칙만으로 법령까지 해소</span></div>
<div><b>2,282</b><span>하나의 순환에 묶인 법령 (추정, 95% 구간 2,226~2,295)</span></div>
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
<div class="lx-feat"><h3>같은 용어, 다른 범위</h3><p>공익법인법의 ‘공익법인’은 학자금·장학금·연구비 지원, 학술, 자선 사업을 하는 법인입니다. 「상속세 및 증여세법」 제16조의 ‘공익법인등’은 종교 사업까지 포함하여 그 범위가 더 넓습니다. 목록에 오른 1,175개 용어 중 약 595개가 법령마다 정의가 다릅니다(95% 구간 436~736).</p></div>
<div class="lx-feat"><h3>제한적·암묵적 인용</h3><p>공익법인법 제1조는 법인에 관한 「민법」의 규정을 보완한다고만 규정합니다. 조문 번호를 들지 않은 채 민법의 법인 규정 전반이 전제되는 것으로 해석됩니다. 개인정보 보호법 제28조의11은 두 조문을 준용하면서 그 안의 용어를 바꿔 읽게 합니다.</p></div>
<div class="lx-feat"><h3>법령 하나만 떼어 읽을 수 있을까</h3><p>규칙으로 찾은 외부 의존이 없는 조문은 공익법인법 20개 중 2개, 개인정보 보호법 129개 중 40개였습니다. 나머지 조문은 다른 법률이나 하위법령, 다른 곳에서 정의된 용어를 함께 참조해야 하는 것으로 나타났습니다.</p><p class="lx-more"><a href="analysis/#cases">두 법률을 조문별로 보기 →</a></p></div>
</div>
</section>


<section class="lx-section lx-alt" id="proposition">
<h2 class="lx-h2">법명제는 수학적 명제가 아니다</h2>
<p class="lx-sub">“이 수집은 적법하다”와 같은 법명제는 증명만으로 정해지지 않습니다. 해석과 사실에 기대고, 개정과 판례로 달라지며, 마지막에는 법원이 판단합니다. Lean이 다루는 것은 법명제 자체가 아니라 그것을 본뜬 수학적 명제입니다.</p>
<div class="lx-grid2">
<div class="lx-feat"><h3>충돌해도 무너지지 않게</h3><p>수학에서 모순은 체계를 무너뜨리지만, 법에서 충돌은 풀어야 할 문제입니다. 그래서 규범을 공리가 아니라 주체·조건·행위를 담은 값(<code>Norm</code>)으로 둡니다. 충돌하는 조문도 함께 다룰 수 있습니다.</p></div>
<div class="lx-feat"><h3>전제를 드러낸 결론</h3><p>Lean이 증명하는 것은 “이 판본, 이 해석, 이 사실을 받아들이면 이 결론이 나온다”입니다. 전제를 적어 두면, 결론에 동의하지 않는 사람이 어느 전제에 동의하지 않는지 짚을 수 있습니다.</p></div>
</div>
<p class="lx-more"><a href="docs/legal-proposition/">법명제 이론 읽기 →</a></p>
</section>

<section class="lx-section">
<h2 class="lx-h2">처리 단계</h2>
<p class="lx-sub">ID와 구조, 참조는 스크립트가 처리합니다. 언어모델은 규칙으로 풀리지 않는 부분만 맡기 때문에, 오류가 어느 단계에서 생겼는지 추적할 수 있습니다.</p>
<div class="lx-steps">
<div class="lx-step"><i>1</i><h3>열거</h3><p>조·항·호·목마다 <code>L011357.A15.P1</code> 같은 고정 ID를 붙입니다. 이 ID가 그대로 Lean 이름, 파일 이름, DB 키가 됩니다.</p></div>
<div class="lx-step"><i>2</i><h3>연결</h3><p>참조 간선 79만 건(법령 사이 38만 건), 위임 간선 8.8만 건, 정의어 9.3만 개를 하나의 관계도로 묶습니다.</p></div>
<div class="lx-step"><i>3</i><h3>검사</h3><p>깨진 참조, 하위법령이 없는 위임, 제재 없는 의무, 서로 다른 정의를 LLM 없이 찾습니다.</p></div>
<div class="lx-step"><i>4</i><h3>형식화</h3><p>문장을 규범 단위로 나누고, 남은 부분은 로컬 모델이 채우며, Lean 4로 컴파일해 충돌을 찾습니다.</p></div>
</div>
</section>

<section class="lx-section lx-alt">
<h2 class="lx-h2">코퍼스 전체 수치</h2>
<p class="lx-sub">2026-12-09 기준 법령을 규칙으로 분석하고, 결과를 법령 원문과 표본으로 다시 확인했습니다. 규칙이 처음 낸 긴 목록이 아니라 검증된 추정치와 95% 구간입니다. 확정된 오류가 아니라 검토 후보입니다. <a href="docs/audit/">수치 검증 방법 →</a></p>
<div class="lx-findings">
<a href="analysis/#consistency"><b>1,040</b><span>삭제되었거나 존재하지 않는 조문을 가리키는 참조 (시행 본문, 95% 구간 790~1,290)</span></a>
<a href="analysis/#consistency"><b>2,700</b><span>인용하는 하위법령이 없는 위임 조문 (95% 구간 2,260~3,130)</span></a>
<a href="analysis/#consistency"><b>21,500</b><span>벌칙 → 위반 대상 의무 연결 (검증, ± 4,300)</span></a>
<a href="analysis/#terms"><b>595</b><span>법령마다 다르게 정의된 용어 (95% 구간 436~736)</span></a>
</div>
<p class="lx-more"><a href="analysis/">전체 분석 보기 →</a></p>
</section>

<section class="lx-section">
<h2 class="lx-h2">설계 원칙</h2>
<div class="lx-grid2">
<div class="lx-feat"><h3>규칙 우선</h3><p>ID, 구조, 참조, 정의어의 적용 범위는 재현 가능한 스크립트로 만듭니다. 언어모델은 나머지만 처리하며, 다른 모델 제공자나 직접 돌리는 로컬 모델을 써서 비용을 줄일 수 있습니다.</p></div>
<div class="lx-feat"><h3>두 층 구조</h3><p>법령 약 2,280개가 서로 인용하며 하나의 순환을 이루기 때문에 법령 단위로는 import 순서를 정할 수 없습니다. 그래서 정의어와 규범을 Lean의 서로 다른 층에 둡니다. 조문·호 단위로 보면 순환은 작습니다.</p></div>
<div class="lx-feat"><h3>불확정 개념은 그대로</h3><p>“정당한 사유”, “지체 없이”처럼 법이 뜻을 정하지 않은 말에 임의로 의미를 붙이지 않습니다. <code>opaque</code>로 두고, 판례에서 나온 해석은 출처와 함께 따로 기록합니다.</p></div>
<div class="lx-feat"><h3>정답지로 측정</h3><p>정답지(조문 81개, 규범 429개)로 모델과 프롬프트를 바꿀 때마다 항목별로 채점합니다. 정답은 모델이 초안을 썼고 아직 사람이 검토하지 않았습니다. 그래서 점수는 잘 쓴 초안과 얼마나 일치하는지를 뜻합니다.</p></div>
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

