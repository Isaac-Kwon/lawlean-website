import Lawlean.Sym

namespace Lawlean.Sym.L011357
open Lawlean Lawlean.Sym

opaque «생존자» : World → Entity → Prop
opaque «관한정보» : World → Entity → Entity → Prop
opaque «직접식별» : World → Entity → Entity → Prop
opaque «가명정보» : World → Entity → Prop
opaque «수집» : World → Entity → Prop
opaque «생성» : World → Entity → Prop
opaque «저장» : World → Entity → Prop
opaque «이용» : World → Entity → Prop
opaque «제공» : World → Entity → Prop
opaque «공개» : World → Entity → Prop
opaque «파기» : World → Entity → Prop
opaque «그밖의처리행위» : World → Entity → Prop
opaque «개인정보파일» : World → Entity → Prop
opaque «업무목적운용» : World → Entity → Entity → Prop
opaque «공공기관» : World → Entity → Prop
opaque «동의» : World → Entity → Prop
opaque «법령상불가피» : World → Entity → Entity → Prop
opaque «소관업무불가피» : World → Entity → Entity → Prop
opaque «계약이행필요» : World → Entity → Entity → Prop
opaque «수집목적범위» : World → Entity → Entity → Prop
def «개인정보» : World → Entity → Prop :=
  fun w i => ((∃ p : Entity, ((«생존자» w p) ∧ («관한정보» w i p) ∧ ((«직접식별» w i p) ∨ (Sym.evaluative2 "다른 정보와 쉽게 결합하여 알아볼 수 있는" "L011357.A2.I1.S2" w i p)))) ∨ («가명정보» w i))
def «처리행위» : World → Entity → Prop :=
  fun w e => ((«수집» w e) ∨ («생성» w e) ∨ («저장» w e) ∨ («이용» w e) ∨ («제공» w e) ∨ («공개» w e) ∨ («파기» w e) ∨ («그밖의처리행위» w e))
def «처리» : World → Entity → Entity → Prop :=
  fun w x i => (∃ e : Entity, ((«처리행위» w e) ∧ Sym.«행위자» w e x ∧ Sym.«대상» w e i))
def «정보주체» : World → Entity → Entity → Prop :=
  fun w y i => ((«관한정보» w i y) ∧ ((«직접식별» w i y) ∨ (Sym.evaluative2 "다른 정보와 쉽게 결합하여 알아볼 수 있는" "L011357.A2.I1.S2" w i y)))
def «개인정보처리자» : World → Entity → Prop :=
  fun w x => (∃ f : Entity, ((«개인정보파일» w f) ∧ («업무목적운용» w x f) ∧ (∃ i : Entity, ((«개인정보» w i) ∧ («처리» w x i)))))

def A15.P1.N1 : NormB (Entity × Entity) :=
  { src     := "L011357.A15.P1"
    kind    := .permission
    subject := fun w (x, _) => «개인정보처리자» w x
    cond    := fun w (x, i) =>
      (∃ y d : Entity, «정보주체» w y i ∧ «동의» w d ∧
          Sym.«행위자» w d y ∧ Sym.«상대방» w d x ∧ Sym.«대상» w d i)
      ∨ «법령상불가피» w x i
      ∨ («공공기관» w x ∧ «소관업무불가피» w x i)
      ∨ «계약이행필요» w x i
      ∨ Sym.evaluative2 "명백히 … 급박한 … 이익을 위하여 필요" "L011357.A15.P1.I5" w x i
      ∨ (Sym.evaluative2 "정당한 이익 … 명백하게 정보주체의 권리보다 우선" "L011357.A15.P1.I6" w x i
          ∧ Sym.evaluative2 "상당한 관련이 있고 합리적인 범위를 초과하지 아니함" "L011357.A15.P1.I6" w x i)
      ∨ Sym.evaluative2 "공공의 안전과 안녕을 위하여 긴급히 필요" "L011357.A15.P1.I7" w x i
    act     := fun w (x, i) =>
      «개인정보» w i ∧
      (∃ e : Entity, «수집» w e ∧ Sym.«행위자» w e x ∧ Sym.«대상» w e i) }

def A15.P1.N2 : NormB (Entity × Entity) :=
  { src     := "L011357.A15.P1"
    kind    := .permission
    subject := fun w (x, _) => «개인정보처리자» w x
    cond    := fun w (x, i) =>
      ∃ c : Entity, «수집» w c ∧ Sym.«행위자» w c x ∧ Sym.«대상» w c i
    act     := fun w (x, i) =>
      «개인정보» w i ∧
      (∃ e : Entity, «이용» w e ∧ Sym.«행위자» w e x ∧ Sym.«대상» w e i ∧
        «수집목적범위» w e i) }

theorem check.consent_suffices (w : World) (x i y d : Entity)
    (hy : «정보주체» w y i) (hd : «동의» w d)
    (h1 : Sym.«행위자» w d y) (h2 : Sym.«상대방» w d x) (h3 : Sym.«대상» w d i) :
    A15.P1.N1.cond w (x, i) :=
  Or.inl ⟨y, d, hy, hd, h1, h2, h3⟩

end Lawlean.Sym.L011357
