// WirasatPak DOM smoke test — run with: node dom-smoke.js
// Executes data.js + logic.js + app.js in a tiny fake DOM (vm sandbox)
// and asserts the page renders the canonical figures.
var fs = require("fs");
var vm = require("vm");
var assert = require("assert");

function FakeEl(tag) {
  this.tagName = (tag || "div").toUpperCase();
  this.children = [];
  this._html = "";
  this.textContent = "";
  this.value = "";
  this.checked = false;
  this.disabled = false;
  this.className = "";
  this.style = {};
  this.listeners = {};
  this.attributes = {};
  this.type = "";
}
FakeEl.prototype.addEventListener = function (ev, fn) {
  (this.listeners[ev] = this.listeners[ev] || []).push(fn);
};
FakeEl.prototype.appendChild = function (child) { this.children.push(child); return child; };
FakeEl.prototype.setAttribute = function (k, v) { this.attributes[k] = v; };
FakeEl.prototype.getAttribute = function (k) { return this.attributes[k]; };
Object.defineProperty(FakeEl.prototype, "innerHTML", {
  get: function () { return this._html; },
  set: function (v) { this._html = String(v); this.children = []; }
});

var byId = {};
function el(id) {
  if (!byId[id]) byId[id] = new FakeEl("div");
  return byId[id];
}
var documentStub = {
  getElementById: el,
  createElement: function (tag) { return new FakeEl(tag); }
};
var store = {};
var localStorageStub = {
  getItem: function (k) { return store[k] || null; },
  setItem: function (k, v) { store[k] = String(v); }
};
function fire(id, ev, arg) {
  (byId[id].listeners[ev] || []).forEach(function (fn) { fn(arg || {}); });
}
function fireEl(node, ev, arg) {
  (node.listeners[ev] || []).forEach(function (fn) { fn(arg || {}); });
}

var sandbox = { document: documentStub, localStorage: localStorageStub, console: console,
  Date: Date, Math: Math, setInterval: function () { return 0; }, clearInterval: function () {} };
sandbox.window = sandbox;
vm.createContext(sandbox);
// Pre-seed the fake DOM with the defaults index.html declares in markup
// (the fake DOM does not parse value/selected/checked attributes).
el("cert-search").value = "WRS-2026-4812";
el("calc-estate").value = "12000000";
el("calc-widows").value = "1";
el("calc-sons").value = "2";
el("calc-daughters").value = "2";
el("calc-mothers").value = "0";
el("calc-fathers").value = "0";
["data.js", "logic.js", "app.js"].forEach(function (f) {
  vm.runInContext(fs.readFileSync(f, "utf8"), sandbox, { filename: f });
});

var n = 0;
function eq(a, b, msg) { assert.strictEqual(a, b, msg); n++; }
function ok(v, msg) { assert.ok(v, msg); n++; }

// 1. Calculator tab is active on load; the canonical Rs 1,20,00,000 split renders.
eq(el("section-calculator").style.display, "block", "calculator section shows on load");
ok(el("calc-result").innerHTML.indexOf("RS 15,00,000") !== -1, "the result names the widow's Rs 15,00,000");
ok(el("calc-result").innerHTML.indexOf("RS 1,20,00,000") !== -1, "the result says the shares add up to Rs 1,20,00,000");
ok(el("calc-result").innerHTML.indexOf("6 parts") !== -1, "the result says the residue splits in 6 parts");
ok(el("calc-result").innerHTML.indexOf("Rs 17,50,000") !== -1, "the result says each part is Rs 17,50,000");
ok(el("calc-table").innerHTML.indexOf("Widow") !== -1, "the table names the widow");
ok(el("calc-table").innerHTML.indexOf("Rs 15,00,000") !== -1, "the table shows the widow's Rs 15,00,000");
ok(el("calc-table").innerHTML.indexOf("Son 1") !== -1, "the table names son 1");
ok(el("calc-table").innerHTML.indexOf("Rs 35,00,000") !== -1, "the table shows each son's Rs 35,00,000");
ok(el("calc-table").innerHTML.indexOf("Daughter 1") !== -1, "the table names daughter 1");
ok(el("calc-table").innerHTML.indexOf("Rs 17,50,000") !== -1, "the table shows each daughter's Rs 17,50,000");
ok(el("calc-table").innerHTML.indexOf("2 of 6 parts") !== -1, "the table shows 2 of 6 parts for a son");
ok(el("calc-table").innerHTML.indexOf("1 of 6 parts") !== -1, "the table shows 1 of 6 parts for a daughter");
ok(el("calc-note").textContent.indexOf("Rs 1,20,00,000") !== -1, "the note says the rows add up to Rs 1,20,00,000");
eq(el("rules-list").children.length, 6, "the Faraid rules render 6 rules");
ok(el("rules-list").children[0].innerHTML.indexOf("1/8") !== -1, "rule 1 names the widow's 1/8");
eq(el("calc-example").children.length, 2, "the second example renders a card and a line");
ok(el("calc-example").children[0].innerHTML.indexOf("Rs 60,00,000") !== -1, "the second example is Rs 60,00,000");
ok(el("calc-example").children[0].innerHTML.indexOf("Rs 17,50,000") !== -1, "the second example daughter's share is Rs 17,50,000");
ok(el("calc-example").children[1].textContent.indexOf("Rs 7,50,000") !== -1, "the second example widow gets Rs 7,50,000");
// Calculator inputs change the result: Rs 60,00,000, widow + 1 son + 1 daughter.
el("calc-estate").value = "6000000";
el("calc-sons").value = "1";
el("calc-daughters").value = "1";
fire("calc-estate", "input");
ok(el("calc-table").innerHTML.indexOf("Rs 7,50,000") !== -1, "Rs 60,00,000 gives the widow Rs 7,50,000");
ok(el("calc-table").innerHTML.indexOf("Rs 35,00,000") !== -1, "Rs 60,00,000 gives the son Rs 35,00,000");
ok(el("calc-result").innerHTML.indexOf("3 parts") !== -1, "Rs 60,00,000 splits the residue in 3 parts");
el("calc-estate").value = "12000000";
el("calc-sons").value = "2";
el("calc-daughters").value = "2";
fire("calc-estate", "input");
ok(el("calc-table").innerHTML.indexOf("Rs 15,00,000") !== -1, "Rs 1,20,00,000 restores the widow's Rs 15,00,000");

// 2. Certificate tracker: WRS-2026-4812 renders, 6 stages, objection window closes 9 Dec 2026.
fire("tab-tracker", "click");
eq(el("section-tracker").style.display, "block", "tracker section shows on tab click");
eq(el("section-calculator").style.display, "none", "calculator section hides on tab click");
ok(el("cert-result").innerHTML.indexOf("WRS-2026-4812") !== -1, "the result names WRS-2026-4812");
ok(el("cert-result").innerHTML.indexOf("LETTER OF ADMINISTRATION") !== -1, "the result names the Letter of Administration");
ok(el("cert-result").innerHTML.indexOf("Rs 20,000") !== -1, "the result says the fee is Rs 20,000");
ok(el("cert-result").innerHTML.indexOf("18 Nov 2026") !== -1, "the result says applied 18 Nov 2026");
ok(el("cert-progress").innerHTML.indexOf("3 OF 5 BIOMETRICS DONE") !== -1, "the progress says 3 of 5 biometrics done");
ok(el("cert-progress").innerHTML.indexOf("9 Dec 2026") !== -1, "the progress says the objection window closes 9 Dec 2026");
eq(el("cert-timeline").children.length, 6, "the timeline renders 6 stages");
ok(el("cert-timeline").children[0].innerHTML.indexOf("Applied") !== -1, "stage 1 is Applied");
ok(el("cert-timeline").children[0].innerHTML.indexOf("DONE") !== -1, "stage 1 is done");
ok(el("cert-timeline").children[2].innerHTML.indexOf("Notice published") !== -1, "stage 3 is Notice published");
ok(el("cert-timeline").children[2].innerHTML.indexOf("25 Nov 2026") !== -1, "stage 3 is 25 Nov 2026");
ok(el("cert-timeline").children[3].innerHTML.indexOf("Objection window") !== -1, "stage 4 is the objection window");
ok(el("cert-timeline").children[3].innerHTML.indexOf("NOW") !== -1, "stage 4 is current");
ok(el("cert-timeline").children[3].innerHTML.indexOf("9 Dec 2026") !== -1, "stage 4 closes 9 Dec 2026");
ok(el("cert-timeline").children[4].innerHTML.indexOf("Biometrics") !== -1, "stage 5 is Biometrics");
ok(el("cert-timeline").children[5].innerHTML.indexOf("Issue") !== -1, "stage 6 is Issue");
ok(el("cert-timeline").children[5].innerHTML.indexOf("NEXT") !== -1, "stage 6 is next");
ok(el("cert-summary").textContent.indexOf("3 of 6 stages done") !== -1, "the summary says 3 of 6 stages done");
ok(el("cert-summary").textContent.indexOf("50%") !== -1, "the summary says 50%");
eq(el("cert-types").children.length, 3, "the certificate types render 2 types + the fee note");
ok(el("cert-types").children[0].innerHTML.indexOf("Succession Certificate") !== -1, "type 1 is the Succession Certificate");
ok(el("cert-types").children[1].innerHTML.indexOf("Letter of Administration") !== -1, "type 2 is the Letter of Administration");
ok(el("cert-types").children[2].innerHTML.indexOf("RS 10,000") !== -1, "the fee note names the Rs 10,000 band");
// Lowercase + bare-number lookup.
el("cert-search").value = "wrs-2026-4812";
fire("cert-btn", "click");
ok(el("cert-result").innerHTML.indexOf("WRS-2026-4812") !== -1, "lowercase lookup finds WRS-2026-4812");
el("cert-search").value = "2026-4812";
fire("cert-btn", "click");
ok(el("cert-result").innerHTML.indexOf("Rs 20,000") !== -1, "bare-number lookup finds the Rs 20,000 certificate");
// Not found.
el("cert-search").value = "WRS-2026-9999";
fire("cert-btn", "click");
ok(el("cert-result").innerHTML.indexOf("NO CERTIFICATE FOUND") !== -1, "an unknown number is not found");
eq(el("cert-timeline").children.length, 0, "no timeline renders for an unknown number");
// Sample button restores the certificate.
fire("sample-cert", "click");
eq(el("cert-search").value, "WRS-2026-4812", "sample button fills WRS-2026-4812");
ok(el("cert-result").innerHTML.indexOf("Rs 20,000") !== -1, "sample button restores the Rs 20,000 certificate");

// 3. Mutation checklist: 7 steps, Rs 500 fard, localStorage ticks.
fire("tab-mutation", "click");
eq(el("section-mutation").style.display, "block", "mutation section shows on tab click");
eq(el("mutation-list").children.length, 7, "mutation renders 7 steps");
ok(el("mutation-list").children[0].children[1].textContent.indexOf("Death certificate") !== -1, "step 1 is the death certificate");
ok(el("mutation-list").children[3].children[1].textContent.indexOf("Letter of Administration") !== -1, "step 4 is the Letter of Administration");
ok(el("mutation-list").children[4].children[1].textContent.indexOf("Rs 500") !== -1, "step 5 names the Rs 500 fard");
ok(el("mutation-list").children[6].children[1].textContent.indexOf("Updated record") !== -1, "step 7 is the updated record");
ok(el("mutation-progress").textContent.indexOf("0 of 7 checked") !== -1, "the checklist starts at 0 of 7 checked");
// Tick two, then all seven.
function tickStep(i) {
  var item = el("mutation-list").children[i];
  item.children[0].checked = true;
  fireEl(item.children[0], "change");
}
tickStep(0); tickStep(4);
ok(el("mutation-progress").textContent.indexOf("2 of 7 checked") !== -1, "two steps ticked is 2 of 7 checked");
ok((store["wirasatpak-mutation"] || "").indexOf("death-cert") !== -1, "mutation ticks persist in localStorage");
tickStep(1); tickStep(2); tickStep(3); tickStep(5); tickStep(6);
ok(el("mutation-progress").textContent.indexOf("7 of 7 checked") !== -1, "seven steps ticked is 7 of 7 checked");
ok(el("mutation-progress").textContent.indexOf("all seven steps done") !== -1, "all seven steps done shows the record-ready line");

// 4. Pressure spotter: 5 quiz statements, 5 flags, quiz scoring.
fire("tab-spotter", "click");
eq(el("section-spotter").style.display, "block", "spotter section shows on tab click");
eq(el("quiz-list").children.length, 5, "quiz renders 5 statements");
eq(el("flags-list").children.length, 5, "flags list renders 5 flags");
ok(el("flags-list").children[0].innerHTML.indexOf("gift deed") !== -1, "red flag 1 names the gift deed");
ok(el("flags-list").children[1].innerHTML.indexOf("family honour") !== -1, "red flag 2 names family honour");
ok(el("flags-list").children[2].innerHTML.indexOf("Rs 50,000") !== -1, "red flag 3 names Rs 50,000");
ok(el("flags-list").children[3].innerHTML.indexOf("wedding") !== -1, "red flag 4 names the wedding");
ok(el("flags-list").children[4].innerHTML.indexOf("you got nothing") !== -1, "red flag 5 names 'you got nothing'");
// children of each question: [text, True button, False button, reason]
function answerQuiz(i, choice) {
  var q = el("quiz-list").children[i];
  fireEl(q.children[choice === "true" ? 1 : 2], "click");
}
answerQuiz(0, "false"); answerQuiz(1, "false"); answerQuiz(2, "false");
answerQuiz(3, "false"); answerQuiz(4, "true");
fire("quiz-btn", "click");
ok(el("quiz-result").innerHTML.indexOf("5 OF 5 RIGHT") !== -1, "all five quiz answers right scores 5 of 5");
ok((store["wirasatpak-quiz"] || "").indexOf("wedding") !== -1, "quiz answers persist in localStorage");

// 5. Reset restores the canonical defaults.
fire("reset-demo", "click");
eq(el("section-calculator").style.display, "block", "reset returns to the calculator tab");
ok(el("calc-table").innerHTML.indexOf("Rs 15,00,000") !== -1, "reset restores the widow's Rs 15,00,000");
ok(el("calc-table").innerHTML.indexOf("Rs 17,50,000") !== -1, "reset restores each daughter's Rs 17,50,000");
eq(el("cert-search").value, "WRS-2026-4812", "reset restores the certificate search value");
eq(el("calc-estate").value, "12000000", "reset restores Rs 1,20,00,000");
eq(el("calc-sons").value, "2", "reset restores 2 sons");
ok(el("mutation-progress").textContent.indexOf("0 of 7 checked") !== -1, "reset restores 0 of 7 checked");

console.log("\n" + n + " DOM assertions passed.");
