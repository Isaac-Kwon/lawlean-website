/-- 동의를 받은 개인정보라면 제1항의 조건이 성립한다 (제1호 → 어느 하나) -/
theorem check.consent_suffices (w : World) (x i y d : Entity)
    (hi : «개인정보» w i) (hy : «정보주체» w y i) (hd : «동의» w d)
    (h1 : Sym.«행위자» w d y) (h2 : Sym.«상대방» w d x) (h3 : Sym.«대상» w d i) :
    A15.P1.N1.cond w (x, i) :=
  ⟨hi, Or.inl ⟨y, d, hy, hd, h1, h2, h3⟩⟩
