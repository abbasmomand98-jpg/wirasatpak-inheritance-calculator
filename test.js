// WirasatPak smoke tests — run with: node test.js
// Every canonical figure used in the mockups, slides and copy is asserted here.
var assert = require("assert");
var fs = require("fs");
var data = require("./data.js");
var L = require("./logic.js");

var n = 0;

function eq(a, b, msg) { assert.strictEqual(a, b, msg); n++; }
function ok(v, msg) { assert.ok(v, msg); n++; }
function near(a, b, tol, msg) {
  assert.ok(Math.abs(a - b) <= tol, msg + " (got " + a + ", want " + b + " ±" + tol + ")");
  n++;
}

// 1. Data shape: persona, canonical estate, second example, 6 Faraid
//    rules, 1 sample certificate, 7 mutation steps, 5 quiz statements,
//    5 red flags.
eq(data.PERSONA.name, "Ayesha Khan", "the persona is Ayesha Khan");
eq(data.PERSONA.age, 34, "Ayesha is 34");
eq(data.PERSONA.city, "Lahore", "Ayesha is from Lahore");
eq(data.PERSONA.share, 1750000, "Ayesha's share is Rs 17,50,000");
eq(data.ESTATE.value, 12000000, "the estate is Rs 1,20,00,000");
eq(data.ESTATE.widowShare, 1500000, "the widow's share is Rs 15,00,000");
eq(data.ESTATE.residue, 10500000, "the residue is Rs 1,05,00,000");
eq(data.ESTATE.parts, 6, "the residue splits in 6 parts");
eq(data.ESTATE.perPart, 1750000, "each part is Rs 17,50,000");
eq(data.ESTATE.sonShare, 3500000, "each son gets Rs 35,00,000");
eq(data.ESTATE.daughterShare, 1750000, "each daughter gets Rs 17,50,000");
eq(data.SECOND_EXAMPLE.value, 6000000, "the second example is Rs 60,00,000");
eq(data.SECOND_EXAMPLE.widowShare, 750000, "the second widow gets Rs 7,50,000");
eq(data.SECOND_EXAMPLE.sonShare, 3500000, "the second son gets Rs 35,00,000");
eq(data.SECOND_EXAMPLE.daughterShare, 1750000, "the second daughter gets Rs 17,50,000");
eq(data.FARAID_RULES.length, 6, "there are 6 Faraid rules");
eq(data.CERTIFICATES.length, 1, "there is 1 sample certificate");
eq(data.MUTATION_STEPS.length, 7, "there are 7 mutation steps");
eq(data.QUIZ.length, 5, "there are 5 quiz statements");
eq(data.RED_FLAGS.length, 5, "there are 5 red flags");
eq(data.FARD_COST, 500, "a fard-e-malkiat officially costs Rs 500");
eq(data.PATWARI_ASK, 50000, "the patwari asks for Rs 50,000");
eq(data.NADRA.feeHigh, 20000, "the NADRA fee is Rs 20,000 for assets of Rs 100,000 or more");
eq(data.NADRA.feeLow, 10000, "the NADRA fee is Rs 10,000 below Rs 100,000");
eq(data.NADRA.objectionDays, 14, "the objection window is 14 days");
eq(data.NADRA.issueWorkingDays, 15, "issue takes about 15 working days after the notice");
eq(data.NADRA.units, 186, "there are 186 Succession Facilitation Units");
eq(data.TODAY, "2026-12-02", "today is pinned to 2026-12-02");

// 2. The canonical split — widow + 2 sons + 2 daughters on Rs 1,20,00,000.
var canon = L.computeShares(12000000, { widows: 1, sons: 2, daughters: 2, mothers: 0, fathers: 0 });
eq(canon.rows.length, 5, "the canonical split has 5 rows");
eq(canon.rows[0].who, "Widow", "row 1 is the widow");
eq(canon.rows[0].fraction, "1/8", "the widow takes 1/8");
eq(canon.rows[0].amount, 1500000, "the widow gets Rs 15,00,000");
eq(canon.rows[1].who, "Son 1", "row 2 is son 1");
eq(canon.rows[1].fraction, "2 of 6 parts", "son 1 takes 2 of 6 parts");
eq(canon.rows[1].amount, 3500000, "son 1 gets Rs 35,00,000");
eq(canon.rows[2].who, "Son 2", "row 3 is son 2");
eq(canon.rows[2].amount, 3500000, "son 2 gets Rs 35,00,000");
eq(canon.rows[3].who, "Daughter 1", "row 4 is daughter 1");
eq(canon.rows[3].fraction, "1 of 6 parts", "daughter 1 takes 1 of 6 parts");
eq(canon.rows[3].amount, 1750000, "daughter 1 gets Rs 17,50,000");
eq(canon.rows[4].who, "Daughter 2", "row 5 is daughter 2");
eq(canon.rows[4].amount, 1750000, "daughter 2 gets Rs 17,50,000");
eq(canon.total, 12000000, "the canonical rows total Rs 1,20,00,000");
eq(canon.residue, 10500000, "the canonical residue is Rs 1,05,00,000");
eq(canon.parts, 6, "the canonical residue splits in 6 parts");
eq(canon.perPart, 1750000, "each canonical part is Rs 17,50,000");
eq(canon.rows.reduce(function (a, r) { return a + r.amount; }, 0), 12000000,
   "the canonical shares add up to the estate");
eq(canon.notes.length, 0, "the canonical split needs no note");

// 3. The second example — Rs 60,00,000, widow + 1 son + 1 daughter.
var second = L.computeShares(6000000, { widows: 1, sons: 1, daughters: 1, mothers: 0, fathers: 0 });
eq(second.rows.length, 3, "the second example has 3 rows");
eq(second.rows[0].amount, 750000, "the second widow gets Rs 7,50,000");
eq(second.rows[1].amount, 3500000, "the second son gets Rs 35,00,000");
eq(second.rows[2].amount, 1750000, "the second daughter gets Rs 17,50,000");
eq(second.residue, 5250000, "the second residue is Rs 52,50,000");
eq(second.parts, 3, "the second residue splits in 3 parts");
eq(second.perPart, 1750000, "each second part is Rs 17,50,000");
eq(second.rows.reduce(function (a, r) { return a + r.amount; }, 0), 6000000,
   "the second shares add up to the estate");

// 4. Rounding — Rs 10,00,000, widow + 1 son + 1 daughter.
//    Widow 1/8 = Rs 1,25,000; residue Rs 8,75,000 in 3 parts of
//    Rs 2,91,666.67: son Rs 5,83,333, daughter Rs 2,91,667.
var round = L.computeShares(1000000, { widows: 1, sons: 1, daughters: 1, mothers: 0, fathers: 0 });
eq(round.rows[0].amount, 125000, "the rounding widow gets Rs 1,25,000");
eq(round.rows[1].amount, 583333, "the rounding son gets Rs 5,83,333");
eq(round.rows[2].amount, 291667, "the rounding daughter gets Rs 2,91,667");
eq(round.rows.reduce(function (a, r) { return a + r.amount; }, 0), 1000000,
   "the rounding shares still add up to the estate exactly");

// 5. Mother and father take 1/6 each with children.
//    Rs 12,00,000, widow + mother + father + 1 son + 1 daughter:
//    widow 1,50,000, mother 2,00,000, father 2,00,000, residue
//    6,50,000 in 3 parts: son 4,33,333, daughter 2,16,667.
var parents = L.computeShares(1200000, { widows: 1, sons: 1, daughters: 1, mothers: 1, fathers: 1 });
eq(parents.rows[0].amount, 150000, "the widow gets Rs 1,50,000");
eq(parents.rows[1].amount, 200000, "the mother gets Rs 2,00,000");
eq(parents.rows[2].amount, 200000, "the father gets Rs 2,00,000");
eq(parents.rows[3].amount, 433333, "the son gets Rs 4,33,333");
eq(parents.rows[4].amount, 216667, "the daughter gets Rs 2,16,667");
eq(parents.rows.reduce(function (a, r) { return a + r.amount; }, 0), 1200000,
   "the parents shares add up to the estate");

// 6. Daughters alone — one daughter 1/2, two or more 2/3, remainder (radd).
var oneD = L.computeShares(1200000, { widows: 0, sons: 0, daughters: 1, mothers: 0, fathers: 0 });
eq(oneD.rows[0].fraction, "1/2", "a single daughter alone takes 1/2");
eq(oneD.rows[0].amount, 600000, "a single daughter alone gets Rs 6,00,000");
eq(oneD.rows[1].who, "Remainder (radd)", "the remainder returns to the daughter");
eq(oneD.rows[1].amount, 600000, "the radd remainder is Rs 6,00,000");
ok(oneD.notes.join(" ").indexOf("radd") !== -1, "the radd note is shown");
var twoD = L.computeShares(1200000, { widows: 0, sons: 0, daughters: 2, mothers: 0, fathers: 0 });
eq(twoD.rows[0].amount, 400000, "each of two daughters alone gets Rs 4,00,000");
eq(twoD.rows[1].amount, 400000, "the second daughter alone gets Rs 4,00,000");
eq(twoD.rows[2].amount, 400000, "the radd remainder is Rs 4,00,000");
eq(twoD.rows.reduce(function (a, r) { return a + r.amount; }, 0), 1200000,
   "the two-daughters shares add up to the estate");
// Daughters alone with a father: father takes 1/6 plus the residue.
var twoDF = L.computeShares(1200000, { widows: 0, sons: 0, daughters: 2, mothers: 0, fathers: 1 });
eq(twoDF.rows[0].fraction, "1/6 + residue", "the father takes 1/6 plus the residue");
eq(twoDF.rows[0].amount, 400000, "the father gets Rs 4,00,000 (1/6 Rs 2,00,000 + Rs 2,00,000 residue)");
eq(twoDF.rows[1].amount, 400000, "each daughter gets Rs 4,00,000");
eq(twoDF.rows.reduce(function (a, r) { return a + r.amount; }, 0), 1200000,
   "the daughters-with-father shares add up to the estate");

// 7. No children — widow 1/4, father takes the residue.
var noKids = L.computeShares(1200000, { widows: 1, sons: 0, daughters: 0, mothers: 0, fathers: 1 });
eq(noKids.rows[0].fraction, "1/4", "a widow without children takes 1/4");
eq(noKids.rows[0].amount, 300000, "the widow gets Rs 3,00,000");
eq(noKids.rows[1].fraction, "residue", "the father takes the residue");
eq(noKids.rows[1].amount, 900000, "the father gets Rs 9,00,000");
eq(noKids.rows.reduce(function (a, r) { return a + r.amount; }, 0), 1200000,
   "the no-children shares add up to the estate");

// 8. Invalid inputs give no shares.
eq(L.computeShares(0, { widows: 1, sons: 0, daughters: 0, mothers: 0, fathers: 0 }), null, "Rs 0 estate gives no shares");
eq(L.computeShares(-100, { widows: 1, sons: 0, daughters: 0, mothers: 0, fathers: 0 }), null, "a negative estate gives no shares");
eq(L.computeShares(12000000, { widows: 0, sons: 0, daughters: 0, mothers: 0, fathers: 0 }), null, "no heirs gives no shares");
eq(L.computeShares(1200000, { widows: -1, sons: 0, daughters: 0, mothers: 0, fathers: 0 }), null, "a negative heir count gives no shares");
eq(L.formatRs(1750000), "Rs 17,50,000", "Rs 17,50,000 formats with commas");
eq(L.formatRs(12000000), "Rs 1,20,00,000", "Rs 1,20,00,000 formats with commas");

// 9. NADRA fee bands.
eq(L.nadraFee(12000000), 20000, "Rs 1,20,00,000 of assets costs Rs 20,000");
eq(L.nadraFee(100000), 20000, "exactly Rs 100,000 of assets costs Rs 20,000");
eq(L.nadraFee(99999), 10000, "Rs 99,999 of assets costs Rs 10,000");
eq(L.nadraFee(50000), 10000, "Rs 50,000 of assets costs Rs 10,000");
eq(L.nadraFee(0), null, "Rs 0 of assets has no fee");

// 10. Dates — the objection window closes 14 days after the notice.
eq(L.addDays("2026-11-25", 14), "2026-12-09", "25 Nov + 14 days is 9 Dec 2026");
eq(L.formatDate("2026-12-09"), "9 Dec 2026", "2026-12-09 formats as 9 Dec 2026");
eq(L.formatDate("2026-11-25"), "25 Nov 2026", "2026-11-25 formats as 25 Nov 2026");
eq(L.formatDate(data.CERTIFICATES[0].objectionCloses), "9 Dec 2026", "the sample objection window closes 9 Dec 2026");

// 11. The sample certificate, word for word.
var c = L.findCertificate(data.CERTIFICATES, "WRS-2026-4812");
eq(c.kind, "Letter of Administration", "4812 is a Letter of Administration");
eq(c.property, "Father's house, Gulberg, Lahore", "4812 is for the Gulberg house");
eq(c.applied, "18 Nov 2026", "4812 was applied for on 18 Nov 2026");
eq(c.sfu, "NADRA Gulberg SFU", "4812 was applied at NADRA Gulberg SFU");
eq(c.fee, 20000, "4812 fee is Rs 20,000");
eq(c.noticePublished, "2026-11-25", "4812 notice was published 25 Nov 2026");
eq(c.objectionCloses, "2026-12-09", "4812 objection window closes 9 Dec 2026");
eq(c.biometricsDone, 3, "4812 has 3 of 5 biometrics done");
eq(c.biometricsTotal, 5, "4812 has 5 heirs for biometrics");
eq(c.stages.length, 6, "4812 has a 6-stage timeline");
eq(c.stages[0].name, "Applied", "stage 1 is Applied");
eq(c.stages[2].name, "Notice published", "stage 3 is Notice published");
eq(c.stages[3].name, "Objection window", "stage 4 is Objection window");
eq(c.stages[3].state, "current", "the objection window is current");
eq(c.stages[4].name, "Biometrics", "stage 5 is Biometrics");
eq(c.stages[5].name, "Issue", "stage 6 is Issue");
eq(c.stages[5].state, "pending", "Issue is pending");

// 12. Certificate number normalisation and lookup.
eq(L.normalizeCertId("wrs-2026-4812"), "WRS-2026-4812", "lowercase is normalised");
eq(L.normalizeCertId("  WRS-2026-4812  "), "WRS-2026-4812", "spaces are stripped");
eq(L.normalizeCertId("2026-4812"), "WRS-2026-4812", "a bare 2026-4812 gets the WRS- prefix");
eq(L.normalizeCertId("WRS 2026 4812"), "WRS-2026-4812", "spaces inside are stripped");
eq(L.findCertificate(data.CERTIFICATES, "wrs-2026-4812").id, "WRS-2026-4812", "lookup is case-insensitive");
eq(L.findCertificate(data.CERTIFICATES, "2026-4812").id, "WRS-2026-4812", "lookup accepts the bare number");
eq(L.findCertificate(data.CERTIFICATES, "WRS-2026-9999"), null, "an unknown certificate finds nothing");
eq(L.findCertificate(data.CERTIFICATES, ""), null, "an empty lookup finds nothing");

// 13. Certificate progress — counted from the stages list.
var p = L.certProgress(c);
eq(p.done, 3, "4812 has 3 of 6 stages done");
eq(p.total, 6, "4812 has 6 stages");
eq(p.pct, 50, "3 of 6 is 50%");
eq(p.text, "3 of 6 stages done", "the progress text is '3 of 6 stages done'");
ok(!p.allDone, "4812 is not all done");
eq(L.certProgress(null).done, 0, "no certificate has 0 stages done");
var b = L.biometricsProgress(c);
eq(b.done, 3, "4812 has 3 of 5 biometrics done");
eq(b.total, 5, "4812 has 5 heirs for biometrics");
eq(b.pct, 60, "3 of 5 is 60%");
eq(b.text, "3 of 5 biometrics done", "the biometrics text is '3 of 5 biometrics done'");
eq(L.nextStage(c).name, "Objection window", "4812 next stage is the objection window");
eq(L.nextStage(null), null, "no certificate gives no next stage");

// 14. Know-your-rights quiz scoring — 4 false pressure lines, 1 true rule.
var allRight = { "wedding": "false", "gift-deed": "false", "patwari": "false",
  "honour": "false", "widow-eighth": "true" };
var s1 = L.quizScore(data.QUIZ, allRight);
eq(s1.correct, 5, "all five answers right scores 5");
eq(s1.text, "5 of 5 right", "the score text is '5 of 5 right'");
ok(s1.allRight, "all right is true when all five are right");
var s2 = L.quizScore(data.QUIZ, { "wedding": "false", "widow-eighth": "false" });
eq(s2.correct, 1, "one right answer scores 1");
eq(s2.answered, 2, "two answers were given");
ok(!s2.allRight, "all right is false with answers missing");
var s3 = L.quizScore(data.QUIZ, {});
eq(s3.correct, 0, "no answers scores 0");
eq(s3.answered, 0, "no answers were given");
var falses = data.QUIZ.filter(function (q) { return q.answer === "false"; });
eq(falses.length, 4, "4 quiz statements are false pressure lines");
var trues = data.QUIZ.filter(function (q) { return q.answer === "true"; });
eq(trues.length, 1, "1 quiz statement is a true Faraid rule");

// 15. The five red flags and the mutation checklist, word for word.
ok(data.RED_FLAGS[0].indexOf("gift deed") !== -1, "red flag 1 names the gift deed");
ok(data.RED_FLAGS[1].indexOf("family honour") !== -1, "red flag 2 names family honour");
ok(data.RED_FLAGS[2].indexOf("Rs 50,000") !== -1, "red flag 3 names Rs 50,000");
ok(data.RED_FLAGS[2].indexOf("Rs 500") !== -1, "red flag 3 names the Rs 500 fard");
ok(data.RED_FLAGS[3].indexOf("wedding") !== -1, "red flag 4 names the wedding");
ok(data.RED_FLAGS[4].indexOf("you got nothing") !== -1, "red flag 5 names 'you got nothing'");
ok(data.QUIZ[0].why.indexOf("FALSE") !== -1, "quiz reason 1 says FALSE");
ok(data.QUIZ[4].why.indexOf("TRUE") !== -1, "quiz reason 5 says TRUE");
eq(data.MUTATION_STEPS[0].text, "Death certificate", "mutation step 1 is the death certificate");
eq(data.MUTATION_STEPS[3].text, "NADRA Letter of Administration", "mutation step 4 is the Letter of Administration");
eq(data.MUTATION_STEPS[4].text, "Fard-e-malkiat", "mutation step 5 is the fard-e-malkiat");
eq(data.MUTATION_STEPS[4].note, "officially Rs 500", "the fard officially costs Rs 500");
eq(data.MUTATION_STEPS[5].text, "Intiqal (mutation)", "mutation step 6 is the intiqal");
eq(data.MUTATION_STEPS[6].text, "Updated record", "mutation step 7 is the updated record");
var m0 = L.checklistProgress(data.MUTATION_STEPS, {});
eq(m0.done, 0, "no steps ticked is 0 of 7");
eq(m0.text, "0 of 7 checked", "the checklist text is '0 of 7 checked'");
ok(!m0.allDone, "0 of 7 is not all done");
var m2 = L.checklistProgress(data.MUTATION_STEPS, { "death-cert": true, "fard": true });
eq(m2.done, 2, "two steps ticked is 2 of 7");
var m7 = L.checklistProgress(data.MUTATION_STEPS, { "death-cert": true, "cnic-cancel": true, "frc": true, "loa": true, "fard": true, "intiqal": true, "record": true });
eq(m7.done, 7, "seven steps ticked is 7 of 7");
ok(m7.allDone, "7 of 7 is all done");

// 16. The demo's source files all exist.
["index.html", "style.css", "data.js", "logic.js", "app.js"].forEach(function (f) {
  ok(fs.existsSync(f), f + " exists");
});

console.log("\n" + n + " unit assertions passed.");
