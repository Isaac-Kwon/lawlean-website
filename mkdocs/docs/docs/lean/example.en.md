---
description: "A hand-written Lean reading of Article 15(1)-(3) of the Personal Information Protection Act and Article 14-2 of its Enforcement Decree."
---

# Example — Personal Information Protection Act, Article 15

`lean/Lawlean/Examples/PIPA_A15_Reading.lean` is a hand-written reading of Article 15(1) to (3) and of Article 14-2 of the Enforcement Decree, to which paragraph 3 delegates. It compiles in the Lawlean library, and a test compares every statute text it quotes (`Source`) with the pinned corpus. It also shows the shape that generated Lean aims at: `Sym.NormB` norms built from small shared elements, so that the paragraphs are linked by the same symbols.

## Source text

> **제15조(개인정보의 수집ㆍ이용)** ① 개인정보처리자는 다음 각 호의 어느 하나에 해당하는 경우에는 개인정보를 수집할 수 있으며 그 수집 목적의 범위에서 이용할 수 있다.
>
> 1. 정보주체의 동의를 받은 경우
> 2. 법률에 특별한 규정이 있거나 법령상 의무를 준수하기 위하여 불가피한 경우
> 3. 공공기관이 법령 등에서 정하는 소관 업무의 수행을 위하여 불가피한 경우
> 4. 정보주체와 체결한 계약을 이행하거나 계약을 체결하는 과정에서 정보주체의 요청에 따른 조치를 이행하기 위하여 필요한 경우
> 5. 명백히 정보주체 또는 제3자의 급박한 생명, 신체, 재산의 이익을 위하여 필요하다고 인정되는 경우
> 6. 개인정보처리자의 정당한 이익을 달성하기 위하여 필요한 경우로서 명백하게 정보주체의 권리보다 우선하는 경우. 이 경우 개인정보처리자의 정당한 이익과 상당한 관련이 있고 합리적인 범위를 초과하지 아니하는 경우에 한한다.
> 7. 공중위생 등 공공의 안전과 안녕을 위하여 긴급히 필요한 경우
>
> ② 개인정보처리자는 제1항제1호에 따른 동의를 받을 때에는 다음 각 호의 사항을 정보주체에게 알려야 한다. 다음 각 호의 어느 하나의 사항을 변경하는 경우에도 이를 알리고 동의를 받아야 한다.
>
> 1. 개인정보의 수집ㆍ이용 목적
> 2. 수집하려는 개인정보의 항목
> 3. 개인정보의 보유 및 이용 기간
> 4. 동의를 거부할 권리가 있다는 사실 및 동의 거부에 따른 불이익이 있는 경우에는 그 불이익의 내용
>
> ③ 개인정보처리자는 당초 수집 목적과 합리적으로 관련된 범위에서 정보주체에게 불이익이 발생하는지 여부, 암호화 등 안전성 확보에 필요한 조치를 하였는지 여부 등을 고려하여 대통령령으로 정하는 바에 따라 정보주체의 동의 없이 개인정보를 이용할 수 있다.

> **시행령 제14조의2(개인정보의 추가적인 이용ㆍ제공의 기준 등)** ① 개인정보처리자는 법 제15조제3항 또는 제17조제4항에 따라 정보주체의 동의 없이 개인정보를 이용 또는 제공(이하 "개인정보의 추가적인 이용 또는 제공"이라 한다)하려는 경우에는 다음 각 호의 사항을 고려해야 한다.
>
> 1. 당초 수집 목적과 관련성이 있는지 여부
> 2. 개인정보를 수집한 정황 또는 처리 관행에 비추어 볼 때 개인정보의 추가적인 이용 또는 제공에 대한 예측 가능성이 있는지 여부
> 3. 정보주체의 이익을 부당하게 침해하는지 여부
> 4. 가명처리 또는 암호화 등 안전성 확보에 필요한 조치를 하였는지 여부
>
> ② 개인정보처리자는 개인정보의 추가적인 이용 또는 제공이 지속적으로 발생하는 경우에는 제1항 각 호의 고려사항에 대한 판단 기준을 법 제30조제1항에 따른 개인정보 처리방침에 공개하고, 법 제31조제1항에 따른 개인정보 보호책임자가 해당 기준에 따라 개인정보의 추가적인 이용 또는 제공을 하고 있는지 여부를 점검해야 한다.

*Gloss:* (1) A personal information controller may collect personal information in any of the seven listed cases, and may use it within the purpose of that collection. (2) When obtaining the consent of item 1, the controller must tell the data subject the four listed matters, and must tell again and obtain consent again when any of them changes. (3) Within a range reasonably related to the original purpose, and as the Presidential Decree provides, the controller may use personal information without consent. The Decree lists four matters to consider and, for continuing use, requires published criteria and review by the privacy officer.

## How to read it

Each word of the text is a small element declared once and reused: defined terms and acts from Article 2 (`«개인정보»`, `«정보주체»`, `«수집»`, `«이용»`, `«동의»` …), roles of an act (`«행위자»` actor, `«상대방»` counterpart, `«대상»` object, `«내용»` content), nouns and acts of this article (`«목적»`, `«이익»`, `«범위»`, `«요청»` …), and relations for the small words that join them (`«귀속»` whose, `«목적의»` purpose of an act, `«기준»` range set by, `«범위안»` inside a range). No predicate stands for a whole phrase. The [Article 15 page](../../interpretation-example.md) compares text and Lean word by word.

| Text | Lean |
|---|---|
| 개인정보처리자는 (a personal information controller) | `subject := fun w (x, i, c) => «개인정보처리자» w x` (Art. 2(5), from `Examples/SymPIPA.lean`) |
| 다음 각 호의 어느 하나에 해당하는 경우에는 (in any of the following cases) | `A15.P1.ground` = `A15.P1.I1 ∨ … ∨ A15.P1.I7`, one definition per item, each built from the shared elements |
| 개인정보를 수집할 수 있으며 (may collect personal information) | `A15.P1.collect`: `kind := .permission`, `act := «수집» w c ∧ «행위자» w c x ∧ «대상» w c i` |
| 그 수집 목적의 범위에서 이용할 수 있다 (may use it within the purpose of collection) | `A15.P1.use`: the collection `c` has a purpose `p` (`«목적의» w c p`), `p` sets a range `s` (`«기준» w s p`), and the use `e` lies in it (`«범위안» w e s`) |
| 정보주체의 동의를 받은 (consent of the data subject received) | `«동의받음» w x y d c`: an act of consent `d` by `y` («행위자») to `x` («상대방») about the collection `c` («대상») |
| item 6, second sentence (이 경우 … 에 한한다) | `A15.P1.I6.proviso`, about the same interest `b` as the first sentence; `A15.P1.I6` needs both |
| "필요한", "불가피한", "명백히", "합리적인" (necessary, unavoidable, clearly, reasonable) | open words such as `«필요» "L011357.A15.P1.I4"`: one symbol per word, its meaning kept per unit (`Sym.evaluative2`) |
| ② 알려야 한다 (must inform) | `A15.P2.inform` (`.obligation`): when the consent `«동의받음»` of ①1 is received, every matter `A15.P2.matter` is told (`«알렸음»`) |
| ② 변경하는 경우에도 이를 알리고 동의를 받아야 한다 | `A15.P2.onChange`: the change `v` is told and consent to it is received |
| ③ … 대통령령으로 정하는 바에 따라 … 동의 없이 … 이용할 수 있다 | `A15.P3.use`: the same purpose symbol as ①, a range reasonably related to it, every matter `A15.P3.Factor` considered and an open judgment on the outcome `A15.P3.weighed`; consent is not among the conditions; `A15.P3.delegated` records the delegation |
| Decree 14-2(2) | `Decree.A14_2.P2`, a separate obligation |

Readings that the text does not settle are written down where they are made (R1–R7 in the file header). Two contested ones are named assumptions (`Foundation.Assumption`), never axioms: `A15.reading.informedConsent` (consent obtained without the paragraph 2 notice does not count under item 1) and `A15.reading.cumulative` (each matter of the Decree must favour the use). Theorems that need them take them as hypotheses, for example `A15.P3.needs_safeguards`. The validation suite holds the same claims without the assumption as files that must fail to compile, and also the claim that the range of ① is by itself the range of ③.

!!! note "Not modelled here"
    - Time: grounds and acts are read in one situation `w`.
    - The Article 2 terms (personal information, data subject, controller, public institution) come from `Examples/SymPIPA.lean`; this file does not define them again.
    - How consent is obtained (Art. 22), children under 14 (Art. 22-2), minimum collection (Art. 16), and how paragraph 3 relates to Art. 18(1), which names paragraph 1 only.

`Examples/PIPA_A15.lean`, an earlier sketch of paragraph 1 that writes `act := «수집»` without an object, is kept in the lawlean repository only as the negative example of a test.

## Full source

```lean
--8<-- "lean/Lawlean/Examples/PIPA_A15_Reading.lean"
```
