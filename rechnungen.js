// PaukBär – Rechenaufgaben mit immer neuen Zahlen für das Fach BPM / MSIM.
// Gleiches Prinzip wie ZUFALL in touren.js: Jede Funktion würfelt Zahlen und liefert eine fertige Aufgabe mit Lösungsweg.
// Der Name der Funktion (z. B. "breakeven") steht in data/bpm-msim-bN.json im Feld "name".
// Alle Zahlen und Geschichten sind selbst erfunden, der Rechenweg folgt der Vorlesung.

import { zahl, wahl, wuerfeln } from "./touren.js";

// ---------- Hilfsfunktionen ----------
// Euro-Betrag: glatte Beträge ohne Nachkommastellen, sonst immer zwei (892,50 € statt 892,5 €)
const euro = (x) => {
  const r = runden(x);
  return `${r.toLocaleString("de-DE", { minimumFractionDigits: Number.isInteger(r) ? 0 : 2, maximumFractionDigits: 2 })}\u00a0€`;
};
const prozent = (x, stellen = 2) => `${zahl(x, stellen)}\u00a0%`;
const runden = (x, stellen = 2) => Number(x.toFixed(stellen));
// Baut eine Rechenaufgabe. schritte: Lösungsweg als Liste.
// felder: [Name, Einheit, Ergebnis, erlaubte Abweichung, MINUS]. MINUS steht überall dort, wo das Ergebnis negativ sein KANN.
// Dann bekommt das Feld einen ±-Knopf, denn die Zahlentastatur vom iPhone hat kein Minus.
const MINUS = true;
const rechnen = (frage, felder, schritte, tipp = "") => ({
  typ: "rechnen", frage,
  felder: felder.map(([name, einheit, ergebnis, toleranz, vorzeichen]) => ({ name, einheit, ergebnis: runden(ergebnis, 4), toleranz, vorzeichen })),
  // Der Bindestrich vor negativen Zahlen wird zum richtigen Minuszeichen, damit man ihn gut sieht
  loesung: `<ol>${schritte.map((s) => `<li>${s}</li>`).join("")}</ol>${tipp ? `<p>${tipp}</p>` : ""}`.replace(/(^|[\s>(])-(?=\d)/g, "$1−"),
});
// Tabelle aus Name und Wert für die Angaben in der Aufgabe
const angaben = (zeilen) => `<table><tbody>${zeilen.map(([name, wert]) => `<tr><td>${name}</td><td class="rechts">${wert}</td></tr>`).join("")}</tbody></table>`;

export const RECHNUNGEN = {
  // ---------- Block 1: Kosten und Kalkulation ----------
  // Verbrauch nach FIFO und LIFO bewerten. Der Verbrauch ist immer größer als eine Lieferung, damit beide Preise vorkommen.
  fifo() {
    const m1 = wuerfeln(100, 300, 50), m2 = wuerfeln(200, 500, 50), p1 = wuerfeln(4, 9), p2 = p1 + wahl([-2, -1, 1, 2, 3]);
    const verbrauch = Math.max(m1, m2) + 50, rest = m1 + m2 - verbrauch;
    const fifo = m1 * p1 + (verbrauch - m1) * p2, lifo = m2 * p2 + (verbrauch - m2) * p1, alles = m1 * p1 + m2 * p2;
    return rechnen(`<p>Eine Schreinerei hat Holz im Lager und kauft nach. Bewerte den Verbrauch und den Endbestand.</p>
      ${angaben([["Anfangsbestand", `${m1} kg zu ${euro(p1)}`], ["Zugang", `${m2} kg zu ${euro(p2)}`], ["Verbrauch danach", `<b>${verbrauch} kg</b>`]])}`,
    [["Verbrauch nach FIFO", "€", fifo], ["Verbrauch nach LIFO", "€", lifo], ["Endbestand nach FIFO", "€", alles - fifo]],
    [`FIFO, das Alte zuerst: ${m1} · ${p1} + ${verbrauch - m1} · ${p2} = <b>${euro(fifo)}</b>`,
      `LIFO, das Neue zuerst: ${m2} · ${p2} + ${verbrauch - m2} · ${p1} = <b>${euro(lifo)}</b>`,
      `Endbestand FIFO: ${rest} kg aus dem Zugang, ${rest} · ${p2} = <b>${euro(alles - fifo)}</b>`],
    `Die Preise ${p2 > p1 ? "steigen: FIFO hat die niedrigeren Kosten, also den höheren Gewinn" : "fallen: FIFO hat die höheren Kosten, also den niedrigeren Gewinn"}.
      Kontrolle: Verbrauch plus Endbestand ergibt immer ${euro(alles)}.`);
  },

  // Lagerbewertung zum Durchschnittswert wie im Planspiel
  lager() {
    const mA = wuerfeln(1000, 4000, 500), wA = wuerfeln(1800, 2100, 50), mZ = wuerfeln(20000, 40000, 5000), wZ = wuerfeln(1900, 2300, 50), ab = mZ + mA - wuerfeln(500, 3000, 500);
    const schnitt = (mA * wA + mZ * wZ) / (mA + mZ), ende = mA + mZ - ab;
    return rechnen(`<p>Bewerte das Lager zum Durchschnittswert. Runde den Wert je Stück auf ganze Euro.</p>
      ${angaben([["Anfangsbestand", `${zahl(mA)} Stück zu ${euro(wA)}`], ["Zugang aus der Fertigung", `${zahl(mZ)} Stück zu ${euro(wZ)}`], ["Abgang an den Vertrieb", `${zahl(ab)} Stück`]])}`,
    [["Endbestand", "Stück", ende], ["Wert je Stück", "€", Math.round(schnitt), 1], ["Wert Endbestand", "Mio. €", (ende * Math.round(schnitt)) / 1e6, 0.02]],
    [`Endbestand: ${zahl(mA)} + ${zahl(mZ)} − ${zahl(ab)} = <b>${zahl(ende)} Stück</b>`,
      `Durchschnitt: (${zahl(mA)} · ${zahl(wA)} + ${zahl(mZ)} · ${zahl(wZ)}) / ${zahl(mA + mZ)} = <b>${euro(Math.round(schnitt))}</b>`,
      `Wert: ${zahl(ende)} · ${zahl(Math.round(schnitt))} = <b>${zahl((ende * Math.round(schnitt)) / 1e6)} Mio. €</b>`],
    "Der Durchschnitt gilt für beides: für das, was rausgeht, und für das, was liegen bleibt.");
  },

  // Lineare und arithmetisch-degressive Abschreibung nebeneinander
  abschreibung() {
    const T = wahl([4, 5]), d = wuerfeln(1000, 4000, 500), rw = wuerfeln(2, 10) * 1000, teile = (T * (T + 1)) / 2, aw = rw + d * teile;
    return rechnen(`<p>Eine Fräse kostet <b>${euro(aw)}</b>. Nach <b>${T} Jahren</b> ist sie noch <b>${euro(rw)}</b> wert.</p>`,
      [["Linear, pro Jahr", "€", (aw - rw) / T, 1], ["Arithmetisch: d", "€", d], ["Arithmetisch, 1. Jahr", "€", T * d], ["Arithmetisch, letztes Jahr", "€", d]],
      [`Verteilt wird nur der Verlust: ${zahl(aw)} − ${zahl(rw)} = ${euro(aw - rw)}`, `Linear: ${zahl(aw - rw)} / ${T} = <b>${euro((aw - rw) / T)}</b>`,
        `d = 2 · ${zahl(aw - rw)} / (${T} · ${T + 1}) = <b>${euro(d)}</b>`, `1. Jahr: ${T} · ${zahl(d)} = <b>${euro(T * d)}</b>, letztes Jahr: 1 · ${zahl(d)} = <b>${euro(d)}</b>`],
      "Kontrolle: Alle Jahre zusammen müssen genau den Wertverlust ergeben.");
  },

  // Zuschlagskalkulation vom Material bis zum Preis
  kalkulation() {
    const fm = wuerfeln(200, 900, 50), fl = wuerfeln(200, 800, 50), sek = wuerfeln(20, 80, 10);
    const mgk = wuerfeln(5, 20, 5), fgk = wuerfeln(80, 200, 10), vw = wahl([8, 10, 12]), vt = wahl([5, 6, 8]), gewinn = wahl([10, 15, 20]);
    const mk = fm * (1 + mgk / 100), fk = fl * (1 + fgk / 100) + sek, hk = mk + fk, sk = hk * (1 + (vw + vt) / 100), preis = sk * (1 + gewinn / 100);
    return rechnen(`<p>Kalkuliere ein Lastenrad.</p>${angaben([["Fertigungsmaterial", euro(fm)], ["Fertigungslöhne", euro(fl)], ["Sondereinzelkosten der Fertigung", euro(sek)],
      ["Materialgemeinkosten", `${mgk} %`], ["Fertigungsgemeinkosten", `${fgk} %`], ["Verwaltungsgemeinkosten", `${vw} %`], ["Vertriebsgemeinkosten", `${vt} %`], ["Gewinnaufschlag", `${gewinn} %`]])}`,
    [["Materialkosten", "€", mk, 0.05], ["Fertigungskosten", "€", fk, 0.05], ["Herstellkosten", "€", hk, 0.05], ["Selbstkosten", "€", sk, 0.1], ["Preis", "€", preis, 0.2]],
    [`Materialkosten: ${zahl(fm)} + ${mgk} % davon = <b>${euro(mk)}</b>`, `Fertigungskosten: ${zahl(fl)} + ${fgk} % davon + ${sek} = <b>${euro(fk)}</b>`,
      `Herstellkosten: ${zahl(mk)} + ${zahl(fk)} = <b>${euro(hk)}</b>`, `Selbstkosten: ${zahl(hk)} + ${vw} % + ${vt} %, beides <b>von den Herstellkosten</b> = <b>${euro(sk)}</b>`,
      `Preis: ${zahl(sk)} + ${gewinn} % = <b>${euro(preis)}</b>`], "Mama fährt heute selbst Pizza holen.");
  },

  // Break-even mit Umsatz und Zielgewinn. Der Deckungsbeitrag geht glatt auf.
  breakeven() {
    const db = wahl([5, 8, 10, 20, 25]), kv = wuerfeln(5, 40), p = kv + db, x = wuerfeln(200, 1500, 50), kf = db * x, extra = wuerfeln(100, 600, 50), ziel = db * extra;
    return rechnen(`<p>Eine Firma verkauft Trinkflaschen.</p>${angaben([["Preis", euro(p)], ["Variable Kosten je Stück", euro(kv)], ["Fixkosten", euro(kf)], ["Gewünschter Gewinn", euro(ziel)]])}`,
      [["Deckungsbeitrag je Stück", "€", db], ["Break-even-Menge", "Stück", x], ["Break-even-Umsatz", "€", x * p], ["Menge für den Zielgewinn", "Stück", x + extra]],
      [`db = ${p} − ${kv} = <b>${euro(db)}</b>`, `Menge: ${zahl(kf)} / ${db} = <b>${zahl(x)} Stück</b>`, `Umsatz: ${zahl(x)} · ${p} = <b>${euro(x * p)}</b>`,
        `Zielgewinn: (${zahl(kf)} + ${zahl(ziel)}) / ${db} = <b>${zahl(x + extra)} Stück</b>`], "Kommt eine krumme Zahl heraus, rundest du bei der Menge immer auf. Sonst fehlt noch ein Stück.");
  },

  // Gesamt- und Umsatzkostenverfahren: beide müssen dasselbe Ergebnis liefern
  gkv() {
    const gebaut = wuerfeln(500, 1500, 100), lager = wuerfeln(50, 200, 50), verkauft = gebaut - lager, hk = wuerfeln(20, 60, 5), p = hk + wuerfeln(15, 40, 5), vv = wuerfeln(1000, 4000, 500);
    const ergebnis = verkauft * p - verkauft * hk - vv;
    return rechnen(`<p>Eine Lampenfirma baut mehr, als sie verkauft.</p>${angaben([["Gebaut", `${zahl(gebaut)} Stück`], ["Verkauft", `${zahl(verkauft)} Stück`], ["Preis", euro(p)],
      ["Herstellkosten je Stück", euro(hk)], ["Verwaltung und Vertrieb", euro(vv)]])}`,
    [["Bestandsmehrung", "€", lager * hk], ["Gesamtkosten (GKV)", "€", gebaut * hk + vv], ["Betriebsergebnis", "€", ergebnis]],
    [`Ins Lager gehen ${lager} Stück zu Herstellkosten: ${lager} · ${hk} = <b>${euro(lager * hk)}</b>`, `Gesamtkosten: ${zahl(gebaut)} · ${hk} + ${zahl(vv)} = <b>${euro(gebaut * hk + vv)}</b>`,
      `GKV: ${zahl(verkauft * p)} + ${zahl(lager * hk)} − ${zahl(gebaut * hk + vv)} = <b>${euro(ergebnis)}</b>`, `UKV zur Kontrolle: ${zahl(verkauft * p)} − ${zahl(verkauft * hk)} − ${zahl(vv)} = <b>${euro(ergebnis)}</b>`],
    "Das Lager zählt zu Herstellkosten, nicht zum Preis. Der Gewinn entsteht erst beim Verkauf.");
  },

  // ---------- Block 2: Investition ----------
  // Rentabilität und Amortisation einer Maschine
  statisch() {
    const T = wahl([5, 8, 10]), rw = wuerfeln(0, 2) * 5000, aw = rw + T * wuerfeln(4, 12) * 1000, i = wahl([4, 5, 6]), rendite = wahl([8, 10, 15, 20]), gewinn = Math.round(((aw + rw) / 2) * rendite / 10000) * 100;
    const afa = (aw - rw) / T, kapital = (aw + rw) / 2, zinsen = (kapital * i) / 100, rueck = gewinn + afa;
    return rechnen(`<p>Bewerte eine Verpackungsmaschine.</p>${angaben([["Anschaffung", euro(aw)], ["Restwert", euro(rw)], ["Nutzungsdauer", `${T} Jahre`], ["Kalkulatorischer Zins", `${i} %`], ["Gewinn pro Jahr (nach Zinsen)", euro(gewinn)]])}
      <p>Rechne die Amortisation mit Rückfluss = Gewinn + Abschreibung.</p>`,
    [["Abschreibung pro Jahr", "€", afa], ["Ø gebundenes Kapital", "€", kapital], ["Rentabilität", "%", ((gewinn + zinsen) / kapital) * 100, 0.06], ["Amortisationszeit", "Jahre", aw / rueck, 0.06]],
    [`Abschreibung: (${zahl(aw)} − ${zahl(rw)}) / ${T} = <b>${euro(afa)}</b>`, `Kapital: (${zahl(aw)} + ${zahl(rw)}) / 2 = <b>${euro(kapital)}</b>`,
      `Zinsen: ${i} % davon = ${euro(zinsen)}. Rentabilität: (${zahl(gewinn)} + ${zahl(zinsen)}) / ${zahl(kapital)} = <b>${prozent(((gewinn + zinsen) / kapital) * 100)}</b>`,
      `Amortisation: ${zahl(aw)} / (${zahl(gewinn)} + ${zahl(afa)}) = <b>${zahl(aw / rueck)} Jahre</b>`]);
  },

  // Kapitalwert über drei Jahre mit Restwert
  kapitalwert() {
    const aw = wuerfeln(40, 90, 5) * 1000, i = wahl([5, 6, 8, 10]) / 100, rw = wuerfeln(2, 8) * 1000;
    const ein = [0, 1, 2].map(() => Math.round((aw / 3 + wuerfeln(8, 24) * 1000) / 1000) * 1000), aus = [0, 1, 2].map(() => wuerfeln(6, 14) * 1000);
    const reihe = ein.map((e, t) => e - aus[t] + (t === 2 ? rw : 0)), bar = reihe.map((z, t) => z / (1 + i) ** (t + 1)), kw = bar.reduce((s, x) => s + x, -aw);
    return rechnen(`<p>Eine Druckerei kauft eine Maschine für <b>${euro(aw)}</b>. Nach 3 Jahren bringt der Verkauf <b>${euro(rw)}</b>. Kalkulationszins: <b>${zahl(i * 100)} %</b>.</p>
      <table><thead><tr><th>Jahr</th><th class="rechts">Einzahlungen</th><th class="rechts">Auszahlungen</th></tr></thead><tbody>${ein.map((e, t) => `<tr><td>${t + 1}</td><td class="rechts">${euro(e)}</td><td class="rechts">${euro(aus[t])}</td></tr>`).join("")}</tbody></table>`,
    [["Überschuss Jahr 1", "€", reihe[0]], ["Überschuss Jahr 3 mit Restwert", "€", reihe[2]], ["Kapitalwert", "€", kw, 15, MINUS]],
    [`Zahlungsreihe: −${zahl(aw)} | ${reihe.map((z) => zahl(z)).join(" | ")}`, `Im 3. Jahr kommt der Restwert dazu: ${zahl(ein[2])} − ${zahl(aus[2])} + ${zahl(rw)} = <b>${euro(reihe[2])}</b>`,
      `Abzinsen: ${reihe.map((z, t) => `${zahl(z)} / ${zahl(1 + i)}<sup>${t + 1}</sup> = ${zahl(bar[t])}`).join("; ")}`, `Kapitalwert: ${bar.map((b) => zahl(b)).join(" + ")} − ${zahl(aw)} = <b>${euro(kw)}</b>`],
    `<b>Antwortsatz:</b> Der Kapitalwert ist ${kw > 0 ? "größer als null, die Maschine lohnt sich" : "kleiner als null, die Maschine lohnt sich nicht"}.`);
  },

  // ---------- Block 3: Kennzahlen und Preise ----------
  // Liquidität 1. und 2. Grades, Working Capital
  liquiditaet() {
    const fk = wuerfeln(100, 400, 50) * 1000, bank = fk * wahl([0.2, 0.3, 0.4, 0.5]), ford = fk * wahl([0.5, 0.6, 0.75, 0.9]), vorrat = wuerfeln(50, 200, 10) * 1000;
    const l1 = (bank / fk) * 100, l2 = ((bank + ford) / fk) * 100;
    return rechnen(`<p>Kann dieser Betrieb seine Rechnungen bezahlen?</p>${angaben([["Kasse und Bank", euro(bank)], ["Kurzfristige Forderungen", euro(ford)], ["Vorräte", euro(vorrat)], ["Kurzfristige Verbindlichkeiten", euro(fk)]])}`,
      [["Liquidität 1. Grades", "%", l1, 0.1], ["Liquidität 2. Grades", "%", l2, 0.1], ["Working Capital", "€", bank + ford + vorrat - fk, 1, MINUS]],
      [`1. Grad: ${zahl(bank)} / ${zahl(fk)} = <b>${prozent(l1)}</b>`, `2. Grad: (${zahl(bank)} + ${zahl(ford)}) / ${zahl(fk)} = <b>${prozent(l2)}</b>`,
        `Working Capital: (${zahl(bank)} + ${zahl(ford)} + ${zahl(vorrat)}) − ${zahl(fk)} = <b>${euro(bank + ford + vorrat - fk)}</b>`],
      l2 >= 100 ? "Der 2. Grad liegt bei mindestens 100 %: Zahlen die Kunden, reicht das Geld." : "Der 2. Grad liegt unter 100 %: Selbst wenn alle Kunden zahlen, reicht es nicht. Es müssten Vorräte verkauft werden.");
  },

  // Vom Jahresüberschuss zu EBIT und EBITDA, dann drei Renditen
  renditen() {
    const ju = wuerfeln(60, 200, 10), st = wuerfeln(20, 70, 5), zi = wuerfeln(10, 50, 5), ab = wuerfeln(30, 120, 10), ek = wuerfeln(800, 2000, 100), fk = wuerfeln(500, 2500, 100), um = wuerfeln(3000, 6000, 250);
    const ebt = ju + st, ebit = ebt + zi;
    return rechnen(`<p>Alle Zahlen in Tausend Euro.</p>${angaben([["Jahresüberschuss", zahl(ju)], ["Steuern", zahl(st)], ["Zinsen", zahl(zi)], ["Abschreibungen", zahl(ab)], ["Eigenkapital", zahl(ek)], ["Fremdkapital", zahl(fk)], ["Umsatz", zahl(um)]])}
      <p>Nimm für die ROE den Jahresüberschuss und für die ROS das EBT.</p>`,
    [["EBIT", "T€", ebit], ["EBITDA", "T€", ebit + ab], ["ROE", "%", (ju / ek) * 100, 0.06], ["ROA", "%", (ebit / (ek + fk)) * 100, 0.06], ["ROS", "%", (ebt / um) * 100, 0.06]],
    [`EBIT: ${ju} + ${st} + ${zi} = <b>${ebit}</b>`, `EBITDA: ${ebit} + ${ab} = <b>${ebit + ab}</b>`, `ROE: ${ju} / ${zahl(ek)} = <b>${prozent((ju / ek) * 100)}</b>`,
      `ROA: ${ebit} / (${zahl(ek)} + ${zahl(fk)}) = <b>${prozent((ebit / (ek + fk)) * 100)}</b>`, `ROS: ${ebt} / ${zahl(um)} = <b>${prozent((ebt / um) * 100)}</b>`],
    "Gesamtkapital ist Eigenkapital plus Fremdkapital. Das wird gern vergessen.");
  },

  // Elastizität aus einer Preisänderung und Wirkung auf den Umsatz
  elastizitaet() {
    const p1 = wahl([10, 20, 40]), dp = wahl([5, 10, 20]), x1 = wuerfeln(200, 1000, 100), e = wahl([0.2, 0.5, 1.5, 2, 3]), dx = -dp * e;
    const p2 = p1 * (1 + dp / 100), x2 = x1 * (1 + dx / 100);
    return rechnen(`<p>Eine Agentur erhöht den Preis für eine Stadtführung von <b>${euro(p1)}</b> auf <b>${euro(p2)}</b>. Die Zahl der Karten sinkt von <b>${zahl(x1)}</b> auf <b>${zahl(x2)}</b> im Monat.</p>`,
      [["Preisänderung", "%", dp], ["Mengenänderung", "%", dx, 0.1, MINUS], ["Elastizität (ohne Minus)", "", e, 0.02], ["Umsatz vorher", "€", p1 * x1], ["Umsatz nachher", "€", p2 * x2, 0.5]],
      [`Preis: ${zahl(p2 - p1)} / ${p1} = <b>+${dp} %</b>`, `Menge: ${zahl(x2 - x1)} / ${zahl(x1)} = <b>${zahl(dx)} %</b>`, `Elastizität: ${zahl(-dx)} / ${dp} = <b>${zahl(e)}</b>`,
        `Umsatz: ${zahl(p1 * x1)} vorher, ${zahl(p2 * x2)} nachher`],
      `Die Nachfrage ist <b>${e > 1 ? "elastisch" : "unelastisch"}</b>. ${e > 1 ? "Teurer werden kostet hier Umsatz." : "Teurer werden bringt hier mehr Umsatz."} Geteilt wird immer durch den <b>alten</b> Wert.`);
  },

  // Gewinnmaximum im Monopol. Die Menge wird vorgegeben, damit alles glatt aufgeht.
  cournot() {
    const b = wahl([0.1, 0.2, 0.5, 1, 2]), x = wuerfeln(4, 20) * (b < 1 ? 50 : 10), kv = wuerfeln(10, 60, 5), a = kv + 2 * b * x, kf = Math.round((b * x * x * wahl([0.2, 0.4, 0.6])) / 100) * 100, p = a - b * x;
    const G = p * x - kf - kv * x;
    return rechnen(`<p>Ein Monopolist hat diese Funktionen. Bestimme das Gewinnmaximum.</p><p class="formel">p(x) = ${zahl(a)} − ${zahl(b)}x</p><p class="formel">K(x) = ${zahl(kf)} + ${kv}x</p>`,
      [["Menge", "Stück", x], ["Preis", "€", p], ["Umsatz", "€", p * x], ["Gewinn", "€", G]],
      [`U(x) = ${zahl(a)}x − ${zahl(b)}x². Abgeleitet: U′ = ${zahl(a)} − ${zahl(2 * b)}x`, `K′ = ${kv}`, `Gleichsetzen: ${zahl(a)} − ${zahl(2 * b)}x = ${kv}, also x = ${zahl(a - kv)} / ${zahl(2 * b)} = <b>${zahl(x)}</b>`,
        `Preis: ${zahl(a)} − ${zahl(b)} · ${zahl(x)} = <b>${euro(p)}</b>`, `Umsatz: ${zahl(p)} · ${zahl(x)} = <b>${euro(p * x)}</b>`, `Gewinn: ${zahl(p * x)} − (${zahl(kf)} + ${kv} · ${zahl(x)}) = <b>${euro(G)}</b>`],
      "Den Preis holst du aus der Preis-Absatz-Funktion, nicht aus U′.");
  },

  // ---------- Block 4: Bilanz und Leverage ----------
  // Drei Geschäftsvorfälle, gefragt ist die Wirkung auf Gewinn, Eigenkapital und Bilanzsumme
  vorfaelle() {
    const wert = wuerfeln(20, 60, 5) * 1000, plus = wuerfeln(5, 25, 5) * 1000, rueck = wuerfeln(5, 30, 5) * 1000, kredit = wuerfeln(20, 80, 10) * 1000;
    return rechnen(`<p>In einer Firma passieren drei Dinge. Steuern spielen keine Rolle. Wenn etwas sinkt, setz mit ± ein Minus davor.</p><ol><li>Fertige Möbel, die mit ${euro(wert)} im Lager stehen, werden für ${euro(wert + plus)} bar verkauft.</li>
      <li>Für Pensionen werden ${euro(rueck)} zurückgestellt.</li><li>Ein Kredit über ${euro(kredit)} wird per Überweisung getilgt.</li></ol>`,
    [["Betriebsergebnis", "€", plus - rueck, 1, MINUS], ["Eigenkapital", "€", plus - rueck, 1, MINUS], ["Fremdkapital", "€", rueck - kredit, 1, MINUS], ["Bilanzsumme", "€", plus - kredit, 1, MINUS]],
    [`Verkauf: Kasse +${zahl(wert + plus)}, Vorräte −${zahl(wert)}, Gewinn <b>+${zahl(plus)}</b>`, `Rückstellung: Fremdkapital +${zahl(rueck)}, Gewinn <b>−${zahl(rueck)}</b>`, `Tilgung: Bank −${zahl(kredit)}, Fremdkapital −${zahl(kredit)}, <b>kein</b> Gewinn`,
      `Zusammen: Ergebnis und Eigenkapital ${zahl(plus - rueck)}, Fremdkapital ${zahl(rueck - kredit)}, Bilanzsumme ${zahl(plus - kredit)}`],
    "Kontrolle: Die Änderung von Eigen- und Fremdkapital zusammen muss die Änderung der Bilanzsumme ergeben.");
  },

  // Leverage-Effekt mit Formel und Kontrolle in Euro
  leverage() {
    const ek = wuerfeln(200, 800, 100) * 1000, hebel = wahl([0.5, 1, 1.5, 2, 3]), fk = ek * hebel, rfk = wahl([3, 4, 5, 6]), rgk = rfk + wahl([-2, 2, 3, 4, 5]);
    const rek = rgk + (rgk - rfk) * hebel;
    return rechnen(`<p>Berechne die Eigenkapitalrendite vor Steuern.</p>${angaben([["Eigenkapital", euro(ek)], ["Fremdkapital", euro(fk)], ["Gesamtkapitalrendite", `${rgk} %`], ["Zins für Fremdkapital", `${rfk} %`]])}`,
      [["Verschuldungsgrad FK / EK", "", hebel], ["Eigenkapitalrendite", "%", rek, 0.02, MINUS]],
      [`FK / EK = ${zahl(fk)} / ${zahl(ek)} = <b>${zahl(hebel)}</b>`, `${rgk} + (${rgk} − ${rfk}) · ${zahl(hebel)} = <b>${prozent(rek)}</b>`,
        `Kontrolle in Euro: ${euro(((ek + fk) * rgk) / 100)} verdient, ${euro((fk * rfk) / 100)} Zinsen, bleiben ${euro(((ek + fk) * rgk - fk * rfk) / 100)} auf ${euro(ek)}`],
      rgk > rfk ? "Der Hebel hilft, weil das geliehene Geld mehr verdient, als es kostet." : "Der Hebel schadet, weil das geliehene Geld mehr kostet, als es verdient.");
  },

  // ---------- Block 5: Planspiel ----------
  // Lohnt sich mehr Instandhaltung? Vergleich Zusatzkosten gegen Zusatzgewinn
  instandhaltung() {
    const norm = wahl([10000, 12000, 16000, 20000]), v1 = wahl([80, 85, 90]), v2 = v1 + wahl([4, 5, 6]), k1 = wahl([0.6, 0.8, 1]), k2 = runden(k1 + wahl([0.2, 0.5, 1, 1.5]), 1), g = wahl([100, 150, 200, 400]);
    const m1 = (norm * v1) / 100, m2 = (norm * v2) / 100, mehrG = (m2 - m1) * g, mehrK = Math.round((k2 - k1) * 1e6);
    return rechnen(`<p>Eine Anlage schafft normal <b>${zahl(norm)} Geräte</b>. Alles wird gebaut und verkauft. Bisher bleiben ${euro(g)} Gewinn je Gerät.</p>
      ${angaben([["Jetzt", `${zahl(k1)} Mio. € für ${v1} % Verfügbarkeit`], ["Plan", `${zahl(k2)} Mio. € für ${v2} % Verfügbarkeit`]])}`,
    [["Instandhaltung je Stück jetzt", "€", (k1 * 1e6) / m1, 0.06], ["Instandhaltung je Stück im Plan", "€", (k2 * 1e6) / m2, 0.06], ["Zusätzliche Geräte", "Stück", m2 - m1]],
    [`Jetzt: ${zahl(norm)} · ${zahl(v1 / 100)} = ${zahl(m1)} Geräte. ${zahl(k1 * 1e6)} / ${zahl(m1)} = <b>${euro((k1 * 1e6) / m1)}</b>`, `Plan: ${zahl(m2)} Geräte. ${zahl(k2 * 1e6)} / ${zahl(m2)} = <b>${euro((k2 * 1e6) / m2)}</b>`,
      `Mehr Geräte: <b>${zahl(m2 - m1)}</b>. Sie bringen etwa ${zahl(m2 - m1)} · ${g} = ${euro(mehrG)}, die Wartung kostet ${euro(mehrK)} mehr`],
    `<b>Beurteilung:</b> ${mehrG > mehrK ? "Lohnt sich, der zusätzliche Gewinn ist höher." : "Lohnt sich nicht, die Wartung kostet mehr, als die Geräte bringen."} Das ist eine einfache Überschlagsrechnung mit dem heutigen Gewinn je Gerät.`);
  },

  // Kapazitätskette mit allen drei Faktoren
  kapazitaet() {
    const n = wuerfeln(2, 6), norm = 14000, v = wahl([90, 95, 98, 100]), r = wahl([1, 1.05, 1.1]), kap1 = (n * norm * v) / 100, kap2 = kap1 * r;
    return rechnen(`<p>Du hast <b>${n} Anlagen</b> mit je <b>${zahl(norm)}</b> Einheiten Normalkapazität. Verfügbarkeit <b>${v} %</b>, Rationalisierungsindex <b>${zahl(r)}</b>. Wie viel geht mit und ohne Überstunden (höchstens + 10 %)?</p>`,
      [["Nach Instandhaltung", "Einheiten", kap1, 1], ["Nach Rationalisierung", "Einheiten", kap2, 1], ["Mit vollen Überstunden", "Einheiten", kap2 * 1.1, 1.5]],
      [`${n} · ${zahl(norm)} · ${zahl(v / 100)} = <b>${zahl(kap1)}</b>`, `${zahl(kap1)} · ${zahl(r)} = <b>${zahl(kap2)}</b>`, `${zahl(kap2)} · 1,1 = <b>${zahl(kap2 * 1.1)}</b>`], "Überstunden kosten sofort 2,5 Mio. €, auch wenn du nur ein Gerät mehr brauchst.");
  },

  // Personalbedarf aus Menge und tatsächlicher Produktivität
  personal() {
    const i1 = wahl([1.02, 1.04, 1.06, 1.1]), i2 = wahl([1, 1.05]), prod = 50 * i1 * i2, leute = wuerfeln(600, 1200, 20), menge = Math.round(leute * prod), da = leute + wuerfeln(-80, 80, 20);
    const bedarf = Math.ceil(runden(menge / prod, 4));
    return rechnen(`<p>Du willst <b>${zahl(menge)} Geräte</b> bauen. Eine Person schafft normal 50 Geräte. Produktivitätsindex I = <b>${zahl(i1)}</b>, Index II = <b>${zahl(i2)}</b>. Zurzeit sind <b>${zahl(da)}</b> Leute einsetzbar.</p>`,
      [["Tatsächliche Produktivität", "Geräte", prod, 0.02], ["Personalbedarf", "Leute", bedarf, 1], ["Einstellen (+) oder entlassen (−)", "Leute", bedarf - da, 1, MINUS]],
      [`50 · ${zahl(i1)} · ${zahl(i2)} = <b>${zahl(prod)}</b>`, `${zahl(menge)} / ${zahl(prod)} = <b>${zahl(bedarf)}</b> (aufgerundet)`, `${zahl(bedarf)} − ${zahl(da)} = <b>${zahl(bedarf - da)}</b>`],
      "Im Spiel musst du zusätzlich an Fehlzeiten und Kündigungen denken.");
  },

  // Umsatzrendite, Eigenkapitalrendite mit Vorperiode, Unternehmenswert
  planspiel() {
    const um = wuerfeln(110, 180, 5), be = wuerfeln(5, 18), pu = runden(be * 0.5 + wahl([0, 0.5, 1])), ekAlt = wuerfeln(35, 55), kurs = wuerfeln(90, 260, 5);
    return rechnen(`<p>Auszug aus deinem Geschäftsbericht:</p>${angaben([["Umsatz", `${um} Mio. €`], ["Betriebsergebnis", `${be} Mio. €`], ["Periodenüberschuss", `${zahl(pu)} Mio. €`], ["Eigenkapital Vorperiode", `${ekAlt} Mio. €`],
      ["Eigenkapital jetzt", `${zahl(ekAlt + pu)} Mio. €`], ["Aktienkurs", euro(kurs)]])}<p>Die Zahl der Aktien musst du wissen.</p>`,
    [["Umsatzrendite", "%", (be / um) * 100, 0.06], ["Eigenkapitalrendite", "%", (pu / ekAlt) * 100, 0.06], ["Unternehmenswert", "Mio. €", kurs / 2]],
    [`${be} / ${um} = <b>${prozent((be / um) * 100)}</b>`, `${zahl(pu)} / ${ekAlt} = <b>${prozent((pu / ekAlt) * 100)}</b>, mit dem Eigenkapital der <b>Vorperiode</b>`, `${kurs} · 500.000 = <b>${zahl(kurs / 2)} Mio. €</b>`]);
  },

  // 80/20-Zahlungsziel über zwei Perioden
  zahlungsziel() {
    const alt = wuerfeln(80, 140, 5), neu = wuerfeln(100, 180, 5), gross = wuerfeln(5, 20, 5);
    return rechnen(`<p>Umsatz mit normalen Kunden: Vorperiode <b>${alt} Mio. €</b>, jetzt <b>${neu} Mio. €</b>. Dazu kommt jetzt ein Großabnehmer mit <b>${gross} Mio. €</b>.</p>`,
      [["Einzahlungen jetzt", "Mio. €", neu * 0.8 + alt * 0.2 + gross, 0.02], ["Forderungen am Ende", "Mio. €", neu * 0.2, 0.02]],
      [`Jetzt: 80 % von ${neu} + 20 % von ${alt} + ${gross} = ${zahl(neu * 0.8)} + ${zahl(alt * 0.2)} + ${gross} = <b>${zahl(neu * 0.8 + alt * 0.2 + gross)} Mio. €</b>`, `Forderungen: 20 % von ${neu} = <b>${zahl(neu * 0.2)} Mio. €</b>`],
      "Der Großabnehmer zahlt sofort alles, von ihm bleibt keine Forderung.");
  },

  // ---------- Block 6: Strategie ----------
  // Relativer Marktanteil und Feld in der BCG-Matrix (Grenze: 1 und 10 % Wachstum)
  marktanteil() {
    const eigen = wuerfeln(8, 40, 2), rest = wahl([11, 15, 21, 25, 31]), w = wahl([2, 3, 14, 18]), relativ = eigen / rest;
    const feld = w >= 10 ? (relativ > 1 ? "Star" : "Question Mark") : relativ > 1 ? "Cash Cow" : "Poor Dog";
    return rechnen(`<p>Dein Produkt hat <b>${eigen} %</b> Marktanteil, der stärkste Konkurrent <b>${rest} %</b>. Der Markt wächst um <b>${w} %</b> im Jahr. Nimm 10 % als Grenze für hohes Wachstum.</p><p>Welches Feld ist es? 1 = Question Mark, 2 = Star, 3 = Cash Cow, 4 = Poor Dog</p>`,
      [["Relativer Marktanteil", "", relativ, 0.02], ["Nummer des Feldes", "", ["Question Mark", "Star", "Cash Cow", "Poor Dog"].indexOf(feld) + 1]],
      [`${eigen} / ${rest} = <b>${zahl(relativ)}</b>, also ${relativ > 1 ? "größer als 1: Du bist Marktführer" : "kleiner als 1: Ein anderer ist größer"}`, `Wachstum ${w} % ist ${w >= 10 ? "hoch" : "niedrig"}. Zusammen: <b>${feld}</b>`],
      "Die Grenze beim Wachstum wird in der Aufgabe vorgegeben oder von dir festgelegt. Beim Anteil ist 1 die natürliche Grenze.");
  },

  // ---------- Block 7: Vertiefung ----------
  // Produktionsprogramm mit einem Engpass und zwei Produkten
  engpass() {
    const tA = wahl([4, 5, 8]), tB = wahl([10, 12, 15]), rA = wahl([3, 4, 5]), rB = rA + wahl([-1, 1]), dA = tA * rA, dB = tB * rB, kA = wuerfeln(10, 40, 5), kB = wuerfeln(20, 50, 5), maxA = wuerfeln(200, 500, 50), maxB = wuerfeln(100, 300, 50);
    const zuerstA = rA > rB, [t1, m1, t2, m2] = zuerstA ? [tA, maxA, tB, maxB] : [tB, maxB, tA, maxA];
    // Die Zeit reicht für das beste Produkt ganz und für das zweite nur zur Hälfte
    const x2 = m2 / 2, zeit = t1 * m1 + t2 * x2, xA = zuerstA ? m1 : x2, xB = zuerstA ? x2 : m1;
    return rechnen(`<p>Auf einer Maschine laufen zwei Produkte. Sie hat nur <b>${zahl(zeit)} Minuten</b> Zeit.</p><table><thead><tr><th></th><th class="rechts">A</th><th class="rechts">B</th></tr></thead><tbody>
      <tr><td>Preis</td><td class="rechts">${euro(kA + dA)}</td><td class="rechts">${euro(kB + dB)}</td></tr><tr><td>Variable Kosten</td><td class="rechts">${euro(kA)}</td><td class="rechts">${euro(kB)}</td></tr>
      <tr><td>Minuten je Stück</td><td class="rechts">${tA}</td><td class="rechts">${tB}</td></tr><tr><td>Höchstens verkaufbar</td><td class="rechts">${maxA}</td><td class="rechts">${maxB}</td></tr></tbody></table>`,
    [["Deckungsbeitrag A pro Minute", "€", rA], ["Deckungsbeitrag B pro Minute", "€", rB], ["Menge A", "Stück", xA], ["Menge B", "Stück", xB], ["Deckungsbeitrag gesamt", "€", xA * dA + xB * dB]],
    [`A: ${euro(dA)} / ${tA} min = <b>${euro(rA)}</b>. B: ${euro(dB)} / ${tB} min = <b>${euro(rB)}</b>`, `Zuerst <b>${zuerstA ? "A" : "B"}</b> voll: ${m1} · ${t1} = ${zahl(m1 * t1)} Minuten`,
      `Rest: ${zahl(zeit - m1 * t1)} Minuten / ${t2} = <b>${zahl(x2)} Stück ${zuerstA ? "B" : "A"}</b>`, `Gesamt: ${zahl(xA)} · ${dA} + ${zahl(xB)} · ${dB} = <b>${euro(xA * dA + xB * dB)}</b>`],
    "Schau nicht auf den Deckungsbeitrag je Stück. Knapp ist die Minute.");
  },

  // Maschinenstundensatz und Kosten eines Teils
  maschine() {
    const T = wahl([5, 8, 10]), rw = wuerfeln(0, 2) * 10000, aw = rw + T * wuerfeln(10, 30, 2) * 1000, i = wahl([5, 6, 8]), qm = wuerfeln(20, 60, 10), miete = wahl([8, 10, 12]), std = wahl([1200, 1500, 1600, 2000]), strom = wuerfeln(3, 9), wart = wuerfeln(2, 8) * 1000, min = wahl([6, 12, 15, 30]);
    const afa = (aw - rw) / T, zins = (((aw + rw) / 2) * i) / 100, raum = qm * miete * 12, energie = strom * std, summe = afa + zins + raum + energie + wart, satz = summe / std;
    return rechnen(`<p>Berechne den Maschinenstundensatz.</p>${angaben([["Anschaffung / Restwert", `${euro(aw)} / ${euro(rw)}`], ["Nutzungsdauer", `${T} Jahre`], ["Zinssatz", `${i} %`], ["Raum", `${qm} m² zu ${euro(miete)} <b>im Monat</b>`],
      ["Strom", `${euro(strom)} je Stunde`], ["Wartung", `${euro(wart)} im Jahr`], ["Laufzeit", `${zahl(std)} Stunden im Jahr`]])}<p>Ein Teil braucht <b>${min} Minuten</b>.</p>`,
    [["Abschreibung im Jahr", "€", afa], ["Zinsen im Jahr", "€", zins], ["Raumkosten im Jahr", "€", raum], ["Kosten je Stunde", "€", satz, 0.03], ["Maschinenkosten je Teil", "€", (satz * min) / 60, 0.03]],
    [`Abschreibung: (${zahl(aw)} − ${zahl(rw)}) / ${T} = <b>${euro(afa)}</b>`, `Zinsen: (${zahl(aw)} + ${zahl(rw)}) / 2 · ${i} % = <b>${euro(zins)}</b>`, `Raum: ${qm} · ${miete} · 12 = <b>${euro(raum)}</b>`,
      `Summe mit Strom (${euro(energie)}) und Wartung: ${euro(summe)}. Geteilt durch ${zahl(std)} = <b>${euro(satz)}</b>`, `Je Teil: ${zahl(satz)} · ${min} / 60 = <b>${euro((satz * min) / 60)}</b>`]);
  },

  // Kapitalwert bei unendlich langer Zahlung
  ewigerente() {
    const i = wahl([4, 5, 8, 10]), z = wuerfeln(2, 20) * 1000, bar = z / (i / 100), ak = bar + wahl([-20000, -10000, 10000]);
    return rechnen(`<p>Ein Stellplatz kostet <b>${euro(ak)}</b> und bringt auf unbegrenzte Zeit <b>${euro(z)}</b> im Jahr. Kalkulationszins <b>${i} %</b>.</p>`,
      [["Barwert der Zahlungen", "€", bar], ["Kapitalwert", "€", bar - ak, 1, MINUS]], [`${zahl(z)} / ${zahl(i / 100)} = <b>${euro(bar)}</b>`, `${zahl(bar)} − ${zahl(ak)} = <b>${euro(bar - ak)}</b>`],
      bar > ak ? "Der Kapitalwert ist positiv, der Kauf lohnt sich." : "Der Kapitalwert ist negativ, der Kauf lohnt sich nicht.");
  },

  // Kritische Menge: Kapitalwert null setzen, mit gegebenem Barwertfaktor
  kritisch() {
    const [n, i, bwf] = wahl([[5, 6, 4.2124], [8, 5, 6.4632], [10, 8, 6.7101], [6, 10, 4.3553]]), aw = wuerfeln(50, 200, 10) * 1000, db = wahl([2, 4, 5, 8]), fix = wuerfeln(5, 20) * 1000;
    const ueber = aw / bwf, menge = Math.ceil((ueber + fix) / db);
    return rechnen(`<p>Ein Automat kostet <b>${euro(aw)}</b> und läuft <b>${n} Jahre</b> ohne Restwert. Jedes verkaufte Getränk bringt <b>${euro(db)}</b> über den variablen Kosten, dazu kommen <b>${euro(fix)}</b> feste Auszahlungen im Jahr. Zins ${i} %, Barwertfaktor <b>${zahl(bwf, 4)}</b>. Ab welcher Menge pro Jahr lohnt er sich?</p>`,
      [["Nötiger Überschuss im Jahr", "€", ueber, 2], ["Kritische Menge im Jahr", "Stück", menge, 3]],
      [`Kapitalwert = 0: Überschuss · ${zahl(bwf, 4)} = ${zahl(aw)}, also ${zahl(aw)} / ${zahl(bwf, 4)} = <b>${euro(ueber)}</b>`, `Menge: (${zahl(ueber)} + ${zahl(fix)}) / ${db} = <b>${zahl(menge)} Stück</b> (aufgerundet)`],
      "Es ist die Break-even-Rechnung, nur mit Zinsen.");
  },
};
