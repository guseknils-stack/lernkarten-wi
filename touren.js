// PaukBär – Rechenaufgaben mit immer neuen Zahlen und die drei Tourenverfahren aus VL 5.
// Diese Datei zeichnet nichts auf den Bildschirm. Sie liefert fertige Aufgaben mit Lösungsweg,
// aufgaben.js zeigt sie an. Alle Zahlen und Karten sind selbst erstellt, nicht aus den Folien.

// ---------- Hilfsfunktionen ----------
// Zahl auf Deutsch schreiben, z. B. 1234.5 -> "1.234,5"
export const zahl = (x, stellen = 2) => Number(x.toFixed(stellen)).toLocaleString("de-DE", { maximumFractionDigits: stellen });
const euro = (x) => `${zahl(x)}\u00a0€`;
// Ein zufälliger Eintrag aus einer Liste
export const wahl = (liste) => liste[Math.floor(Math.random() * liste.length)];
// Zufallszahl von "von" bis "bis" in festen Schritten, z. B. wuerfeln(50, 400, 50) -> 50, 100, … 400
export const wuerfeln = (von, bis, schritt = 1) => von + schritt * Math.floor(Math.random() * ((bis - von) / schritt + 1));
const summeVon = (liste) => liste.reduce((s, x) => s + x, 0);

// ---------- Entfernungen ----------
// Ein Netz besteht aus orte (Name -> [x, y] auf der Karte) und weg (Name -> Name -> Entfernung).
// Jede Entfernung steht nur einmal drin, deshalb wird in beiden Richtungen nachgesehen.
export const entfernung = (weg, a, b) => weg[a]?.[b] ?? weg[b]?.[a];
export const tourLaenge = (weg, tour) => summeVon(tour.slice(1).map((ort, i) => entfernung(weg, tour[i], ort)));
// Rechenweg der Länge, z. B. "5 + 4 + 7 = 16"
const laengeHtml = (weg, tour) =>
  `${tour.slice(1).map((ort, i) => zahl(entfernung(weg, tour[i], ort))).join(" + ")} = <b>${zahl(tourLaenge(weg, tour))}</b>`;

// Berechnet aus den Positionen auf der Karte alle Entfernungen (teiler = Bildpunkte pro km)
function wegeBerechnen(orte, teiler) {
  const namen = Object.keys(orte), weg = {};
  namen.forEach((a, i) => {
    weg[a] = {};
    namen.slice(i + 1).forEach((b) => {
      weg[a][b] = Math.max(1, Math.round(Math.hypot(orte[a][0] - orte[b][0], orte[a][1] - orte[b][1]) / teiler));
    });
  });
  return weg;
}

// Entfernungstabelle: jede Strecke steht nur einmal in der oberen Hälfte.
// Lange Ortsnamen werden im Tabellenkopf abgekürzt, damit die Tabelle aufs Handy passt.
export function entfernungsTabelle(weg, namen) {
  const kurz = (n) => (n.length > 6 ? `${n.slice(0, 4)}.` : n);
  const kopf = namen.slice(1).map((n) => `<th>${kurz(n)}</th>`).join("");
  const zeilen = namen.slice(0, -1).map((a, i) =>
    `<tr><th>${a}</th>${namen.slice(1).map((b, j) => `<td>${j < i ? "" : zahl(entfernung(weg, a, b))}</td>`).join("")}</tr>`).join("");
  return `<div class="breit"><table class="matrix"><thead><tr><th></th>${kopf}</tr></thead><tbody>${zeilen}</tbody></table></div>`;
}

// ---------- Die drei Verfahren ----------
// Jedes Verfahren liefert die Tour und den Lösungsweg als HTML. eindeutig = false heißt: Zwei Werte sind gleich groß,
// es gäbe also mehrere richtige Touren. Solche Netze werden bei Zufallsaufgaben verworfen.

// Nächster Nachfolger: immer zum nächstgelegenen Kunden, der noch nicht besucht ist
function naechsterNachfolger(weg, lager, kunden) {
  const tour = [lager], zeilen = [];
  let offen = [...kunden], eindeutig = true;
  while (offen.length) {
    const von = tour.at(-1);
    const nachWeg = offen.map((k) => ({ k, km: entfernung(weg, von, k) })).sort((a, b) => a.km - b.km);
    if (nachWeg[1]?.km === nachWeg[0].km) eindeutig = false;
    const ziel = nachWeg[0].k;
    zeilen.push(`<tr><td>${von}</td><td>${nachWeg.map(({ k, km }) => (k === ziel ? `<b>${k} (${zahl(km)})</b>` : `${k} (${zahl(km)})`)).join(", ")}</td><td>${ziel}</td></tr>`);
    tour.push(ziel);
    offen = offen.filter((k) => k !== ziel);
  }
  const letzter = tour.at(-1);
  tour.push(lager);
  zeilen.push(`<tr><td>${letzter}</td><td>alle besucht</td><td>zurück: ${lager} (${zahl(entfernung(weg, letzter, lager))})</td></tr>`);
  return { tour, eindeutig, html: `<table><thead><tr><th>Von</th><th>Noch offen</th><th>Nächster</th></tr></thead><tbody>${zeilen.join("")}</tbody></table>` };
}

// Sweep: Eine Gerade dreht sich um das Lager gegen den Uhrzeigersinn. Wen sie zuerst trifft, der ist zuerst dran.
function sweep(orte, lager, erster) {
  const [lx, ly] = orte[lager], voll = 2 * Math.PI;
  // y wächst auf dem Bildschirm nach unten, deshalb ly - y: sonst wäre die Drehrichtung falsch herum
  const winkel = (k) => Math.atan2(ly - orte[k][1], orte[k][0] - lx);
  const start = winkel(erster);
  const liste = Object.keys(orte).filter((k) => k !== lager)
    .map((k) => ({ k, w: (((winkel(k) - start) % voll) + voll + 1e-9) % voll })).sort((a, b) => a.w - b.w);
  return {
    tour: [lager, ...liste.map((x) => x.k), lager],
    html: `<p>Drehpunkt ist <b>${lager}</b>. Die Gerade startet bei ${erster} und dreht gegen den Uhrzeigersinn. Sie trifft nacheinander: ${liste.map(({ k, w }) => `${k} (${Math.round((w * 180) / Math.PI)}°)`).join(", ")}.</p>`,
  };
}

// Savings: Ersparnis für alle Paare ausrechnen, sortieren, dann die Route an ihren Enden verlängern
function savings(weg, lager, kunden) {
  const paare = [];
  kunden.forEach((i, n) => kunden.slice(n + 1).forEach((j) => {
    const wert = +(entfernung(weg, lager, i) + entfernung(weg, lager, j) - entfernung(weg, i, j)).toFixed(2);
    paare.push({ i, j, wert, schritt: 0, was: "nicht mehr gebraucht" });
  }));
  const sortiert = [...paare].sort((a, b) => b.wert - a.wert);
  const eindeutig = new Set(sortiert.map((x) => x.wert)).size === sortiert.length;
  const route = [sortiert[0].i, sortiert[0].j];
  let schritt = 1;
  Object.assign(sortiert[0], { schritt, was: `Start: ${lager} – ${route.join(" – ")} – ${lager}` });
  while (route.length < kunden.length) {
    // Nach jedem Anhängen wieder oben in der Liste anfangen, deshalb das break
    for (const x of sortiert) {
      const iDrin = route.includes(x.i), jDrin = route.includes(x.j);
      if (iDrin === jDrin) continue; // beide drin oder beide fehlen: Paar passt gerade nicht
      const drin = iDrin ? x.i : x.j, neu = iDrin ? x.j : x.i;
      if (drin !== route[0] && drin !== route.at(-1)) { x.was = `${drin} liegt innen, geht nicht`; continue; }
      if (drin === route[0]) route.unshift(neu); else route.push(neu);
      Object.assign(x, { schritt: ++schritt, was: `${neu} an ${drin}: ${route.join(" – ")}` });
      break;
    }
  }
  const zeilen = sortiert.map((x) => `<tr class="${x.schritt ? "ja" : ""}"><td>${x.i}–${x.j}</td>
    <td>${zahl(entfernung(weg, lager, x.i))} + ${zahl(entfernung(weg, lager, x.j))} − ${zahl(entfernung(weg, x.i, x.j))}</td>
    <td><b>${zahl(x.wert)}</b></td><td>${x.schritt ? `<b>Schritt ${x.schritt}.</b> ` : ""}${x.was}</td></tr>`);
  return { tour: [lager, ...route, lager], paare, eindeutig,
    html: `<table><thead><tr><th>Paar</th><th>Rechnung</th><th>Ersparnis</th><th>Was passiert</th></tr></thead><tbody>${zeilen.join("")}</tbody></table>` };
}

// ---------- Touraufgabe bauen ----------
// Macht aus einem Netz und einem Verfahren eine fertige Aufgabe vom Typ "tour" mit Musterlösung.
// linien (optional): Strecken, die mit ihrer Länge in die Karte gezeichnet werden, z. B. { "L-A": 0.5 }.
// Die Zahl sagt, wo auf der Strecke die Länge steht (0 = Anfang, 1 = Ende).
function tourAufgabe({ verfahren, orte, weg, lager, erster, linien, einheit = "km", punkte, frage, quelle }) {
  const kunden = Object.keys(orte).filter((k) => k !== lager);
  const l = verfahren === "nachfolger" ? naechsterNachfolger(weg, lager, kunden)
    : verfahren === "sweep" ? sweep(orte, lager, erster) : savings(weg, lager, kunden);
  return {
    typ: "tour", frage, punkte, quelle, orte, weg, lager, linien, einheit, tour: l.tour,
    strahlZu: verfahren === "sweep" ? erster : null,
    umkehrbar: verfahren === "savings", // beim Savings-Verfahren ist die Fahrtrichtung egal
    paare: verfahren === "savings" ? l.paare.map((x) => ({ name: `${x.i}–${x.j}`, ergebnis: x.wert })) : null,
    loesung: `<div class="breit">${l.html}</div><p><b>Tour:</b> ${l.tour.join(" – ")}</p><p><b>Länge:</b> ${laengeHtml(weg, l.tour)} ${einheit}</p>`,
  };
}

// ---------- Feste Netze ----------
// Sechs Städte in ihrer echten Lage zueinander, Entfernungen = Luftlinie in km (gerundet)
const NETZE = {
  sueden: {
    orte: { Stuttgart: [262, 208], Ulm: [384, 294], Freiburg: [60, 385], Konstanz: [261, 461], Mannheim: [154, 45], Nürnberg: [548, 53] },
    weg: {
      Stuttgart: { Ulm: 73, Freiburg: 131, Konstanz: 124, Mannheim: 95, Nürnberg: 157 },
      Ulm: { Freiburg: 165, Konstanz: 102, Mannheim: 165, Nürnberg: 141 },
      Freiburg: { Konstanz: 106, Mannheim: 172, Nürnberg: 287 },
      Konstanz: { Mannheim: 210, Nürnberg: 243 },
      Mannheim: { Nürnberg: 189 },
      Nürnberg: {},
    },
  },
};

// ---------- Zufallsaufgaben ----------
// Jede Funktion liefert eine neue Aufgabe. Der Name (z. B. "tkm") steht in den Vorlesungsdaten im Feld "name".
const ZUFALL = {
  // Transportleistung mit Gewichtswechsel unterwegs (VL 2)
  tkm() {
    const voll = wuerfeln(14, 26), leer = wahl([2.2, 2.3, 3.8, 4]);
    const vor = wuerfeln(50, 400, 50), haupt = wuerfeln(8000, 19000, 500), nach = wuerfeln(100, 800, 50), handel = wuerfeln(20, 90, 10);
    const km = vor + haupt + nach, mit = voll * km, ware = +(voll - leer).toFixed(1), ohne = +(ware * handel).toFixed(1);
    return {
      typ: "rechnen",
      frage: `<p>Ein Container mit Fahrradteilen reist aus Übersee nach Deutschland. Berechne die Transportleistung.</p>
        <ul><li>Container gefüllt: <b>${zahl(voll)} t</b>, Container leer: <b>${zahl(leer)} t</b></li>
        <li>Vorlauf zum Hafen: <b>${zahl(vor)} km</b></li><li>Hauptlauf mit dem Schiff: <b>${zahl(haupt)} km</b></li>
        <li>Nachlauf ins Verteillager: <b>${zahl(nach)} km</b></li><li>Danach <b>ohne Container</b> zu den Läden: <b>${zahl(handel)} km</b></li></ul>`,
      felder: [{ name: "Strecke mit Container", einheit: "tkm", ergebnis: mit }, { name: "Strecke ohne Container", einheit: "tkm", ergebnis: ohne }, { name: "Gesamt", einheit: "tkm", ergebnis: mit + ohne }],
      loesung: `<ol><li>Mit Container: ${zahl(vor)} + ${zahl(haupt)} + ${zahl(nach)} = ${zahl(km)} km. Dann ${zahl(voll)} t · ${zahl(km)} km = <b>${zahl(mit)} tkm</b></li>
        <li>Ohne Container wiegt die Ware ${zahl(voll)} − ${zahl(leer)} = ${zahl(ware)} t. Dann ${zahl(ware)} t · ${zahl(handel)} km = <b>${zahl(ohne)} tkm</b></li>
        <li>Gesamt: <b>${zahl(mit + ohne)} tkm</b></li></ol><p>Der Trick: Sobald sich das Gewicht ändert, rechnest du einen neuen Abschnitt.</p>`,
    };
  },

  // Verkaufspreis je Incoterm Stufe für Stufe aufbauen (VL 3)
  incoterm() {
    const ziel = wahl(["Toronto", "Sydney", "Santiago", "Kapstadt"]);
    const k = {
      ware: wuerfeln(20000, 90000, 500), frei: wuerfeln(100, 300, 50), hafen: wuerfeln(150, 600, 50), laden: wuerfeln(50, 200, 50), see: wuerfeln(800, 2400, 100),
      versichern: wuerfeln(200, 700, 50), entladen: wuerfeln(100, 300, 50), land: wuerfeln(150, 700, 50), zoll: wuerfeln(1000, 4500, 100), steuer: wuerfeln(300, 900, 50),
    };
    const fca = k.ware + k.frei, fob = fca + k.hafen + k.laden, cif = fob + k.see + k.versichern, dap = cif + k.entladen + k.land, ddp = dap + k.zoll + k.steuer;
    const posten = [["Warenwert", k.ware], ["Freimachen zur Ausfuhr", k.frei], ["Landtransport zum Hafen", k.hafen], ["Beladung", k.laden], ["Seefracht", k.see],
      ["Versicherung", k.versichern], ["Entladung", k.entladen], [`Landtransport nach ${ziel}`, k.land], ["Zoll", k.zoll], ["Einfuhr-Umsatzsteuer", k.steuer]];
    return {
      typ: "rechnen",
      frage: `<p>Ware geht von Deutschland nach ${ziel}. Berechne den Verkaufspreis je Incoterm.</p>
        <table><tbody>${posten.map(([name, wert]) => `<tr><td>${name}</td><td class="rechts">${euro(wert)}</td></tr>`).join("")}</tbody></table>`,
      felder: [["FCA", fca], ["FOB", fob], ["CIF", cif], ["DAP", dap], ["DDP", ddp]].map(([name, ergebnis]) => ({ name, einheit: "€", ergebnis })),
      loesung: `<ul><li><b>FCA</b> = ${euro(k.ware)} + ${euro(k.frei)} = <b>${euro(fca)}</b></li><li><b>FOB</b> = FCA + ${euro(k.hafen)} + ${euro(k.laden)} = <b>${euro(fob)}</b></li>
        <li><b>CIF</b> = FOB + ${euro(k.see)} + ${euro(k.versichern)} = <b>${euro(cif)}</b></li><li><b>DAP</b> = CIF + ${euro(k.entladen)} + ${euro(k.land)} = <b>${euro(dap)}</b></li>
        <li><b>DDP</b> = DAP + ${euro(k.zoll)} + ${euro(k.steuer)} = <b>${euro(ddp)}</b></li></ul><p>Jede Stufe ist die vorige plus das, was der Verkäufer zusätzlich übernimmt.</p>`,
    };
  },

  // Zahl der Verbindungen im Direktnetz und bei Hub-and-Spoke (VL 4)
  verbindungen() {
    const n = wuerfeln(5, 24), direkt = (n * (n - 1)) / 2;
    return {
      typ: "rechnen",
      frage: `<p>Ein Online-Händler plant ein Netz mit <b>${n} Verteillagern</b> und will möglichst wenige Verbindungen. Vergleiche beide Netze.</p>`,
      felder: [{ name: "Verbindungen im Direktnetz", ergebnis: direkt }, { name: "Verbindungen bei Hub-and-Spoke", ergebnis: n }],
      loesung: `<ol><li>Direktnetz: ${n} · ${n - 1} / 2 = <b>${direkt}</b></li><li>Hub-and-Spoke: <b>${n}</b>, jedes Lager hat genau eine Verbindung zum Hub</li></ol>
        <p><b>Empfehlung:</b> Hub-and-Spoke, weil ${direkt - n} Verbindungen wegfallen. Schreib auch die Einschränkungen dazu: Direktfahrten für Ausnahmen einplanen, mit längeren Lieferzeiten rechnen, andere Kriterien prüfen.</p>`,
    };
  },

  // Maßstab und Pfeilbreiten im Sankey-Diagramm (VL 5)
  sankey() {
    const cm = wahl([10, 20]), ort = wahl(["Kassel", "Hannover", "Ulm"]), gesamt = wahl([10000, 20000, 40000]);
    const anteile = wahl([[30, 25, 18, 15, 12], [35, 20, 19, 16, 10], [28, 24, 22, 14, 12], [40, 22, 17, 13, 8]]);
    // Die Werke werden gemischt, damit die Tabelle nicht schon nach Größe sortiert ist
    const namen = ["Werk A", "Werk B", "Werk C", "Werk D", "Werk E"].sort(() => Math.random() - 0.5);
    const zufluesse = namen.map((name, i) => ({ name, menge: (gesamt * anteile[i]) / 100 }));
    const gefragt = [zufluesse[0], zufluesse[2], zufluesse[4]];
    const breite = (z) => (z.menge / gesamt) * cm;
    return {
      typ: "rechnen",
      frage: `<p>Das Zentrallager ${ort} bekommt diese Mengen. Der Knoten soll <b>${cm} cm</b> hoch werden. Wie breit werden die Pfeile?</p>
        <table><thead><tr><th>Zufluss</th><th class="rechts">Paletten pro Jahr</th></tr></thead><tbody>${[...zufluesse].sort((a, b) => a.name.localeCompare(b.name)).map((z) => `<tr><td>${z.name}</td><td class="rechts">${zahl(z.menge)}</td></tr>`).join("")}</tbody></table>`,
      felder: [{ name: "Gesamtmenge", einheit: "Paletten", ergebnis: gesamt }, { name: "1 cm entspricht", einheit: "Paletten", ergebnis: gesamt / cm },
        ...gefragt.map((z) => ({ name: `Pfeilbreite ${z.name}`, einheit: "cm", ergebnis: breite(z), toleranz: 0.02 }))],
      loesung: `<ol><li>Alles addieren: <b>${zahl(gesamt)} Paletten</b></li><li>Maßstab: ${zahl(gesamt)} / ${cm} cm = <b>${zahl(gesamt / cm)} Paletten pro cm</b></li>
        ${gefragt.map((z) => `<li>${z.name}: ${zahl(z.menge)} / ${zahl(gesamt / cm)} = <b>${zahl(breite(z))} cm</b></li>`).join("")}</ol>
        <p>Beim Zeichnen sortierst du die Zuflüsse der Größe nach. Kontrolle: Alle Breiten zusammen ergeben wieder ${cm} cm.</p>`,
    };
  },

  // Verteillager in die Felder des D-I-Diagramms einordnen (VL 5)
  di() {
    const grenzeMenge = 3000, grenzeKm = 400;
    // [viel Menge?, weiter Weg?]: zwei Lager im kritischen Feld, zwei unkritische, je eins in den anderen Feldern
    const zonen = [[1, 1], [1, 1], [0, 0], [0, 0], [1, 0], [0, 1]].sort(() => Math.random() - 0.5);
    const lager = ["Kiel", "Halle", "Fulda", "Trier", "Passau", "Bremen"].map((name, i) => ({
      name, menge: zonen[i][0] ? wuerfeln(3600, 5600, 200) : wuerfeln(400, 2400, 200), km: zonen[i][1] ? wuerfeln(480, 720, 20) : wuerfeln(100, 320, 20),
      gruppe: zonen[i][0] && zonen[i][1] ? 0 : !zonen[i][0] && !zonen[i][1] ? 1 : 2,
    }));
    return {
      typ: "ordnen",
      frage: `<p>Ein Zentrallager beliefert sechs Verteillager. Du teilst das D-I-Diagramm bei <b>${zahl(grenzeMenge)} Paletten</b> und <b>${grenzeKm} km</b>. In welches Feld fällt jedes Lager?</p>`,
      gruppen: ["rechts oben", "links unten", "nur eines groß"],
      eintraege: lager.map((l) => [`${l.name}: ${zahl(l.menge)} Paletten, ${l.km} km`, l.gruppe]),
      loesung: `<p><b>Rechts oben</b> liegen ${lager.filter((l) => l.gruppe === 0).map((l) => l.name).join(" und ")}: große Menge und weiter Weg. Dort fängst du mit dem Optimieren an. Die Menge steht auf der x-Achse, die Entfernung auf der y-Achse.</p>`,
    };
  },

  // Neues Netz für Nächster Nachfolger: so lange würfeln, bis die Orte weit genug auseinander liegen und die Tour eindeutig ist
  nachfolger() {
    const namen = ["Lager", "A", "B", "C", "D", "E"];
    for (;;) {
      const orte = Object.fromEntries(namen.map((n) => [n, [wuerfeln(60, 560), wuerfeln(45, 315)]]));
      const punkte = Object.values(orte);
      const zuNah = punkte.some((p, i) => punkte.slice(i + 1).some((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 100));
      if (zuNah) continue;
      const weg = wegeBerechnen(orte, 10);
      if (!naechsterNachfolger(weg, "Lager", namen.slice(1)).eindeutig) continue;
      return tourAufgabe({ verfahren: "nachfolger", orte, weg, lager: "Lager",
        frage: "<p>Plane die Rundfahrt mit dem Verfahren <b>Nächster Nachfolger</b>. Start und Ziel ist das Lager.</p>" });
    }
  },

  // Neues Netz für Sweep: sechs Kunden rund um das Lager, mit klarem Winkelabstand
  sweep() {
    const orte = { Lager: [300, 180] }, start = Math.random() * 360;
    ["A", "B", "C", "D", "E", "F"].sort(() => Math.random() - 0.5).forEach((name, i) => {
      const w = ((start + i * 60 + Math.random() * 22) * Math.PI) / 180, radius = 0.5 + Math.random() * 0.5;
      orte[name] = [Math.round(300 + Math.cos(w) * 245 * radius), Math.round(180 - Math.sin(w) * 145 * radius)];
    });
    const erster = wahl(["A", "B", "C", "D", "E", "F"]);
    return tourAufgabe({ verfahren: "sweep", orte, weg: wegeBerechnen(orte, 10), lager: "Lager", erster,
      frage: `<p>Plane die Rundfahrt mit dem <b>Sweep-Verfahren</b>, gegen den Uhrzeigersinn. Start und Ziel ist das Lager. Dein erstes Ziel ist <b>${erster}</b>.</p>` });
  },

  // Neues Netz für Savings: vier Kunden im Bogen um das Lager, die Entfernungen stehen in der Zeichnung
  savings() {
    const orte = { L: [300, 330], A: [55, 215], B: [185, 50], C: [415, 50], D: [545, 215] };
    const linien = { "L-A": 0.5, "L-B": 0.36, "L-C": 0.36, "L-D": 0.5, "A-B": 0.5, "B-C": 0.5, "C-D": 0.5, "A-C": 0.3, "B-D": 0.7, "A-D": 0.5 };
    const kunden = ["A", "B", "C", "D"];
    for (;;) {
      // Entfernungen schwanken um die gezeichnete Länge, damit nicht jedes Mal dieselbe Tour herauskommt
      const weg = { L: {}, A: {}, B: {}, C: {}, D: {} };
      Object.keys(linien).forEach((linie) => {
        const [a, b] = linie.split("-");
        weg[a][b] = Math.max(3, Math.round((Math.hypot(orte[a][0] - orte[b][0], orte[a][1] - orte[b][1]) / 36) * (0.72 + Math.random() * 0.56)));
      });
      const probe = savings(weg, "L", kunden);
      if (!probe.eindeutig || probe.paare.some((p) => p.wert < 1)) continue;
      return tourAufgabe({ verfahren: "savings", orte, weg, lager: "L", linien, punkte: 10,
        frage: "<p>Erstelle mit dem <b>Savings-Verfahren</b> eine geschlossene Tour. Start und Ende ist das Lager <b>L</b>. Alle Kunden müssen enthalten sein.</p>" });
    }
  },
};

// Macht aus einem Eintrag der Vorlesungsdaten eine Aufgabe, die man anzeigen kann:
// "zufall" wird frisch gewürfelt, "netz" wird aus einem festen Netz berechnet, alles andere ist schon fertig.
export function aufgabeBauen(eintrag) {
  if (eintrag.typ === "zufall") return { ...ZUFALL[eintrag.name](), quelle: eintrag.quelle };
  if (eintrag.typ === "netz") return tourAufgabe({ ...NETZE[eintrag.netz], ...eintrag });
  return eintrag;
}
