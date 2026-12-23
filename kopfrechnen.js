// PaukBär – kleine Kopfrechnungen mit immer neuen Zahlen (zurzeit für das Fach BPM / MSIM).
// Regel von Nils: Hier kommt nur hinein, was ohne Taschenrechner und ohne Blatt geht.
// Deshalb: runde Zahlen, höchstens zwei Ergebnisse, höchstens zwei Rechenschritte je Ergebnis.
// Der Name der Funktion (z. B. "breakeven") steht in den Dateien unter data/ im Feld "name" bei "typ": "kopf".
// Alle Zahlen und Geschichten sind selbst erfunden.

// ---------- Hilfsfunktionen ----------
// Ein zufälliger Eintrag aus einer Liste. Listen statt Zufallsbereiche, damit nie krumme Zahlen entstehen.
const wahl = (liste) => liste[Math.floor(Math.random() * liste.length)];
// Zahl in deutscher Schreibweise, z. B. 1.500 oder 0,5
const zahl = (x) => x.toLocaleString("de-DE", { maximumFractionDigits: 2 });
const euro = (x) => `${zahl(x)}\u00a0€`;
// Baut die Aufgabe. felder: Liste aus [Name, Einheit, Ergebnis]
const kopf = (frage, felder, loesung) => ({
  typ: "rechnen",
  frage: `<p class="leise">🧠 Kopfrechnen</p><p>${frage}</p>`,
  felder: felder.map(([name, einheit, ergebnis]) => ({ name, einheit, ergebnis: Number(ergebnis.toFixed(2)) })), // toFixed gegen Rundungsreste wie 0,30000000000000004
  loesung: `<p>${loesung}</p>`,
});

export const KOPFRECHNUNGEN = {
  // ---------- Grundlagen der BWL ----------
  // Liquidität: Die Schulden sind immer 100, damit die Prozente direkt ablesbar sind
  liquiditaet() {
    const geld = wahl([10, 20, 30, 40]), forderungen = wahl([30, 40, 50, 60, 70]);
    return kopf(`Kasse und Bank: <b>${geld}.000 €</b>. Kurzfristige Forderungen: <b>${forderungen}.000 €</b>. Kurzfristige Schulden: <b>100.000 €</b>.`,
      [["Liquidität 1. Grades", "%", geld], ["Liquidität 2. Grades", "%", geld + forderungen]],
      `1. Grad: nur das Geld, ${geld} von 100 = <b>${geld} %</b>. 2. Grad: Geld und Forderungen, ${geld} + ${forderungen} = <b>${geld + forderungen} %</b>.`);
  },
  // Vom Jahresüberschuss hoch zu EBIT und EBITDA
  ebit() {
    const ju = wahl([50, 60, 80, 100]), steuern = wahl([20, 30]), zinsen = wahl([10, 20]), afa = wahl([10, 20, 30]), ebit = ju + steuern + zinsen;
    return kopf(`In Tausend Euro: Jahresüberschuss <b>${ju}</b>, Steuern <b>${steuern}</b>, Zinsen <b>${zinsen}</b>, Abschreibungen <b>${afa}</b>.`,
      [["EBIT", "T€", ebit], ["EBITDA", "T€", ebit + afa]],
      `EBIT: ${ju} + ${steuern} + ${zinsen} = <b>${ebit}</b>. Für das EBITDA kommen die Abschreibungen dazu: ${ebit} + ${afa} = <b>${ebit + afa}</b>.`);
  },

  // ---------- Strategie, Marketing und Preise ----------
  // Relativer Marktanteil für die BCG-Matrix
  marktanteil() {
    const [eigen, rest] = wahl([[30, 15], [40, 20], [10, 20], [15, 30], [30, 10], [20, 40], [45, 15]]), relativ = eigen / rest;
    return kopf(`Dein Marktanteil ist <b>${eigen} %</b>, der stärkste Konkurrent hat <b>${rest} %</b>. Wie groß ist dein relativer Marktanteil?`,
      [["Relativer Marktanteil", "", relativ]],
      `${eigen} / ${rest} = <b>${zahl(relativ)}</b>. ${relativ > 1 ? "Über 1: Du bist Marktführer." : "Unter 1: Jemand ist größer als du."}`);
  },
  // Elastizität aus zwei glatten Prozentzahlen
  elastizitaet() {
    const dp = wahl([5, 10, 20]), e = wahl([0.5, 2, 3]), dx = dp * e;
    return kopf(`Der Preis steigt um <b>${dp} %</b>, die Menge sinkt um <b>${zahl(dx)} %</b>. Wie groß ist die Elastizität (ohne Minus)?`,
      [["Elastizität", "", e]],
      `Menge durch Preis: ${zahl(dx)} / ${dp} = <b>${zahl(e)}</b>. ${e > 1 ? "Größer als 1: elastisch, die Kunden reagieren stark." : "Kleiner als 1: unelastisch, die Kunden reagieren schwach."}`);
  },
  // Cournot mit der einfachsten Geraden p = a − x, dann ist die Menge die halbe Differenz
  cournot() {
    const kv = wahl([10, 20, 30]), x = wahl([10, 20, 30, 40]), a = kv + 2 * x;
    return kopf(`Monopolist mit <b>p = ${a} − x</b>. Jedes Stück kostet <b>${euro(kv)}</b>. Der Grenzumsatz ist ${a} − 2x. Welche Menge und welcher Preis bringen am meisten Gewinn?`,
      [["Menge", "Stück", x], ["Preis", "€", a - x]],
      `Grenzumsatz = Grenzkosten: ${a} − 2x = ${kv}, also 2x = ${a - kv} und x = <b>${x}</b>. Preis: ${a} − ${x} = <b>${a - x} €</b>.`);
  },

  // ---------- Investition ----------
  // Amortisationszeit
  amortisation() {
    const jahre = wahl([2, 3, 4, 5]), rueck = wahl([10, 20, 30]) * 1000;
    return kopf(`Eine Maschine kostet <b>${euro(jahre * rueck)}</b> und bringt jedes Jahr <b>${euro(rueck)}</b> zurück. Wann ist das Geld wieder da?`,
      [["Amortisationszeit", "Jahre", jahre]], `${zahl(jahre * rueck)} / ${zahl(rueck)} = <b>${jahre} Jahre</b>.`);
  },
  // Ein Jahr abzinsen, rückwärts gebaut, damit es glatt aufgeht
  abzinsen() {
    const heute = wahl([100, 200, 300, 500, 1000]), i = wahl([10, 20]), spaeter = Math.round(heute * (1 + i / 100));
    return kopf(`Du bekommst in <b>einem Jahr ${euro(spaeter)}</b>. Der Zins ist <b>${i} %</b>. Was ist das heute wert?`,
      [["Barwert", "€", heute]], `${zahl(spaeter)} / ${zahl(1 + i / 100)} = <b>${euro(heute)}</b>. Probe: ${zahl(heute)} plus ${i} % sind ${euro(spaeter)}.`);
  },
  // Barwert einer ewigen Rente
  ewigerente() {
    const i = wahl([5, 10]), bar = wahl([10, 20, 40, 100]) * 1000, rate = (bar * i) / 100;
    return kopf(`Ein Stellplatz bringt für immer <b>${euro(rate)}</b> im Jahr. Der Zins ist <b>${i} %</b>. Was ist das heute wert?`,
      [["Barwert", "€", bar]], `${zahl(rate)} / ${zahl(i / 100)} = <b>${euro(bar)}</b>. Im Kopf: bei ${i} % einfach mal ${100 / i}.`);
  },

  // ---------- Kosten- und Leistungsrechnung ----------
  // Verbrauch nach FIFO und LIFO mit zwei kleinen Lieferungen
  fifo() {
    const alt = wahl([2, 3, 4]), neu = alt + wahl([1, 2]);
    return kopf(`Im Lager: <b>10 kg zu ${euro(alt)}</b>. Neu dazu: <b>10 kg zu ${euro(neu)}</b>. Verbraucht werden <b>10 kg</b>. Was kostet der Verbrauch?`,
      [["Nach FIFO", "€", 10 * alt], ["Nach LIFO", "€", 10 * neu]],
      `FIFO nimmt das Alte: 10 · ${alt} = <b>${10 * alt} €</b>. LIFO nimmt das Neue: 10 · ${neu} = <b>${10 * neu} €</b>.`);
  },
  // Lineare Abschreibung
  abschreibung() {
    const T = wahl([4, 5, 10]), afa = wahl([1, 2, 5]) * 1000, rest = wahl([0, 5000, 10000]);
    return kopf(`Eine Maschine kostet <b>${euro(T * afa + rest)}</b>. Nach <b>${T} Jahren</b> ist sie noch <b>${euro(rest)}</b> wert. Wie hoch ist die lineare Abschreibung im Jahr?`,
      [["Abschreibung", "€", afa]], `Verloren gehen ${euro(T * afa)}. Verteilt auf ${T} Jahre: <b>${euro(afa)}</b>.`);
  },
  // Der erste Schritt der Zuschlagskalkulation
  zuschlag() {
    const material = wahl([100, 200, 300, 400]), satz = wahl([5, 10, 20]), dazu = (material * satz) / 100;
    return kopf(`Fertigungsmaterial: <b>${euro(material)}</b>. Materialgemeinkosten: <b>${satz} %</b>. Wie hoch sind die Materialkosten?`,
      [["Materialkosten", "€", material + dazu]], `${satz} % von ${material} sind ${dazu}. ${material} + ${dazu} = <b>${euro(material + dazu)}</b>.`);
  },
  // Bestandsmehrung beim Gesamtkostenverfahren
  bestand() {
    const lager = wahl([10, 20, 30]), hk = wahl([5, 10, 20]);
    return kopf(`Gebaut: <b>100 Stühle</b>. Verkauft: <b>${100 - lager}</b>. Herstellkosten: <b>${euro(hk)}</b> je Stuhl. Wie hoch ist die Bestandsmehrung im Gesamtkostenverfahren?`,
      [["Bestandsmehrung", "€", lager * hk]], `${lager} Stühle bleiben übrig: ${lager} · ${hk} = <b>${lager * hk} €</b>. Es zählen die Herstellkosten, nicht der Verkaufspreis.`);
  },
  // Deckungsbeitrag und Break-even-Menge
  breakeven() {
    const db = wahl([2, 4, 5, 10]), kv = wahl([5, 6, 10]), menge = wahl([100, 200, 300, 500]);
    return kopf(`Preis: <b>${euro(kv + db)}</b>. Variable Kosten: <b>${euro(kv)}</b> je Stück. Fixkosten: <b>${euro(db * menge)}</b>.`,
      [["Deckungsbeitrag je Stück", "€", db], ["Break-even-Menge", "Stück", menge]],
      `${kv + db} − ${kv} = <b>${db} €</b> je Stück. ${zahl(db * menge)} / ${db} = <b>${menge} Stück</b>.`);
  },

  // ---------- Rechnungswesen und Planspiel ----------
  // Leverage-Effekt mit kleinem Hebel
  leverage() {
    const zins = wahl([3, 4, 5]), abstand = wahl([2, 3, 5]), hebel = wahl([1, 2]), gesamt = zins + abstand;
    return kopf(`Gesamtrendite: <b>${gesamt} %</b>. Kreditzins: <b>${zins} %</b>. Fremdkapital / Eigenkapital = <b>${hebel}</b>. Wie hoch ist die Eigenkapitalrendite?`,
      [["Eigenkapitalrendite", "%", gesamt + abstand * hebel]], `Rendite + Abstand mal Hebel: ${gesamt} + (${gesamt} − ${zins}) · ${hebel} = <b>${gesamt + abstand * hebel} %</b>.`);
  },
  // Kapazität nach Verfügbarkeit
  kapazitaet() {
    const anlagen = wahl([1, 2, 3]), v = wahl([80, 90]);
    return kopf(`Angenommen, eine Anlage schafft normal <b>10.000 Geräte</b>. Du hast <b>${anlagen}</b> davon mit <b>${v} %</b> Verfügbarkeit. Wie viele Geräte gehen?`,
      [["Kapazität", "Geräte", anlagen * v * 100]], `${v} % von 10.000 sind ${zahl(v * 100)}. Mal ${anlagen} = <b>${zahl(anlagen * v * 100)}</b>.`);
  },
  // Personalbedarf mit der Grundproduktivität. Die 50 muss man auswendig wissen.
  personal() {
    const leute = wahl([10, 20, 40, 100, 200]);
    return kopf(`Du willst <b>${zahl(leute * 50)} Geräte</b> bauen, beide Produktivitätsindizes sind 1. Wie viele Leute brauchst du? Wie viel eine Person schafft, musst du wissen.`,
      [["Personalbedarf", "Leute", leute]], `Eine Person schafft 50 Geräte. ${zahl(leute * 50)} / 50 = <b>${leute} Leute</b>.`);
  },
  // Zahlungsziel. Die 80 und 20 % muss man auswendig wissen.
  zahlungsziel() {
    const umsatz = wahl([50, 100, 150, 200]);
    return kopf(`Du machst <b>${umsatz} Mio. €</b> Umsatz mit normalen Kunden. Wie viel davon kommt sofort, wie viel erst in der nächsten Periode?`,
      [["Sofort", "Mio. €", umsatz * 0.8], ["Nächste Periode", "Mio. €", umsatz * 0.2]], `20 % von ${umsatz} sind <b>${umsatz * 0.2}</b>, die kommen später. Sofort kommt der Rest: <b>${umsatz * 0.8}</b>.`);
  },
  // Unternehmenswert. Die Zahl der Aktien muss man auswendig wissen.
  unternehmenswert() {
    const kurs = wahl([100, 120, 140, 160, 200]);
    return kopf(`Der Aktienkurs im Planspiel ist <b>${kurs} €</b>. Wie viel ist die Firma wert? Die Zahl der Aktien musst du wissen.`,
      [["Unternehmenswert", "Mio. €", kurs / 2]], `${kurs} € mal 500.000 Aktien = <b>${kurs / 2} Mio. €</b>. Im Kopf: den Kurs halbieren.`);
  },

  // ---------- Vertiefung ----------
  // Maschinenkosten für ein Teil
  maschine() {
    const satz = wahl([20, 40, 60, 80]), [min, teil, wort] = wahl([[6, 10, "ein Zehntel einer"], [15, 4, "ein Viertel einer"], [30, 2, "eine halbe"]]);
    return kopf(`Eine Maschinenstunde kostet <b>${euro(satz)}</b>. Ein Teil braucht <b>${min} Minuten</b>. Was kostet die Maschine für dieses Teil?`,
      [["Kosten je Teil", "€", satz / teil]], `${min} Minuten sind ${wort} Stunde. ${satz} / ${teil} = <b>${euro(satz / teil)}</b>.`);
  },
  // Relativer Deckungsbeitrag für zwei Produkte. Das Produkt mit dem kleineren Beitrag je Stück gewinnt pro Minute.
  engpass() {
    const a = wahl([2, 3]), b = a + wahl([1, 2]);
    return kopf(`Die Maschine ist knapp. Produkt A bringt <b>${a * 10} €</b> Deckungsbeitrag und braucht <b>10 Minuten</b>. Produkt B bringt <b>${b * 2} €</b> und braucht <b>2 Minuten</b>.`,
      [["A pro Minute", "€", a], ["B pro Minute", "€", b]], `A: ${a * 10} / 10 = <b>${a} €</b>. B: ${b * 2} / 2 = <b>${b} €</b>. Du baust also B zuerst, obwohl A pro Stück mehr bringt.`);
  },
};
