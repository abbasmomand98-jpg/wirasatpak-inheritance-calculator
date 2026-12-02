// WirasatPak — Inheritance Share Calculator (UX Concept).
// IMPORTANT: every person, property value, certificate number and
// date below is SAMPLE data invented for this UX concept demo,
// EXCEPT the Faraid rules, the NADRA fee bands (Rs 20,000 /
// Rs 10,000), the 14-day objection window, the ~15-working-day
// issue time, the 186 Succession Facilitation Units and the Rs 500
// fard-e-malkiat, which are stated as verified real facts. The
// calculator is a simplified guide to the common family shapes —
// it is NOT legal advice and does not replace a lawyer or scholar.

// PERSONA: Ayesha Khan, 34, Lahore — her father died 3 months ago;
// her brothers ask her to sign a "gift" of her share "for family
// peace". She has no idea her share is Rs 17,50,000.
// Illustrative proto-persona — a design hypothesis, not an
// interviewed participant.
var PERSONA = { name: "Ayesha Khan", age: 34, city: "Lahore",
  place: "Gulberg, Lahore",
  story: "her father died 3 months ago; her brothers ask her to sign a \"gift\" of her share \"for family peace\"",
  share: 1750000,
  after: "her brothers ask her to sign a \"gift\" of her share \"for family peace\". She has no idea her share is Rs 17,50,000." };

// CANONICAL ESTATE — father's house in Gulberg, Lahore, net value
// Rs 1,20,00,000 (after funeral costs and debts). Heirs: widow +
// 2 sons + 2 daughters. Widow 1/8 = Rs 15,00,000; residue
// Rs 1,05,00,000 split in 6 parts (2+2+1+1) of Rs 17,50,000 each
// — each son Rs 35,00,000, each daughter Rs 17,50,000.
// Check: 15,00,000 + 35,00,000 + 35,00,000 + 17,50,000 +
// 17,50,000 = 1,20,00,000.
var ESTATE = { value: 12000000,
  place: "Father's house, Gulberg, Lahore",
  heirs: { widows: 1, sons: 2, daughters: 2, mothers: 0, fathers: 0 },
  widowShare: 1500000, residue: 10500000, parts: 6, perPart: 1750000,
  sonShare: 3500000, daughterShare: 1750000,
  note: "Net value after funeral costs and debts." };

// SECOND EXAMPLE — Rs 60,00,000 estate, widow + 1 son + 1 daughter
// -> widow Rs 7,50,000; residue Rs 52,50,000 in 3 parts of
// Rs 17,50,000 -> son Rs 35,00,000, daughter Rs 17,50,000.
var SECOND_EXAMPLE = { value: 6000000,
  heirs: { widows: 1, sons: 1, daughters: 1, mothers: 0, fathers: 0 },
  widowShare: 750000, residue: 5250000, parts: 3, perPart: 1750000,
  sonShare: 3500000, daughterShare: 1750000 };

// FARAID RULES — verified real facts (Hanafi Faraid, the common
// family shapes this calculator covers).
var FARAID_RULES = [
  { rule: "A widow takes 1/8 when there are children", note: "1/4 when there are no children." },
  { rule: "Sons and daughters share the residue 2:1", note: "Each son takes twice a daughter — 2 parts against her 1." },
  { rule: "A single daughter alone takes 1/2", note: "Two or more daughters alone take 2/3." },
  { rule: "Mother takes 1/6; father takes 1/6", note: "When there are children. Funeral costs and debts come out first." },
  { rule: "A will can only cover up to one-third", note: "The fixed shares cannot be willed away." },
  { rule: "A married daughter keeps her share", note: "Dowry and wedding costs do not cancel it." }
];

// NADRA — verified real facts: a Succession Certificate covers
// movable assets (bank accounts, savings); a Letter of
// Administration covers immovable property (house, land). Fee
// Rs 20,000 when the assets are Rs 100,000 or more, Rs 10,000
// below. Public notice is published, 14 days for objections, then
// biometrics of ALL heirs; usually collectable about 15 working
// days after the notice. 186 Succession Facilitation Units across
// Pakistan.
var NADRA = {
  feeHigh: 20000, feeLow: 10000, feeThreshold: 100000,
  feeNote: "Rs 20,000 when the assets are Rs 100,000 or more; Rs 10,000 below.",
  objectionDays: 14, issueWorkingDays: 15, units: 186,
  types: [
    { name: "Succession Certificate",
      note: "Movable assets — bank accounts, savings." },
    { name: "Letter of Administration",
      note: "Immovable property — house, land." }
  ] };

// CERTIFICATES — the sample certificate the tracker can look up.
//   WRS-2026-4812 — Letter of Administration for the Gulberg
//   house; applied 18 Nov 2026 at NADRA Gulberg SFU; fee
//   Rs 20,000 paid; notice published 25 Nov 2026; objection
//   window closes 9 Dec 2026 (25 Nov + 14 days); biometrics 3 of
//   5 heirs done; expected issue ~15 working days after the notice.
// Any other number -> not found.
var CERTIFICATES = [
  { id: "WRS-2026-4812", kind: "Letter of Administration",
    property: "Father's house, Gulberg, Lahore",
    applied: "18 Nov 2026", sfu: "NADRA Gulberg SFU",
    fee: 20000, feePaid: true,
    noticePublished: "2026-11-25", objectionCloses: "2026-12-09",
    biometricsDone: 3, biometricsTotal: 5,
    note: "Letter of Administration for the Gulberg house — immovable property needs the Letter, not the Succession Certificate.",
    stages: [
      { name: "Applied", date: "18 Nov 2026", detail: "NADRA Gulberg SFU", state: "done" },
      { name: "Documents verified", date: "—", detail: "Family Registration Certificate checked", state: "done" },
      { name: "Notice published", date: "25 Nov 2026", detail: "14 days for objections", state: "done" },
      { name: "Objection window", date: "9 Dec 2026", detail: "Closes 9 Dec 2026", state: "current" },
      { name: "Biometrics", date: "—", detail: "3 of 5 heirs done", state: "current" },
      { name: "Issue", date: "—", detail: "~15 working days after the notice", state: "pending" }
    ] }
];

// MUTATION CHECKLIST — the 7 steps from the death certificate to
// the updated record, saved in localStorage. A fard-e-malkiat
// officially costs Rs 500.
var MUTATION_STEPS = [
  { id: "death-cert", text: "Death certificate", note: "from the Union Council" },
  { id: "cnic-cancel", text: "CNIC cancellation", note: "of the deceased, at NADRA" },
  { id: "frc", text: "Family Registration Certificate", note: "lists all 5 heirs" },
  { id: "loa", text: "NADRA Letter of Administration", note: "WRS-2026-4812 · fee Rs 20,000" },
  { id: "fard", text: "Fard-e-malkiat", note: "officially Rs 500" },
  { id: "intiqal", text: "Intiqal (mutation)", note: "at the Arazi Record Center" },
  { id: "record", text: "Updated record", note: "in all 5 heirs' names" }
];
var FARD_COST = 500;
var PATWARI_ASK = 50000;

// SPOTTER QUIZ — five statements. The user calls each one true or
// false. Four are pressure lines that are false; one is a real
// Faraid rule that is true.
var QUIZ = [
  { id: "wedding", text: "Your brother says your wedding cancelled your share.",
    answer: "false", why: "FALSE — dowry and wedding costs do not cancel a daughter's share. A married daughter keeps her share." },
  { id: "gift-deed", text: "A gift deed is just a formality — you can take it back any time.",
    answer: "false", why: "FALSE — a gift deed transfers your share permanently. Never sign one you do not mean." },
  { id: "patwari", text: "The patwari needs Rs 50,000 to move the mutation file.",
    answer: "false", why: "FALSE — mutation fees are nominal. A fard-e-malkiat officially costs Rs 500." },
  { id: "honour", text: "Sisters don't take property — it's family honour.",
    answer: "false", why: "FALSE — a daughter's share is fixed by law. No one can cancel it." },
  { id: "widow-eighth", text: "A widow with children takes 1/8 of the estate.",
    answer: "true", why: "TRUE — under Hanafi Faraid, a widow takes 1/8 when there are children." }
];

// RED FLAGS — the five pressure lines every heir should know.
var RED_FLAGS = [
  "\"Sign this gift deed — it's just a formality\" — a gift deed transfers your share permanently",
  "\"Sisters don't take property, it's family honour\" — a daughter's share is fixed by law and no one can cancel it",
  "\"The patwari needs Rs 50,000 to move the file\" — mutation fees are nominal, a fard costs Rs 500",
  "\"Your share was spent on your wedding\" — dowry and wedding costs do not cancel a daughter's share",
  "\"We already divided it, you got nothing\" — no heir can sell or give away another heir's share without their consent"
];

var TODAY = "2026-12-02";
var TODAY_LABEL = "2 Dec 2026";

if (typeof module !== "undefined") {
  module.exports = { PERSONA: PERSONA, ESTATE: ESTATE,
    SECOND_EXAMPLE: SECOND_EXAMPLE, FARAID_RULES: FARAID_RULES,
    NADRA: NADRA, CERTIFICATES: CERTIFICATES,
    MUTATION_STEPS: MUTATION_STEPS, FARD_COST: FARD_COST,
    PATWARI_ASK: PATWARI_ASK, QUIZ: QUIZ, RED_FLAGS: RED_FLAGS,
    TODAY: TODAY, TODAY_LABEL: TODAY_LABEL };
}
