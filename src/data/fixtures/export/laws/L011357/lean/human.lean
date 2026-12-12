import Lawlean.Sym

-- 개인정보 보호법 (법령ID 011357, MST 289415), legalize-kr 430ea6e8

namespace Lawlean.Sym.L011357
open Lawlean Lawlean.Sym

/-- L011357.A2.I1 [primitive] — p 는 살아 있는 개인 -/
opaque «생존자» : World → Entity → Prop
/-- L011357.A2.I1 [primitive] — 정보 i 가 개인 p 에 관한 것 -/
opaque «관한정보» : World → Entity → Entity → Prop
/-- L011357.A2.I1.S1 [primitive] — 성명·주민등록번호·영상 등으로 i 에서 p 를 알아볼 수 있음 -/
opaque «직접식별» : World → Entity → Entity → Prop
-- «결합식별» : 불확정 개념 "다른 정보와 쉽게 결합하여 알아볼 수 있는" @ L011357.A2.I1.S2 — 다른 정보와 쉽게 결합하여 i 에서 p 를 알아볼 수 있음 (결합 용이성 = 불확정 개념)
/-- L011357.A2.I1.S3 [primitive] — TODO: 제1호의2 가명처리로 정의 -/
opaque «가명정보» : World → Entity → Prop
/-- L011357.A2.I2 [primitive] — e 는 수집 행위 -/
opaque «수집» : World → Entity → Prop
/-- L011357.A2.I2 [primitive] -/
opaque «생성» : World → Entity → Prop
/-- L011357.A2.I2 [primitive] -/
opaque «저장» : World → Entity → Prop
/-- L011357.A2.I2 [primitive] -/
opaque «이용» : World → Entity → Prop
/-- L011357.A2.I2 [primitive] -/
opaque «제공» : World → Entity → Prop
/-- L011357.A2.I2 [primitive] -/
opaque «공개» : World → Entity → Prop
/-- L011357.A2.I2 [primitive] -/
opaque «파기» : World → Entity → Prop
/-- L011357.A2.I2 [primitive] — 연계·연동·기록·보유·가공·편집·검색·출력·정정·복구 및 그 밖에 이와 유사한 행위 (예시 생략분 묶음) -/
opaque «그밖의처리행위» : World → Entity → Prop
/-- L011357.A2.I4 [primitive] -/
opaque «개인정보파일» : World → Entity → Prop
/-- L011357.A2.I5 [primitive] — x 가 업무를 목적으로 파일 f 를 운용 -/
opaque «업무목적운용» : World → Entity → Entity → Prop
/-- L011357.A2.I6 [위임(대통령령)] — 가목 열거는 TODO -/
opaque «공공기관» : World → Entity → Prop
/-- L011357.A15.P1.I1 [primitive] — e 는 동의 (행위자 = 정보주체, 상대방 = 처리자, 대상 = 정보) -/
opaque «동의» : World → Entity → Prop
/-- L011357.A15.P1.I2 [primitive] — 법률에 특별한 규정이 있거나 법령상 의무 준수에 불가피 -/
opaque «법령상불가피» : World → Entity → Entity → Prop
/-- L011357.A15.P1.I3 [primitive] -/
opaque «소관업무불가피» : World → Entity → Entity → Prop
/-- L011357.A15.P1.I4 [primitive] -/
opaque «계약이행필요» : World → Entity → Entity → Prop
-- «급박한이익» : 불확정 개념 "명백히 … 급박한 … 이익을 위하여 필요" @ L011357.A15.P1.I5
-- «정당한이익우선» : 불확정 개념 "정당한 이익 … 명백하게 정보주체의 권리보다 우선" @ L011357.A15.P1.I6
-- «공공안전긴급» : 불확정 개념 "공공의 안전과 안녕을 위하여 긴급히 필요" @ L011357.A15.P1.I7
/-- L011357.A15.P1 [primitive] — 이용 e 가 정보 i 의 수집 목적 범위 안 -/
opaque «수집목적범위» : World → Entity → Entity → Prop
/-- 정의 L011357.A2.I1 -/
def «개인정보» : World → Entity → Prop :=
  fun w i => ((∃ p : Entity, ((«생존자» w p) ∧ («관한정보» w i p) ∧ ((«직접식별» w i p) ∨ (Sym.evaluative2 "다른 정보와 쉽게 결합하여 알아볼 수 있는" "L011357.A2.I1.S2" w i p)))) ∨ («가명정보» w i))
/-- 정의 L011357.A2.I2 -/
def «처리행위» : World → Entity → Prop :=
  fun w e => ((«수집» w e) ∨ («생성» w e) ∨ («저장» w e) ∨ («이용» w e) ∨ («제공» w e) ∨ («공개» w e) ∨ («파기» w e) ∨ («그밖의처리행위» w e))
/-- 정의 L011357.A2.I2 — '다른 사람을 통하여' 처리(수탁)는 아직 없음 -/
def «처리» : World → Entity → Entity → Prop :=
  fun w x i => (∃ e : Entity, ((«처리행위» w e) ∧ Sym.«행위자» w e x ∧ Sym.«대상» w e i))
/-- 정의 L011357.A2.I3 -/
def «정보주체» : World → Entity → Entity → Prop :=
  fun w y i => ((«관한정보» w i y) ∧ ((«직접식별» w i y) ∨ (Sym.evaluative2 "다른 정보와 쉽게 결합하여 알아볼 수 있는" "L011357.A2.I1.S2" w i y)))
/-- 정의 L011357.A2.I5 -/
def «개인정보처리자» : World → Entity → Prop :=
  fun w x => (∃ f : Entity, ((«개인정보파일» w f) ∧ («업무목적운용» w x f) ∧ (∃ i : Entity, ((«개인정보» w i) ∧ («처리» w x i)))))

/-- 개인정보 보호법 제15조제1항 전단: 개인정보를 수집할 수 있다 -/
def A15.P1.N1 : NormB (Entity × Entity) :=
  { src     := "L011357.A15.P1"
    kind    := .permission  -- 수집할 수 있으며
    subject := fun w (x, _) => «개인정보처리자» w x  -- 개인정보처리자는
    cond    := fun w (x, i) =>  -- 다음 각 호의 어느 하나에 해당하는 경우에는
      (∃ y d : Entity, «정보주체» w y i ∧ «동의» w d ∧  -- 제1호 정보주체의 동의
          Sym.«행위자» w d y ∧ Sym.«상대방» w d x ∧ Sym.«대상» w d i)  -- 제1호
      ∨ «법령상불가피» w x i  -- 제2호 법률의 특별한 규정, 법령상 의무
      ∨ («공공기관» w x ∧ «소관업무불가피» w x i)  -- 제3호 공공기관의 소관 업무
      ∨ «계약이행필요» w x i  -- 제4호 계약의 이행과 체결
      ∨ Sym.evaluative2 "명백히 … 급박한 … 이익을 위하여 필요" "L011357.A15.P1.I5" w x i  -- 제5호
      ∨ (Sym.evaluative2 "정당한 이익 … 명백하게 정보주체의 권리보다 우선" "L011357.A15.P1.I6" w x i  -- 제6호
          ∧ Sym.evaluative2 "상당한 관련이 있고 합리적인 범위를 초과하지 아니함" "L011357.A15.P1.I6" w x i) -- 제6호 후단
      ∨ Sym.evaluative2 "공공의 안전과 안녕을 위하여 긴급히 필요" "L011357.A15.P1.I7" w x i  -- 제7호
    act     := fun w (x, i) =>
      «개인정보» w i ∧  -- 개인정보를
      (∃ e : Entity, «수집» w e ∧ Sym.«행위자» w e x ∧ Sym.«대상» w e i) }  -- 수집

/-- 개인정보 보호법 제15조제1항 후단: 그 수집 목적의 범위에서 이용할 수 있다 -/
def A15.P1.N2 : NormB (Entity × Entity) :=
  { src     := "L011357.A15.P1"
    kind    := .permission  -- 이용할 수 있다
    subject := fun w (x, _) => «개인정보처리자» w x
    cond    := fun w (x, i) =>  -- 수집한 개인정보 (단순화)
      ∃ c : Entity, «수집» w c ∧ Sym.«행위자» w c x ∧ Sym.«대상» w c i
    act     := fun w (x, i) =>
      «개인정보» w i ∧  -- 개인정보를 (원문에서 생략된 목적어)
      (∃ e : Entity, «이용» w e ∧ Sym.«행위자» w e x ∧ Sym.«대상» w e i ∧
        «수집목적범위» w e i) }  -- 그 수집 목적의 범위에서

/-- 동의를 받았으면 제1항의 조건이 성립한다 (제1호 → 어느 하나) -/
theorem check.consent_suffices (w : World) (x i y d : Entity)
    (hy : «정보주체» w y i) (hd : «동의» w d)
    (h1 : Sym.«행위자» w d y) (h2 : Sym.«상대방» w d x) (h3 : Sym.«대상» w d i) :
    A15.P1.N1.cond w (x, i) :=
  Or.inl ⟨y, d, hy, hd, h1, h2, h3⟩

end Lawlean.Sym.L011357
