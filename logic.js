// WirasatPak — pure logic, no DOM here, so it can be unit-tested in Node.
(function (root) {
  // ---- Hanafi Faraid shares (simplified, common family shapes) ----
  // Fixed shares: widow 1/8 with children (1/4 without), mother
  // 1/6 with children (1/3 without), father 1/6 with children.
  // Children share the residue 2:1 — each son twice a daughter.
  // Daughters alone (no son): one daughter 1/2, two or more 2/3
  // of the estate, and the father takes 1/6 plus any residue; with
  // no father the residue returns to the daughters (radd). With no
  // children the father takes the whole residue. Funeral costs and
  // debts come out first — the estate entered here is NET.
  //   Canonical: Rs 1,20,00,000, widow + 2 sons + 2 daughters.
  //   Widow 1/8 = Rs 15,00,000. Residue Rs 1,05,00,000 in 6 parts
  //   of Rs 17,50,000: each son 2 parts = Rs 35,00,000, each
  //   daughter 1 part = Rs 17,50,000.
  //   Second example: Rs 60,00,000, widow + 1 son + 1 daughter.
  //   Widow Rs 7,50,000; residue Rs 52,50,000 in 3 parts of
  //   Rs 17,50,000: son Rs 35,00,000, daughter Rs 17,50,000.
  // Rounding: each share is rounded to the nearest rupee and any
  // rounding difference is added to the largest share, so the rows
  // always add up to the estate exactly.
  function toCount(v) {
    var n = Math.floor(Number(v));
    return isNaN(n) ? null : n;
  }
  function computeShares(estate, heirs) {
    var E = Number(estate);
    if (isNaN(E) || E <= 0) return null;
    heirs = heirs || {};
    var w = toCount(heirs.widows), s = toCount(heirs.sons),
        d = toCount(heirs.daughters), m = toCount(heirs.mothers),
        f = toCount(heirs.fathers);
    if ([w, s, d, m, f].some(function (x) { return x === null || x < 0; })) return null;
    if (w + s + d + m + f === 0) return null;
    var children = s + d;
    var rows = [];   // {who, fraction, exact}
    var notes = [];
    function push(who, fraction, exact) {
      rows.push({ who: who, fraction: fraction, exact: exact });
    }
    if (w > 0) {
      push(w > 1 ? "Widows" : "Widow", children > 0 ? "1/8" : "1/4",
           (children > 0 ? E / 8 : E / 4));
    }
    if (m > 0) {
      push(m > 1 ? "Mothers" : "Mother", children > 0 ? "1/6" : "1/3",
           (children > 0 ? E / 6 : E / 3));
    }
    var fatherRow = null;
    if (f > 0 && children > 0) {
      fatherRow = { who: f > 1 ? "Fathers" : "Father", fraction: "1/6", exact: E / 6 };
      rows.push(fatherRow);
    }
    var fixedSum = rows.reduce(function (a, r) { return a + r.exact; }, 0);
    var residue = E - fixedSum;
    var parts = null, perPart = null;
    if (s > 0) {
      // Sons and daughters share the residue 2:1.
      parts = 2 * s + d;
      perPart = residue / parts;
      for (var i = 1; i <= s; i++) {
        push("Son " + i, "2 of " + parts + " parts", 2 * perPart);
      }
      for (var j = 1; j <= d; j++) {
        push("Daughter " + j, "1 of " + parts + " parts", perPart);
      }
    } else if (d > 0) {
      // Daughters alone: 1/2 for one, 2/3 for two or more.
      var dShare = (d === 1 ? E / 2 : 2 * E / 3);
      var perDaughter = dShare / d;
      for (var k = 1; k <= d; k++) {
        push("Daughter " + k, d === 1 ? "1/2" : "2/3 shared", perDaughter);
      }
      var left = E - fixedSum - dShare;
      if (f > 0 && left >= 0) {
        // Father takes 1/6 plus the residue when there are daughters only.
        fatherRow.exact += left;
        fatherRow.fraction = "1/6 + residue";
      } else if (f > 0) {
        // Fixed shares already exceed the estate: 'awl scales every
        // share down in proportion (handled below), so the father
        // keeps his 1/6 here and the scaling does the rest.
      } else if (left > 0.005) {
        push("Remainder (radd)", "returns to the daughters", left);
        notes.push("The remainder returns to the daughters (radd).");
      }
    } else if (f > 0) {
      // No children: the father takes the whole residue.
      push(f > 1 ? "Fathers" : "Father", "residue", residue);
    } else if (residue > 0.005) {
      push("Remainder", "needs a scholar's ruling", residue);
      notes.push("This shape leaves a remainder — ask a scholar how it is divided.");
    }
    var sum = rows.reduce(function (a, r) { return a + r.exact; }, 0);
    if (sum > E + 0.005) {
      // 'Awl: the fixed shares add to more than the estate, so every
      // share is reduced in proportion.
      var scale = E / sum;
      rows.forEach(function (r) { r.exact *= scale; });
      notes.push("'Awl applied — the fixed shares add to more than the estate, so every share is reduced in proportion.");
      sum = E;
    }
    // Round to whole rupees; the rounding difference goes to the
    // largest share so the rows always add up to the estate.
    var out = rows.map(function (r) {
      return { who: r.who, fraction: r.fraction, amount: Math.round(r.exact) };
    });
    var roundedSum = out.reduce(function (a, r) { return a + r.amount; }, 0);
    var diff = Math.round(E) - roundedSum;
    if (diff !== 0 && out.length) {
      var biggest = out[0];
      out.forEach(function (r) { if (r.amount > biggest.amount) biggest = r; });
      biggest.amount += diff;
    }
    return { rows: out, total: Math.round(E),
             residue: Math.round(Math.max(residue, 0)),
             parts: parts, perPart: perPart === null ? null : Math.round(perPart),
             notes: notes };
  }
  function formatRs(n) {
    // Pakistani grouping: Rs 17,50,000, Rs 1,20,00,000 — not the
    // Western Rs 1,750,000 / Rs 12,000,000.
    return "Rs " + Number(n).toLocaleString("en-IN");
  }

  // ---- NADRA fee bands ----
  // Rs 20,000 when the assets are Rs 100,000 or more; Rs 10,000 below.
  function nadraFee(assetValue) {
    var v = Number(assetValue);
    if (isNaN(v) || v <= 0) return null;
    return v >= 100000 ? 20000 : 10000;
  }

  // ---- Dates ----
  // addDays("2026-11-25", 14) = "2026-12-09": the objection window
  // closes 14 days after the notice is published.
  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
                "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  function addDays(iso, days) {
    var parts = String(iso || "").split("-");
    if (parts.length !== 3) return null;
    var y = Number(parts[0]), mo = Number(parts[1]) - 1, da = Number(parts[2]);
    if (isNaN(y) || isNaN(mo) || isNaN(da)) return null;
    var t = new Date(Date.UTC(y, mo, da) + Number(days) * 86400000);
    if (isNaN(t.getTime())) return null;
    function p(n) { return (n < 10 ? "0" : "") + n; }
    return t.getUTCFullYear() + "-" + p(t.getUTCMonth() + 1) + "-" + p(t.getUTCDate());
  }
  function formatDate(iso) {
    var parts = String(iso || "").split("-");
    if (parts.length !== 3) return iso;
    var mo = Number(parts[1]);
    if (isNaN(mo) || mo < 1 || mo > 12) return iso;
    return Number(parts[2]) + " " + MONTHS[mo - 1] + " " + parts[0];
  }

  // ---- Certificates ----
  // "wrs-2026-4812" -> "WRS-2026-4812". "2026-4812" -> "WRS-2026-4812".
  // Spaces are stripped; anything else is returned cleaned, and will
  // simply not match a sample certificate.
  function normalizeCertId(input) {
    var s = String(input || "").trim().toUpperCase()
      .replace(/\s+/g, "-").replace(/-+/g, "-");
    if (/^\d{4}-\d+$/.test(s)) return "WRS-" + s;
    return s;
  }
  function findCertificate(certs, id) {
    var q = normalizeCertId(id);
    var found = null;
    (certs || []).forEach(function (c) {
      if (normalizeCertId(c.id) === q) found = c;
    });
    return found;
  }
  // Progress is counted from the stages list, so the page, the
  // progress bar and the saved state can never disagree.
  function certProgress(cert) {
    var stages = (cert && cert.stages) || [];
    var done = 0;
    stages.forEach(function (s) { if (s.state === "done") done++; });
    var pct = stages.length ? Math.round(done / stages.length * 100) : 0;
    return { done: done, total: stages.length, pct: pct,
             text: done + " of " + stages.length + " stages done",
             allDone: done === stages.length && stages.length > 0 };
  }
  function biometricsProgress(cert) {
    if (!cert) return null;
    var done = cert.biometricsDone || 0, total = cert.biometricsTotal || 0;
    var pct = total ? Math.round(done / total * 100) : 0;
    return { done: done, total: total, pct: pct,
             text: done + " of " + total + " biometrics done" };
  }
  function nextStage(cert) {
    if (!cert || !cert.stages) return null;
    var nxt = null;
    cert.stages.forEach(function (s) { if (s.state !== "done" && !nxt) nxt = s; });
    return nxt;
  }

  // ---- Know-your-rights quiz ----
  // answers is an object keyed by quiz id -> "true" or "false".
  //   All 5 right -> 5 of 5. Nothing answered -> 0 of 5.
  function quizScore(quiz, answers) {
    var correct = 0, answered = 0;
    quiz.forEach(function (q) {
      var a = answers[q.id];
      if (a === "true" || a === "false") {
        answered++;
        if (a === q.answer) correct++;
      }
    });
    return { correct: correct, answered: answered, total: quiz.length,
             text: correct + " of " + quiz.length + " right",
             allRight: correct === quiz.length && answered === quiz.length };
  }

  // ---- Mutation checklist ----
  // checked is an object keyed by step id -> true/false.
  function checklistProgress(steps, checked) {
    var done = 0;
    (steps || []).forEach(function (s) { if (checked && checked[s.id]) done++; });
    return { done: done, total: (steps || []).length,
             text: done + " of " + (steps || []).length + " checked",
             allDone: done === (steps || []).length && (steps || []).length > 0 };
  }

  var api = { computeShares: computeShares,
              formatRs: formatRs,
              nadraFee: nadraFee,
              addDays: addDays,
              formatDate: formatDate,
              normalizeCertId: normalizeCertId,
              findCertificate: findCertificate,
              certProgress: certProgress,
              biometricsProgress: biometricsProgress,
              nextStage: nextStage,
              quizScore: quizScore,
              checklistProgress: checklistProgress };
  if (typeof module !== "undefined") { module.exports = api; }
  else { root.WirasatPakLogic = api; }
})(typeof window !== "undefined" ? window : globalThis);
