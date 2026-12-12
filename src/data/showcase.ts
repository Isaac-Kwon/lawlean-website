// Parts of L011357.A15.P1 that link statute text and Lean.
// `text` must occur in the unit's text; `lean` entries are substrings of lines in the fixture's human.lean ("$" at the end: the line ends so).
// The build fails if either one is not found.
export interface Part {
  key: string;
  unit: string;
  text: string;
  lean: string[];
  en: string;
  ko: string;
}

const P1 = "L011357.A15.P1";
const item = (n: number) => `${P1}.I${n}`;

export const parts: Part[] = [
  { key: "subject", unit: P1, text: "개인정보처리자는", lean: ["subject := fun"],
    en: "Who the rule speaks to: a personal information controller, a term the Act defines in Article 2.",
    ko: "규범이 말을 거는 상대입니다. ‘개인정보처리자’는 제2조에서 정의한 용어입니다." },
  { key: "cond", unit: P1, text: "다음 각 호의 어느 하나에 해당하는 경우에는", lean: ["((«개인정보» w i) ∧ ($", "(∃ y d", "«법령상불가피» w x i", "«소관업무불가피»", "«계약이행필요»", "P1.I5", "P1.I6", "P1.I7"],
    en: "Any one of the seven items is enough. In Lean that is a chain of ∨ (or).",
    ko: "일곱 개 호 가운데 하나만 맞으면 됩니다. Lean에서는 ∨(또는)로 이어집니다." },
  { key: "object", unit: P1, text: "개인정보를", lean: ["«개인정보» w i", "«대상» w e i"],
    en: "What is collected and used. 개인정보 i says that i is personal information, and 대상 e i says the act e is done to it.",
    ko: "무엇을 수집하고 이용하는지입니다. ‘개인정보 i’는 i가 개인정보라는 뜻이고, ‘대상 e i’는 행위 e가 i에 대한 것이라는 뜻입니다." },
  { key: "collect", unit: P1, text: "수집할 수 있으며", lean: ["«수집» w e"],
    en: "“May collect”: a permission, not a duty.",
    ko: "‘할 수 있다’는 의무가 아니라 허용입니다." },
  { key: "scope", unit: P1, text: "그 수집 목적의 범위에서", lean: ["«수집목적범위»"],
    en: "A limit on use. The law does not define how wide a purpose is, so the symbol stays opaque.",
    ko: "이용의 한계입니다. 목적의 범위가 어디까지인지 법이 정하지 않아서 정의 없는 기호로 둡니다." },
  { key: "use", unit: P1, text: "이용할 수 있다", lean: ["«이용» w e"],
    en: "A second permission in the same sentence, so it becomes a second norm.",
    ko: "한 문장 안의 두 번째 허용이어서 두 번째 규범이 됩니다." },
  { key: "i1", unit: item(1), text: "정보주체의 동의를 받은 경우", lean: ["(∃ y d"],
    en: "Consent of the data subject: there is some person y and some consent d, from y, to the controller, about this information.",
    ko: "정보주체의 동의입니다. 그 정보의 정보주체 y가 개인정보처리자에게 한 동의 d가 있으면 됩니다." },
  { key: "i2", unit: item(2), text: "법률에 특별한 규정이 있거나 법령상 의무를 준수하기 위하여 불가피한 경우", lean: ["∨ («법령상불가피»"],
    en: "A special statutory provision, or a legal duty that cannot be met otherwise.",
    ko: "법률의 특별한 규정이나 법령상 의무 때문에 피할 수 없는 경우입니다." },
  { key: "i3", unit: item(3), text: "공공기관이 법령 등에서 정하는 소관 업무의 수행을 위하여 불가피한 경우", lean: ["«소관업무불가피»"],
    en: "Only for public institutions, and only for their own statutory work: two conditions joined with ∧ (and).",
    ko: "공공기관이면서 소관 업무에 불가피해야 합니다. 두 조건을 ∧(그리고)로 묶습니다." },
  { key: "i4", unit: item(4), text: "정보주체와 체결한 계약을 이행하거나 계약을 체결하는 과정에서 정보주체의 요청에 따른 조치를 이행하기 위하여 필요한 경우", lean: ["∨ («계약이행필요»"],
    en: "Needed to perform a contract, or to act on a request made while concluding one.",
    ko: "계약의 이행이나 체결 과정의 요청 처리에 필요한 경우입니다." },
  { key: "i5", unit: item(5), text: "명백히 정보주체 또는 제3자의 급박한 생명, 신체, 재산의 이익을 위하여 필요하다고 인정되는 경우", lean: ["P1.I5"],
    en: "An open-textured standard. Lean records the phrase and leaves its meaning to interpretation.",
    ko: "불확정 개념입니다. Lean에는 문구만 기록하고 뜻은 해석에 맡깁니다." },
  { key: "i6", unit: item(6), text: "개인정보처리자의 정당한 이익을 달성하기 위하여 필요한 경우로서 명백하게 정보주체의 권리보다 우선하는 경우.", lean: ["P1.I6"],
    en: "The controller’s legitimate interest, clearly outweighing the data subject’s rights.",
    ko: "개인정보처리자의 정당한 이익이 정보주체의 권리보다 명백히 앞서는 경우입니다." },
  { key: "i6b", unit: item(6), text: "이 경우 개인정보처리자의 정당한 이익과 상당한 관련이 있고 합리적인 범위를 초과하지 아니하는 경우에 한한다.", lean: [],
    en: "This second sentence narrows item 6. The generated Lean does not express it yet.",
    ko: "제6호의 범위를 좁히는 둘째 문장입니다. 생성한 Lean에는 아직 없습니다." },
  { key: "i7", unit: item(7), text: "공중위생 등 공공의 안전과 안녕을 위하여 긴급히 필요한 경우", lean: ["P1.I7"],
    en: "Urgent need for public safety or public health. Also open-textured.",
    ko: "공공의 안전과 안녕을 위한 긴급한 필요입니다. 역시 불확정 개념입니다." },
];
