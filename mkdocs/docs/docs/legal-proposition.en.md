---
description: "Legal propositions are not mathematical propositions. How the two differ, and what it is that Lean checks."
---

# Legal propositions

**A legal proposition (법명제) is not a mathematical proposition.** "This collection was lawful" looks much like "2 is prime", but it is not true in the same way. The proof assistant Lean deals with mathematical propositions. What exists inside Lean is therefore not the legal proposition itself but a **mathematical model** of it.

This page explains how the two differ, and why it is still worth writing law in Lean.

## Legal propositions are not mathematical propositions {#not-mathematical}

| | Mathematical proposition | Legal proposition |
|---|---|---|
| **What makes it true** | definitions and axioms | statutes, court decisions, interpretation, and facts |
| **How it is settled** | by proof | by argument and persuasion, and finally by the decision of a competent authority |
| **Meaning of its words** | fixed by definition | some words are open, such as "justifiable grounds" (정당한 사유) |
| **Time** | once proved, it stays true | an amendment or a change in case law can alter it |
| **When premises are added** | earlier conclusions stand | a fact that triggers an exception can overturn the conclusion |
| **When two of them clash** | a contradiction, and the whole system collapses | a conflict, resolved by principles such as the priority of higher, special or later law |

The first two rows matter most. In mathematics a proof ends the discussion. In law, even a formally flawless inference fails to establish its conclusion if the interpretation it assumes is not accepted. Two lawyers can reach different conclusions from the same provision and the same facts without either having miscalculated.

So "proved in Lean" does not mean "legally right". Between a legal proposition and a proposition in Lean there is an act of **translation**, and Lean cannot check whether that translation is right.

## Provision, norm, legal proposition, formal proposition {#three}

| | What it is | What one can ask | In Lean |
|---|---|---|---|
| **Provision** (조문) | the text written in a statute | what does it say, in which edition? | a unit ID and the source text |
| **Norm** (규범) | the command, prohibition or permission obtained by reading provisions | is it in force, and to whom does it apply? | a value of type `Norm` |
| **Legal proposition** (법명제) | a sentence that says what the law is | is it right, and on what grounds? | does not appear directly |
| **Formal proposition** (형식 명제) | a mathematical proposition modelling the legal one | can it be proved from the given premises? | a `Prop` |

Take Article 15(1) of the Personal Information Protection Act:

- **Provision**: "개인정보처리자는 다음 각 호의 어느 하나에 해당하는 경우에는 개인정보를 수집할 수 있으며 …" (a controller may collect personal information in any of the following cases, and …)
- **Norm**: a controller is permitted to collect when one of the listed grounds holds.
- **Legal proposition**: "Collection by a controller who has the data subject's consent is permitted under Article 15(1)."
- **Formal proposition**: the `Prop` that `Norm.licenses` holds, given consent as a premise. It renders the legal proposition above under one stated reading.

Provisions and norms do not pair off one to one. The single sentence of Article 15(1) holds two permissions, to collect and to use. In the other direction, knowing one norm often takes a main clause, a proviso, a definition and a decree read together.

!!! note "The term"
    The Korean word 법명제 is used in more than one way. The German *Rechtssatz* already varies by author: for Larenz it is the sentence that contains a legal norm, for the later Kelsen the statement by which legal science describes that norm. 법명제 also translates Dworkin's "propositions of law". Here it means a statement about the law: **a statement of what the law is**. One can ask whether it is right, but unlike a mathematical proposition it is not settled by proof.

## Commands are neither true nor false {#jorgensen}

A legal proposition differs from a mathematical one; a norm is not a proposition at all. "Close the door" can be obeyed or disobeyed, but it cannot be true or false. Logical inference, however, leads from true premises to true conclusions. So an imperative should be unable to serve as a premise or a conclusion. Yet "Keep your promises; this is a promise; therefore keep it" looks like a sound inference. This difficulty, raised by Jørgensen,[^jorgensen] is known as Jørgensen's dilemma.

One widely used answer separates a norm from a **proposition about the norm**. Von Wright[^wright] distinguished norms from norm-propositions, which say that such and such a norm exists. Kelsen[^kelsen] likewise held that a legal norm (*Rechtsnorm*), made by legal organs, is only valid or invalid, while the sentence by which legal science describes it (*Rechtssatz*) can be true or false. "Close the door" has no truth value. "There is a rule to close the door" does.

Lawlean expresses this distinction in types. A `Norm` is not a proposition but a **value**: a record of subject, condition, act and exceptions, with nothing in it to prove or refute. Formal propositions appear when we say something about that value.

```lean
n                      : Norm   -- a norm: neither true nor false
n.applies w x          : Prop   -- it applies to x in situation w
n.violatedBy w x       : Prop   -- x breaches it in situation w
n.licenses w x         : Prop   -- it justifies the act of x in situation w
Conflict n m           : Prop   -- in some situation the two norms conflict
```

This also makes it possible to work with law that conflicts. If norms were written directly as axioms, a provision that forbids an act and one that allows it could together produce a contradiction. Everything can be proved from a contradiction, so later results would be worthless. With norms as values, "these two norms conflict" is just one more proposition to prove or refute. What would bring down a mathematical system can stay what it is in law: a problem to be resolved.

## Conditions and effects {#form}

The basic shape of a legal proposition is "if the conditions are met, the effect follows". In legal method, Larenz[^larenz] analysed the legal sentence as attaching a legal consequence to a set of facts. The formal proposition modelled on it is a conditional over every situation `w` and every person or thing `x`:

> For all `w` and `x`: if the conditions hold of `x` in `w`, so does the effect.

A single provision rarely has this whole shape. Many become a full legal proposition only when combined with others; Larenz called them **incomplete legal sentences** (*unvollständige Rechtssätze*). He listed explanatory, restrictive and referring ones, and treated statutory fictions as a form of reference. This is why the references between provisions are linked first.

The table below is Lawlean's own extension of this idea to the style of Korean statutes. Delegation and presumption are not items in Larenz's list.

| What the provision contributes | Example | Lean |
|---|---|---|
| fixes the meaning of a word | "…란 …을 말한다" (… means …) | a definition (`def`) |
| narrows the application | "다만, …에는 그러하지 아니하다" (provided that this does not apply …) | `Norm.exc`, `Norm.excRefs` |
| borrows another provision | "…에 관하여는 제○조를 준용한다" (Article … applies with the necessary changes) | `Mutatis` |
| leaves the content to a decree | "대통령령으로 정하는 …" (… prescribed by Presidential Decree) | `Delegated` |
| treats one thing as another | "…로 본다" (is deemed to be …) | `Deeming` |
| shifts the burden of proof | "…로 추정한다" (is presumed to be …) | `Presumption` |

## Turning the difference into premises {#relative}

If legal propositions are not mathematical ones, how can Lean handle them? By not erasing what mathematics lacks, and **stating it as premises** instead. A legal proposition is not true on its own. Whether "this collection was lawful" is true depends on at least three things.

> **edition + interpretation + facts ⊢ conclusion**

1. **Edition**: the law as of which date. After an amendment, the same sentence may change its truth value.
2. **Interpretation**: how the words of the provision are read.
3. **Facts**: what happened. Lean cannot check facts; it takes them as given.

The principle in Lawlean is to write all three as premises of the theorem instead of leaving them unsaid. In place of the legal proposition "this conclusion is right" we then have a mathematical one: "if this edition, this interpretation and these facts are accepted, this conclusion follows". The second is what Lean proves. The following example compiles. Take a norm `n` of the kind "no one shall … without justifiable grounds", and a court decision that accepted certain facts as justifiable grounds.

```lean
theorem no_breach_of_reason
    (n : Norm) (i : Interpretation)
    (hexc : n.exc = i.concept)            -- the exception is the concept the court interpreted
    (hkind : i.ruleType = .sufficient)    -- the decision says "these facts are enough"
    (hi : i.statement)                    -- we accept that interpretation
    {w : World} {x : Entity}
    (hf : i.facts w x) :                  -- and the facts are present
    ¬ n.violatedBy w x := by              -- then there is no breach
  have hc : n.exc w x := by
    simp only [Interpretation.statement, hkind] at hi
    exact hexc ▸ hi w x hf
  unfold Norm.violatedBy
  split
  · exact fun h => h.1.2.2.2 hc
  · exact fun h => h.1.2.2.2 hc
  · exact id
```

The premise `hi` is the acceptance of the interpretation. Delete that line and the proof fails. A reader can see at once which interpretation the conclusion rests on.

### Where interpretation goes

The statute gives the skeleton, and interpretation fills the open places. Words for which the law sets no standard, such as "justifiable grounds" (정당한 사유), are not given an invented meaning; they stay `opaque`. This is what Hart[^hart] called open texture.

When such a place is filled, the reading of the Supreme Court of Korea is the default, and the literal reading is kept beside it as an alternative. Either one enters as a premise with its source, so one can compare how the conclusion changes with the reading. → [Open texture & case law](lean/open-texture.md)

### What "not proved" means

When a formal proposition has not been proved, the legal proposition it models is not thereby wrong. Sometimes the given premises prove neither the proposition nor its negation. That is a place where more interpretation or more facts are needed, and often one where a court or an agency has to decide.

The contrary reading does not come for free either. "With consent, one may collect" does not yield "without consent, one may not collect" unless a further premise is added. Article 15(1) does in fact list grounds other than consent. A theorem that needs the contrary reading states `ContraReading` as an explicit premise.

## What a proof guarantees {#limits}

Lean checks one thing, a mathematical proposition: **that the conclusion follows from the premises**. It does not check that the legal proposition is right. In particular, it does not guarantee

- that the provision was turned into the right norm. A person has to compare the two;
- that the chosen interpretation is right. Dworkin[^dworkin] held that propositions of law are true or false in virtue of other, more familiar propositions, which he called the "grounds of law". Lawyers disagree about what those grounds are. Lawlean does not answer it. It only shows which answer was assumed;
- that the conclusion is just. Results that look like conflicts or gaps are **review candidates**, not errors.

There is still a clear gain. Someone who disagrees with a conclusion can point to the premise they disagree with. The argument moves from the conclusion to the premises.

## Read next

- [Interpretation example](../interpretation-example.md): Article 15 set against Lean, word by word.
- [Lean design](lean/index.md): the fields of `Norm` and the notions derived from it.
- [Law-specific problems](lean/legal.md): time, conflict resolution, 준용, deeming and presumption.

[^jorgensen]: Jørgen Jørgensen, "Imperatives and Logic", *Erkenntnis* 7 (1937/38), pp. 288–296; the difficulty is stated on p. 290.
[^wright]: Georg Henrik von Wright, *Norm and Action* (1963).
[^kelsen]: Hans Kelsen, *Reine Rechtslehre*, 2nd ed. (1960), pp. 76–77.
[^larenz]: Karl Larenz, *Methodenlehre der Rechtswissenschaft*, 6th ed. (1991), pp. 250 ff.; incomplete legal sentences pp. 257 ff.
[^hart]: H. L. A. Hart, *The Concept of Law* (1961), ch. VII, section 1, "The Open Texture of Law". The term itself comes from F. Waismann.
[^dworkin]: Ronald Dworkin, *Law's Empire* (1986), ch. 1.
