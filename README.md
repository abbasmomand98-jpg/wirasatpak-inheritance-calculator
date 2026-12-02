# WirasatPak — Inheritance Share Calculator (UX Concept)

WirasatPak works out every heir's fixed Islamic (Faraid) share of a father's house and savings — before anyone is asked to sign anything away. When a father dies in Pakistan, his house and savings must be divided among his heirs in fixed shares — but most families have no idea what each person's share actually is. Brothers ask sisters to "gift" their share away "for family peace"; patwaris charge thousands for a mutation that costs almost nothing; nobody knows the NADRA certificate steps, so the family home sits frozen for months or years while relatives fight.

## What it does

- **Share Calculator** — enter the net estate value and the heirs (widows, sons, daughters, mothers, fathers) and see every fixed Faraid share in rupees. The Gulberg house is worth Rs 1,20,00,000 net: the widow takes 1/8 — Rs 15,00,000; the residue of Rs 1,05,00,000 splits in 6 parts of Rs 17,50,000 — each son takes 2 parts, Rs 35,00,000; each daughter takes 1 part, Rs 17,50,000. A second example: Rs 60,00,000, widow + 1 son + 1 daughter — widow Rs 7,50,000, son Rs 35,00,000, daughter Rs 17,50,000.
- **Certificate Tracker** — look up certificate WRS-2026-4812 and follow all 6 stages: applied 18 Nov 2026 at NADRA Gulberg SFU, documents verified, notice published 25 Nov 2026, objection window open until 9 Dec 2026, biometrics 3 of 5 heirs done, issue about 15 working days after the notice. Fee Rs 20,000 paid. It also explains which paper you need: a Succession Certificate for bank accounts and savings, a Letter of Administration for the house and land.
- **Mutation Checklist** — the 7 steps from the death certificate to the updated record in all 5 heirs' names, saved in your browser. A fard-e-malkiat officially costs Rs 500.
- **Pressure Spotter** — a 5-statement true-or-false quiz on the pressure lines every heir should know ("sign this gift deed — it's just a formality", "sisters don't take property", "the patwari needs Rs 50,000", "your share was spent on your wedding"), plus the full list of 5 red flags.

## How it works

Open `index.html` in a browser — no build step, no server, no framework. The page is split into small files that each do one job, so it is easy to read and to change:

- `data.js` holds every figure: the persona, the canonical estate, the second example, the six Faraid rules, the NADRA facts, the sample certificate, the mutation steps, the quiz statements and the red flags. Change a number here and the whole demo follows it.
- `logic.js` holds the rules with no DOM in it: the Faraid share calculation (fixed shares, residue split 2:1, daughters alone 1/2 or 2/3, father as residuary, remainder returning to the daughters, 'awl when the fixed shares exceed the estate), the NADRA fee bands, date maths for the objection window, certificate lookup and progress, the quiz score and the checklist progress. Because it has no DOM, `test.js` can run it in Node.
- `app.js` only wires the page: it reads the inputs, calls `logic.js`, and writes the results into the page. It also saves your quiz answers and mutation ticks in `localStorage`, so they are still there when you come back.
- `style.css` holds the look: deep teal on a light teal base, generous whitespace, one accent colour.

The Faraid maths is fixed shares first, then the residue: a widow takes 1/8 when there are children, a mother 1/6, a father 1/6; the residue splits in parts — each son 2 parts, each daughter 1 part. On Rs 1,20,00,000 that is Rs 15,00,000 for the widow and Rs 1,05,00,000 in 6 parts of Rs 17,50,000. Every share is rounded to the nearest rupee and any rounding difference goes to the largest share, so the rows always add up to the estate exactly. The NADRA fee is Rs 20,000 when the assets are Rs 100,000 or more, Rs 10,000 below; the objection window closes 14 days after the notice is published (25 Nov 2026 + 14 days = 9 Dec 2026).

## What you can learn from this project

- **Fixed shares, then a residue split, in plain JavaScript.** `computeShares()` in `logic.js` is the whole Faraid engine: fixed fractions first, then the 2:1 residue split, then the special cases (daughters alone, father as residuary, remainder returning to the daughters). Change the estate or the heirs and watch every share move.
- **Rounding that always adds up.** Shares are rounded to whole rupees and the rounding difference is added to the largest share — a small, reusable pattern for any calculator whose rows must total exactly.
- **Date maths without a library.** `addDays()` adds 14 days to the notice date with plain UTC dates, so the objection window always closes on the right day.
- **Keeping logic out of the page.** All the rules live in `logic.js` with no DOM, so `test.js` checks every canonical figure in Node without opening a browser, and `dom-smoke.js` drives the page through a tiny fake DOM. That split — data, logic, wiring — is the pattern to copy for your own local problem.
- **Honesty in a demo.** Every person, property value, certificate number and date is labelled SAMPLE, and the Faraid rules, the NADRA fee bands and the Rs 500 fard are marked as verified real facts. A demo that says what is real and what is invented is one people can trust.

## Try it

1. Open the **Share Calculator** tab and see why Ayesha's share is Rs 17,50,000 — widow Rs 15,00,000, each son Rs 35,00,000, each daughter Rs 17,50,000.
2. Change the estate to Rs 60,00,000 with 1 son and 1 daughter and watch it become widow Rs 7,50,000, son Rs 35,00,000, daughter Rs 17,50,000.
3. Open the **Certificate Tracker**, type `WRS-2026-4812`, and see the 6 stages — 3 of 6 done, biometrics 3 of 5, objection window closing 9 Dec 2026.
4. Open the **Mutation Checklist**, tick the 7 steps, and the **Pressure Spotter**, answer all five statements — 5 of 5 right means you know your share before anyone asks you to sign it away.

## Honesty note

All people, property values, certificate numbers and dates are SAMPLE data invented for this UX concept demo — they are NOT real cases. The Faraid rules (widow 1/8 with children, residue 2:1, single daughter 1/2, two or more daughters 2/3, mother 1/6, father 1/6, funeral costs and debts first, a will covering at most one-third), the NADRA fee bands (Rs 20,000 at Rs 100,000 or more, Rs 10,000 below), the 14-day objection window, the ~15-working-day issue time, the 186 Succession Facilitation Units and the Rs 500 fard-e-malkiat are verified real facts. This calculator is a simplified guide to the common family shapes — it is NOT legal advice. The persona, Ayesha Khan, is an illustrative proto-persona — a design hypothesis, not an interviewed participant. Always confirm your share and the certificate steps with a lawyer or scholar before you sign anything.

## Fork it

Fork this repo and adapt the pattern to your own local problem: change the estate in `data.js` to your own family's house, swap the sample certificate for your own, or rebuild the spotter for another pressure — fake job offers, fake prize draws, fake rentals. The fixed-share calculator pattern works anywhere a fixed rule decides who gets what and someone is trying to hide it. If you build it, share the demo link — and tell us what you changed.

---

WirasatPak is an unofficial UX concept by Muhammad Abbas Khan — not a lawyer, not NADRA, and not affiliated with NADRA or any government office named here. Available for new projects: abbasmomand98@gmail.com
