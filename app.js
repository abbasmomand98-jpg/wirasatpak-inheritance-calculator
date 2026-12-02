// WirasatPak — page wiring. All rules live in logic.js; this file only renders.
// "Today" is pinned to 2026-12-02 so the sample figures (WRS-2026-4812,
// Rs 1,20,00,000 estate, Rs 17,50,000 a daughter's share, objection
// window closing 9 Dec 2026) stay stable no matter when you open it.
(function () {
  var L = window.WirasatPakLogic;
  var TODAY = "2026-12-02";
  var TODAY_LABEL = "2 Dec 2026";
  var STORE_QUIZ = "wirasatpak-quiz";
  var STORE_MUTATION = "wirasatpak-mutation";

  function el(id) { return document.getElementById(id); }

  function loadJSON(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key) || "null") || fallback; }
    catch (e) { return fallback; }
  }
  function saveJSON(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
  }
  var quizAnswers = loadJSON(STORE_QUIZ, {});
  var mutationChecked = loadJSON(STORE_MUTATION, {});

  // ---- Tabs ----
  var TABS = ["calculator", "tracker", "mutation", "spotter"];
  function showTab(name) {
    TABS.forEach(function (t) {
      el("section-" + t).style.display = (t === name) ? "block" : "none";
      el("tab-" + t).className = "tab-btn" + (t === name ? " active" : "");
    });
  }
  TABS.forEach(function (t) {
    el("tab-" + t).addEventListener("click", function () { showTab(t); });
  });
  showTab("calculator");

  // ---- Share calculator ----
  function readHeirs() {
    return {
      widows: Number(el("calc-widows").value),
      sons: Number(el("calc-sons").value),
      daughters: Number(el("calc-daughters").value),
      mothers: Number(el("calc-mothers").value),
      fathers: Number(el("calc-fathers").value)
    };
  }
  function renderShares(estate, heirs, resultEl, tableEl, noteEl) {
    var res = L.computeShares(estate, heirs);
    if (!res) {
      resultEl.innerHTML = '<div class="alert warn"><strong>CHECK THE NUMBERS</strong>' +
        "<p>The estate needs to be above Rs 0, the heir counts need to be whole numbers, and there needs to be at least one heir.</p></div>";
      tableEl.innerHTML = "";
      noteEl.textContent = "";
      return null;
    }
    var widowRow = null;
    res.rows.forEach(function (r) { if (r.who === "Widow" || r.who === "Widows") widowRow = r; });
    resultEl.innerHTML = '<div class="total"><strong>' +
      (widowRow ? "WIDOW " + L.formatRs(widowRow.amount).toUpperCase() + " · " : "") +
      "EVERY HEIR'S SHARE ADDS UP TO " + L.formatRs(res.total).toUpperCase() + "</strong>" +
      "<p>" + L.formatRs(estate) + " net estate" +
      (res.parts ? " · residue " + L.formatRs(res.residue) + " split in " + res.parts +
        " parts of " + L.formatRs(res.perPart) + " each" : "") +
      ". " + (res.notes.length ? res.notes.join(" ") : "") + "</p></div>";
    var html = '<table class="schedule"><tr><th>Heir</th><th>Share</th><th>Amount</th></tr>';
    res.rows.forEach(function (r) {
      var you = r.who.indexOf("Daughter 1") === 0;
      html += "<tr" + (you ? ' class="next"' : "") + "><td>" + r.who + (you ? " · you" : "") +
        "</td><td>" + r.fraction + "</td><td>" + L.formatRs(r.amount) + "</td></tr>";
    });
    html += "</table>";
    tableEl.innerHTML = html;
    noteEl.textContent = "The rows add up to " + L.formatRs(res.total) +
      " exactly. Simplified calculator, not legal advice — confirm your share with a lawyer or scholar before you sign anything.";
    return res;
  }
  function renderCalculator() {
    renderShares(Number(el("calc-estate").value), readHeirs(),
      el("calc-result"), el("calc-table"), el("calc-note"));
  }
  renderCalculator();
  el("calc-btn").addEventListener("click", renderCalculator);
  ["calc-estate", "calc-widows", "calc-sons", "calc-daughters", "calc-mothers", "calc-fathers"]
    .forEach(function (id) { el(id).addEventListener("input", renderCalculator); });
  (function renderExample() {
    var ex = SECOND_EXAMPLE;
    var res = L.computeShares(ex.value, ex.heirs);
    var box = el("calc-example");
    box.innerHTML = "";
    var div = document.createElement("div");
    div.className = "bundle best";
    div.innerHTML = "<div><h3>" + L.formatRs(ex.value) + " estate — widow + 1 son + 1 daughter</h3>" +
      "<p>Widow 1/8 · residue " + L.formatRs(res.residue) + " in " + res.parts +
      " parts of " + L.formatRs(res.perPart) + "</p></div>" +
      '<div class="recv">' + L.formatRs(res.rows[2].amount) +
      "<span>daughter's share</span>" +
      '<span class="badge-best">Rs 17,50,000</span></div>';
    box.appendChild(div);
    var p = document.createElement("p");
    p.className = "hint";
    p.textContent = "Widow " + L.formatRs(res.rows[0].amount) + " · son " +
      L.formatRs(res.rows[1].amount) + " · daughter " + L.formatRs(res.rows[2].amount) +
      " — the same Rs 17,50,000 a part as the Gulberg house, because the residue splits in the same 2:1 way.";
    box.appendChild(p);
  })();
  (function renderRules() {
    var box = el("rules-list");
    box.innerHTML = "";
    FARAID_RULES.forEach(function (r) {
      var div = document.createElement("div");
      div.className = "bundle";
      div.innerHTML = "<div><h3>" + r.rule + "</h3><p>" + r.note + "</p></div>" +
        '<div class="recv"><span class="badge-ok">\u2713 FARAID</span></div>';
      box.appendChild(div);
    });
  })();

  // ---- Certificate tracker ----
  function renderCert() {
    var q = el("cert-search").value || "";
    var cert = L.findCertificate(CERTIFICATES, q);
    var res = el("cert-result");
    var tl = el("cert-timeline");
    if (!cert) {
      res.innerHTML = '<div class="alert notfound"><strong>NO CERTIFICATE FOUND WITH THAT NUMBER</strong>' +
        "<p>Check the number and try again. The sample certificate you can try is " +
        "WRS-2026-4812.</p></div>";
      el("cert-progress").innerHTML = "";
      tl.innerHTML = "";
      el("cert-summary").textContent = "No certificate selected yet — try the sample certificate above.";
      return;
    }
    var prog = L.certProgress(cert);
    var bio = L.biometricsProgress(cert);
    var nxt = L.nextStage(cert);
    var closes = L.formatDate(cert.objectionCloses);
    res.innerHTML = '<div class="total"><strong>' + cert.id + " \u00b7 " +
      cert.kind.toUpperCase() + "</strong>" +
      "<p>" + cert.property + " · fee " + L.formatRs(cert.fee) + " paid · applied " +
      cert.applied + " at " + cert.sfu + ". " + cert.note + "</p></div>";
    el("cert-progress").innerHTML = '<div class="alert ok"><strong>' +
      bio.text.toUpperCase() + " · " + prog.text.toUpperCase() + "</strong><p>" +
      "Notice published " + L.formatDate(cert.noticePublished) + " · objection window closes " +
      closes + " · expected issue ~15 working days after the notice.</p>" +
      '<div class="progress"><div style="width:' + bio.pct + '%"></div></div></div>';
    tl.innerHTML = "";
    cert.stages.forEach(function (s) {
      var div = document.createElement("div");
      div.className = "bundle" + (s.state === "current" ? " best" : "");
      var badge = s.state === "done"
        ? '<span class="badge-ok">\u2713 DONE</span>'
        : (s.state === "current"
          ? '<span class="badge-best">NOW</span>'
          : '<span class="badge-risk">NEXT</span>');
      div.innerHTML = "<div><h3>" + s.name + "</h3><p>" + s.detail + "</p></div>" +
        '<div class="recv">' + s.date + "<span>" + s.name + "</span>" + badge + "</div>";
      tl.appendChild(div);
    });
    el("cert-summary").textContent = cert.id + " \u00b7 " + prog.text +
      " (" + prog.pct + "%) \u00b7 " + bio.text + " (" + bio.pct + "%) \u00b7 " +
      "objection window closes " + closes + " \u00b7 next: " +
      (nxt ? nxt.name + " — " + nxt.detail : "—") + ".";
  }
  renderCert();
  el("cert-btn").addEventListener("click", renderCert);
  el("cert-search").addEventListener("input", renderCert);
  el("sample-cert").addEventListener("click", function () {
    el("cert-search").value = "WRS-2026-4812";
    renderCert();
  });
  (function renderCertTypes() {
    var box = el("cert-types");
    box.innerHTML = "";
    NADRA.types.forEach(function (t) {
      var div = document.createElement("div");
      div.className = "bundle best";
      div.innerHTML = "<div><h3>" + t.name + "</h3><p>" + t.note + "</p></div>" +
        '<div class="recv">NADRA<span class="badge-ok">\u2713 VERIFIED</span></div>';
      box.appendChild(div);
    });
    var fee = document.createElement("div");
    fee.className = "alert warn";
    fee.innerHTML = "<strong>NADRA FEE — " + NADRA.feeNote.toUpperCase() + "</strong>" +
      "<p>Public notice is published, 14 days for objections, then biometrics of ALL heirs. " +
      "Usually collectable about 15 working days after the notice. " +
      NADRA.units + " Succession Facilitation Units across Pakistan.</p>";
    box.appendChild(fee);
  })();

  // ---- Mutation checklist (localStorage) ----
  function renderMutation() {
    var box = el("mutation-list");
    box.innerHTML = "";
    MUTATION_STEPS.forEach(function (s) {
      var div = document.createElement("div");
      div.className = "checklist-item" + (mutationChecked[s.id] ? " done" : "");
      var input = document.createElement("input");
      input.type = "checkbox";
      input.checked = !!mutationChecked[s.id];
      input.addEventListener("change", function () {
        mutationChecked[s.id] = input.checked;
        saveJSON(STORE_MUTATION, mutationChecked);
        renderMutation();
      });
      var label = document.createElement("label");
      label.textContent = s.text + " — " + s.note;
      div.appendChild(input);
      div.appendChild(label);
      box.appendChild(div);
    });
    var prog = L.checklistProgress(MUTATION_STEPS, mutationChecked);
    el("mutation-progress").textContent = prog.text +
      (prog.allDone
        ? " — all seven steps done. The record is in all 5 heirs' names."
        : " — tick each step off as you finish it. The Letter of Administration comes first.");
  }
  renderMutation();

  // ---- Know-your-rights quiz ----
  function renderQuiz() {
    var box = el("quiz-list");
    box.innerHTML = "";
    QUIZ.forEach(function (q) {
      var div = document.createElement("div");
      div.className = "spotter-q";
      var p = document.createElement("p");
      p.textContent = q.text;
      div.appendChild(p);
      ["true", "false"].forEach(function (choice) {
        var btn = document.createElement("button");
        btn.className = "flag-btn" + (quizAnswers[q.id] === choice ? " chosen" : "");
        btn.textContent = choice === "true" ? "True" : "False";
        btn.addEventListener("click", function () {
          quizAnswers[q.id] = choice;
          saveJSON(STORE_QUIZ, quizAnswers);
          renderQuiz();
        });
        div.appendChild(btn);
      });
      var why = document.createElement("p");
      why.className = "hint";
      why.textContent = quizAnswers[q.id]
        ? (quizAnswers[q.id] === q.answer ? "\u2713 Right. " : "\u2717 Not quite. ") + q.why
        : "Tap True or False to see why.";
      div.appendChild(why);
      box.appendChild(div);
    });
  }
  renderQuiz();
  el("quiz-btn").addEventListener("click", function () {
    var score = L.quizScore(QUIZ, quizAnswers);
    el("quiz-result").innerHTML = '<div class="alert ' + (score.allRight ? "ok" : "warn") +
      '"><strong>' + score.text.toUpperCase() + "</strong><p>" +
      (score.allRight
        ? "All five right \u2014 you know your share before anyone asks you to sign it away. The pressure lines are: a gift deed is \u201cjust a formality\u201d, \u201csisters don't take property\u201d, \u201cthe patwari needs Rs 50,000\u201d, and \u201cyour share was spent on your wedding\u201d. The real rule is: a widow with children takes 1/8."
        : "You answered " + score.answered + " of " + score.total +
          ". Read the reason under each statement, then try again \u2014 one missed flag can cost a daughter her Rs 17,50,000.") +
      "</p></div>";
  });

  // ---- All 5 pressure flags ----
  function renderFlags() {
    var box = el("flags-list");
    box.innerHTML = "";
    RED_FLAGS.forEach(function (flag, i) {
      var div = document.createElement("div");
      div.className = "bundle";
      div.innerHTML = "<div><h3>" + (i + 1) + ". " + flag + "</h3></div>" +
        '<div class="recv"><span class="badge-risk">RED FLAG</span></div>';
      box.appendChild(div);
    });
  }
  renderFlags();

  el("reset-demo").addEventListener("click", function () {
    quizAnswers = {};
    mutationChecked = {};
    saveJSON(STORE_QUIZ, quizAnswers);
    saveJSON(STORE_MUTATION, mutationChecked);
    el("cert-search").value = "WRS-2026-4812";
    el("calc-estate").value = "12000000";
    el("calc-widows").value = "1";
    el("calc-sons").value = "2";
    el("calc-daughters").value = "2";
    el("calc-mothers").value = "0";
    el("calc-fathers").value = "0";
    el("quiz-result").innerHTML = "";
    showTab("calculator");
    renderCalculator();
    renderCert();
    renderQuiz();
    renderMutation();
  });
})();
