// PaukBär – Aufgabentypen für die Vorlesungen: zuordnen, mehrere richtige, eine richtige, Reihenfolge,
// rechnen, offene Frage mit Punkten und Tourenplanung.
// aufgabeZeigen() zeichnet eine Aufgabe in ein Feld der Seite, prüft die Antwort und zeigt die Lösung.
// Die Texte kommen aus den Dateien unter data/ (z. B. data/logistik-vl01.json) und dürfen HTML enthalten (z. B. <b>), deshalb hier kein esc().

import { zahl, entfernung, tourLaenge, entfernungsTabelle } from "./touren.js";

// ---------- Einstellungen ----------
export const GESCHAFFT_AB = 0.75; // ab diesem Anteil gilt eine Aufgabe als gelöst

// ---------- Hilfsfunktionen ----------
const mischen = (liste) => {
  const b = [...liste];
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
};
// Hängt HTML unten an, ohne den Rest neu zu zeichnen (sonst gingen Eingaben verloren)
const anhaengen = (el, html) => el.insertAdjacentHTML("beforeend", html);
// Nach dem Prüfen darf nichts mehr geändert werden
const sperren = (el) => el.querySelectorAll("button, input, textarea").forEach((x) => (x.disabled = true));

// Eingetippte Zahl lesen. Erlaubt sind "1.234,5", "1234,5", "0.5" und ein €-Zeichen. Leer oder Unsinn -> NaN
function zahlLesen(text) {
  let t = text.replace(/[\s€]/g, "").replace("−", "-");
  if (!t) return NaN;
  if (t.includes(",")) t = t.replace(/\./g, "").replace(",", ".");
  else if (/^-?\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, ""); // 1.234 ist hier Tausend, nicht 1,234
  return Number(t);
}
// Kleine Rundungsfehler sind erlaubt. Bei ganzen Zahlen zählt alles, was gerundet stimmt.
const zahlStimmt = (text, f) => Math.abs(zahlLesen(text) - f.ergebnis) <= (f.toleranz ?? (Number.isInteger(f.ergebnis) ? 0.4 : 0.006));

// Eingabezeile für eine Zahl. Kann das Ergebnis negativ sein (f.vorzeichen), steht links im Feld ein ±-Knopf,
// denn die Zahlentastatur vom iPhone hat kein Minus.
const zahlFeld = (f, i) => `<label class="zahlfeld"><span>${f.name}</span>
  <span class="zahl-eingabe">${f.vorzeichen ? `<button type="button" class="plusminus" aria-label="Vorzeichen wechseln">±</button>` : ""}<input class="eingabe" data-zahl="${i}" inputmode="decimal" autocomplete="off"></span><span class="leise">${f.einheit || ""}</span></label>`;
// Schaltet alle ±-Knöpfe in einem Feld der Seite ein
const plusMinusEinschalten = (el) => el.querySelectorAll(".plusminus").forEach((b) => (b.onclick = (e) => {
  e.preventDefault(); // sonst springt der Klick wegen des <label> noch einmal ins Eingabefeld
  const eingabe = b.parentElement.querySelector("input");
  eingabe.value = /^[-−]/.test(eingabe.value) ? eingabe.value.slice(1) : `-${eingabe.value}`;
  eingabe.focus();
}));
// Färbt ein Zahlenfeld grün oder rot und schreibt bei einem Fehler die richtige Zahl darunter
function zahlFeldPruefen(el, f, i) {
  const eingabe = el.querySelector(`[data-zahl="${i}"]`);
  const ok = zahlStimmt(eingabe.value, f);
  eingabe.classList.add(ok ? "richtig" : "falsch");
  if (!ok) eingabe.closest(".zahlfeld").insertAdjacentHTML("afterend", `<p class="hinweis nok">Richtig ist ${zahl(f.ergebnis)} ${f.einheit || ""}</p>`);
  return ok;
}
// Anzahl der Zahlenfelder ohne gültige Zahl
const zahlenFehlen = (el) => [...el.querySelectorAll("[data-zahl]")].filter((x) => Number.isNaN(zahlLesen(x.value))).length;

// Knopf "Prüfen". pruefen() gibt einen Hinweistext zurück, wenn noch etwas fehlt, sonst nichts.
function pruefKnopf(el, pruefen, text = "Prüfen") {
  const box = document.createElement("div");
  box.innerHTML = `<p class="hinweis nok" role="status"></p><button class="knopf">${text}</button>`;
  el.append(box);
  box.querySelector("button").onclick = () => {
    const hinweis = pruefen();
    if (hinweis) box.querySelector("p").textContent = hinweis;
    else box.remove();
  };
}

// ---------- Aufgabentypen ----------
// Jeder Typ bekommt: el = Feld auf der Seite, a = Aufgabe, fertig(anteil, html, titel) = Ergebnis melden.
// anteil geht von 0 (alles falsch) bis 1 (alles richtig).
const TYPEN = {
  // Jeden Eintrag einer Gruppe zuordnen. eintraege: [Text, Nummer der richtigen Gruppe]
  ordnen(el, a, fertig) {
    const gewaehlt = {};
    el.innerHTML = a.eintraege.map(([text], i) => `<div class="zuordnen"><div>${text}</div>
      <div class="wahl">${a.gruppen.map((g, j) => `<button data-i="${i}" data-j="${j}" aria-pressed="false">${g}</button>`).join("")}</div></div>`).join("");
    el.querySelectorAll("[data-i]").forEach((b) => (b.onclick = () => {
      gewaehlt[b.dataset.i] = +b.dataset.j;
      el.querySelectorAll(`[data-i="${b.dataset.i}"]`).forEach((x) => x.setAttribute("aria-pressed", x === b));
    }));
    pruefKnopf(el, () => {
      const offen = a.eintraege.length - Object.keys(gewaehlt).length;
      if (offen) return `Noch ${offen} offen.`;
      let richtig = 0;
      a.eintraege.forEach(([, loesung], i) => {
        const ok = gewaehlt[i] === loesung;
        if (ok) richtig++;
        el.querySelector(`[data-i="${i}"][data-j="${gewaehlt[i]}"]`).classList.add(ok ? "richtig" : "falsch");
        if (!ok) el.querySelector(`[data-i="${i}"][data-j="${loesung}"]`).classList.add("richtig");
      });
      sperren(el);
      fertig(richtig / a.eintraege.length, `<p>${richtig} von ${a.eintraege.length} richtig.</p>${a.loesung || ""}`);
    });
  },

  // Mehrere Antworten können richtig sein. optionen: [Text, richtig?]
  mehrere(el, a, fertig) {
    el.innerHTML = a.optionen.map(([text], i) => `<button class="option" data-i="${i}" aria-pressed="false">${text}</button>`).join("");
    const knoepfe = [...el.querySelectorAll(".option")];
    knoepfe.forEach((b) => (b.onclick = () => b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") !== "true")));
    pruefKnopf(el, () => {
      const gewaehlt = knoepfe.map((b) => b.getAttribute("aria-pressed") === "true");
      if (!gewaehlt.includes(true)) return "Wähle mindestens eine Antwort.";
      let richtig = 0;
      a.optionen.forEach(([, gehoertDazu], i) => {
        if (gewaehlt[i] === gehoertDazu) richtig++;
        if (gewaehlt[i] || gehoertDazu) knoepfe[i].classList.add(gehoertDazu ? "richtig" : "falsch");
        if (gewaehlt[i] !== gehoertDazu) anhaengen(knoepfe[i], `<small>${gehoertDazu ? "Gehört dazu" : "Gehört nicht dazu"}</small>`);
      });
      sperren(el);
      fertig(richtig / a.optionen.length, `<p>${richtig} von ${a.optionen.length} richtig entschieden.</p>${a.loesung || ""}`);
    });
  },

  // Genau eine Antwort ist richtig. In der Datei steht sie an erster Stelle, deshalb wird gemischt.
  // optionen: [Text, Begründung]. Die Begründungen erscheinen nach dem Tippen bei allen Antworten.
  auswahl(el, a, fertig) {
    const optionen = mischen(a.optionen.map(([text, warum], i) => ({ text, warum, richtig: i === 0 })));
    el.innerHTML = optionen.map((o) => `<button class="option">${o.text}</button>`).join("");
    const knoepfe = [...el.querySelectorAll(".option")];
    knoepfe.forEach((b, i) => (b.onclick = () => {
      optionen.forEach((o, j) => {
        if (o.richtig) knoepfe[j].classList.add("richtig");
        else if (i === j) knoepfe[j].classList.add("falsch");
        anhaengen(knoepfe[j], `<small>${o.warum}</small>`);
      });
      sperren(el);
      fertig(optionen[i].richtig ? 1 : 0, "<p>Lies auch die Begründungen bei den anderen Antworten.</p>");
    }));
  },

  // Begriffe in die richtige Reihenfolge tippen. eintraege stehen in der Datei schon richtig sortiert.
  reihenfolge(el, a, fertig) {
    const getippt = [];
    el.innerHTML = `<p class="weg"></p><div class="wahl">${mischen(a.eintraege.map((_, i) => i)).map((i) => `<button data-i="${i}">${a.eintraege[i]}</button>`).join("")}</div>
      <button class="knopf zweit klein" data-zurueck>Letzten Schritt zurück</button>`;
    const zeichnen = () => {
      el.querySelector(".weg").textContent = getippt.length ? getippt.map((i) => a.eintraege[i]).join(" → ") : "Tippe die Begriffe der Reihe nach an.";
      el.querySelectorAll("[data-i]").forEach((b) => b.setAttribute("aria-pressed", getippt.includes(+b.dataset.i)));
    };
    zeichnen();
    el.querySelectorAll("[data-i]").forEach((b) => (b.onclick = () => { if (!getippt.includes(+b.dataset.i)) getippt.push(+b.dataset.i); zeichnen(); }));
    el.querySelector("[data-zurueck]").onclick = () => { getippt.pop(); zeichnen(); };
    pruefKnopf(el, () => {
      if (getippt.length < a.eintraege.length) return "Es fehlen noch Begriffe.";
      const richtig = getippt.filter((x, platz) => x === platz).length;
      sperren(el);
      fertig(richtig / a.eintraege.length, a.loesung);
    });
  },

  // Rechenaufgabe mit einem oder mehreren Zahlenfeldern
  rechnen(el, a, fertig) {
    el.innerHTML = a.felder.map(zahlFeld).join("");
    plusMinusEinschalten(el);
    pruefKnopf(el, () => {
      const offen = zahlenFehlen(el);
      if (offen) return offen === 1 ? "In einem Feld fehlt noch eine Zahl." : `In ${offen} Feldern fehlt noch eine Zahl.`;
      const richtig = a.felder.filter((f, i) => zahlFeldPruefen(el, f, i)).length;
      sperren(el);
      fertig(richtig / a.felder.length, a.loesung);
    });
  },

  // Offene Frage wie in der Klausur: selbst schreiben, dann mit der Musterlösung vergleichen und Punkte ankreuzen.
  // raster: [Wofür gibt es Punkte, wie viele]. notiz = Speicher für den eigenen Text.
  offen(el, a, fertig, notiz) {
    el.innerHTML = `<label class="leise" for="eigene-antwort">Deine Antwort. Du kannst auch auf Papier schreiben, wie in der Klausur.</label><textarea class="eingabe" id="eigene-antwort" rows="6"></textarea>`;
    const feld = el.querySelector("textarea");
    feld.value = notiz.lesen(); // über value statt HTML, weil es Text von Nils ist
    feld.oninput = () => notiz.schreiben(feld.value);
    pruefKnopf(el, () => {
      const vergleich = document.createElement("div");
      vergleich.innerHTML = `<section class="feld"><h3>Musterlösung</h3>${a.musterloesung}</section><h3>Was hattest du?</h3>
        ${a.raster.map(([wofuer, punkte]) => `<label class="punkt"><input type="checkbox" value="${punkte}"><span>${wofuer}</span><b>${zahl(punkte)} P</b></label>`).join("")}`;
      el.append(vergleich);
      pruefKnopf(vergleich, () => {
        const punkte = [...vergleich.querySelectorAll("input:checked")].reduce((s, x) => s + Number(x.value), 0);
        sperren(el);
        fertig(punkte / a.punkte, "", `${zahl(punkte)} von ${zahl(a.punkte)} Punkten`);
      }, "Punkte eintragen");
    }, "Musterlösung zeigen");
  },

  // Tourenplanung: Orte der Reihe nach antippen, Länge ausrechnen, bei Savings vorher die Ersparnisse
  tour(el, a, fertig) {
    const namen = Object.keys(a.orte), route = [], paare = a.paare || [];
    const laengeFeld = { name: "Länge der Tour", einheit: a.einheit, ergebnis: tourLaenge(a.weg, a.tour) };
    const felder = [...paare, laengeFeld];
    el.innerHTML = `${a.linien ? "" : entfernungsTabelle(a.weg, namen)}
      ${paare.length ? `<h3>1. Ersparnisse</h3><div class="paare">${paare.map(zahlFeld).join("")}</div><h3>2. Tour</h3>` : ""}
      <div class="plan"></div>
      ${a.linien ? `<details><summary>Entfernungen als Tabelle</summary>${entfernungsTabelle(a.weg, namen)}</details>` : ""}
      <p class="weg" aria-live="polite"></p>
      <div class="wahl">${namen.filter((n) => n !== a.lager).map((n) => `<button data-ort="${n}">${n}</button>`).join("")}</div>
      <button class="knopf zweit klein" data-zurueck>Letzten Ort zurück</button>
      ${paare.length ? "<h3>3. Länge</h3>" : ""}${zahlFeld(laengeFeld, paare.length)}`;

    const ganzeTour = () => [a.lager, ...route, ...(route.length === namen.length - 1 ? [a.lager] : [])];
    const zeichnen = (loesung = null) => {
      el.querySelector(".plan").innerHTML = planSVG(a, ganzeTour(), loesung);
      el.querySelector(".weg").textContent = route.length ? ganzeTour().join(" – ") : `${a.lager} – … Tippe die Orte der Reihe nach an.`;
      el.querySelectorAll("button[data-ort]").forEach((b) => b.setAttribute("aria-pressed", route.includes(b.dataset.ort)));
    };
    zeichnen();
    // Ein Klick-Empfänger für Karte und Knöpfe, weil die Karte bei jedem Schritt neu gezeichnet wird
    let geprueft = false;
    el.onclick = (e) => {
      const ort = e.target.closest("[data-ort]")?.dataset.ort;
      if (geprueft || !ort || ort === a.lager) return;
      if (route.at(-1) === ort) route.pop(); else if (!route.includes(ort)) route.push(ort);
      zeichnen();
    };
    el.querySelector("[data-zurueck]").onclick = () => { route.pop(); zeichnen(); };

    pruefKnopf(el, () => {
      if (route.length < namen.length - 1) return "Es fehlen noch Orte in der Tour.";
      if (zahlenFehlen(el)) return paare.length ? "Es fehlen noch Ersparnisse oder die Länge." : "Trag noch die Länge der Tour ein.";
      geprueft = true;
      const zahlOk = felder.map((f, i) => zahlFeldPruefen(el, f, i));
      const meine = ganzeTour().join("|");
      const tourOk = meine === a.tour.join("|") || (a.umkehrbar && meine === [...a.tour].reverse().join("|"));
      zeichnen(tourOk ? null : a.tour);
      sperren(el);
      // Gewichtung: Bei Savings zählen Ersparnisse und Tour je 40 %, die Länge 20 %. Sonst Tour 75 %, Länge 25 %.
      const laengeOk = zahlOk.at(-1);
      const anteil = paare.length
        ? (zahlOk.slice(0, -1).filter(Boolean).length / paare.length) * 0.4 + (tourOk ? 0.4 : 0) + (laengeOk ? 0.2 : 0)
        : (tourOk ? 0.75 : 0) + (laengeOk ? 0.25 : 0);
      const text = tourOk ? "Die Reihenfolge stimmt." : "Die Reihenfolge stimmt nicht. Die richtige Tour ist in der Karte grün gestrichelt.";
      fertig(anteil, `<p>${text}</p>${a.loesung}`, a.punkte ? `${zahl(Math.round(anteil * a.punkte * 2) / 2)} von ${zahl(a.punkte)} Punkten` : "");
    });
  },
};

// ---------- Karte für die Tourenplanung ----------
// Zeichnet Orte, die eigene Tour (Pfeile) und nach dem Prüfen die richtige Tour (grün gestrichelt)
function planSVG(a, tour, loesung) {
  const punkte = Object.values(a.orte), rand = 62;
  const xs = punkte.map((p) => p[0]), ys = punkte.map((p) => p[1]);
  const x0 = Math.min(...xs) - rand, y0 = Math.min(...ys) - rand;
  const breite = Math.max(...xs) + rand - x0, hoehe = Math.max(...ys) + rand - 20 - y0;
  // Mit gezeichneten Strecken steht der Name im Kreis (großer Kreis), sonst darüber (kleiner Kreis)
  const radius = a.linien ? 24 : 11;
  // Punkt kurz vor dem Ziel, damit der Pfeil nicht im Kreis verschwindet
  const kurzVor = ([x, y], [u, v], abstand) => {
    const l = Math.hypot(u - x, v - y);
    return [u - ((u - x) / l) * abstand, v - ((v - y) / l) * abstand];
  };
  const pfeile = (t, klasse) => t.slice(1).map((ort, i) => {
    const von = a.orte[t[i]], nach = a.orte[ort];
    const [x1, y1] = kurzVor(nach, von, radius + 2), [x2, y2] = kurzVor(von, nach, radius + 7);
    return `<line class="${klasse}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" marker-end="url(#spitze-${klasse})"/>`;
  }).join("");
  const spitze = (klasse) => `<marker id="spitze-${klasse}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path class="${klasse}-spitze" d="M0 0L10 5L0 10z"/></marker>`;

  // Strecken mit Länge (nur wenn a.linien gesetzt ist)
  const linien = Object.entries(a.linien || {}).map(([name, stelle]) => {
    const [von, nach] = name.split("-"), [x, y] = a.orte[von], [u, v] = a.orte[nach];
    const tx = x + (u - x) * stelle, ty = y + (v - y) * stelle;
    return { strich: `<line class="strecke" x1="${x}" y1="${y}" x2="${u}" y2="${v}"/>`,
      laenge: `<circle class="grund" cx="${tx}" cy="${ty}" r="17"/><text x="${tx}" y="${ty + 8}">${zahl(entfernung(a.weg, von, nach))}</text>` };
  });
  // Startlinie beim Sweep: vom Lager durch den ersten Kunden bis zum Rand
  let strahl = "";
  if (a.strahlZu) {
    const [x, y] = a.orte[a.lager], [u, v] = a.orte[a.strahlZu], l = Math.hypot(u - x, v - y);
    strahl = `<line class="strahl" x1="${x}" y1="${y}" x2="${x + ((u - x) / l) * 900}" y2="${y + ((v - y) / l) * 900}"/>`;
  }
  const orte = Object.entries(a.orte).map(([name, [x, y]]) => {
    const art = name === a.lager ? "lager" : tour.includes(name) ? "besucht" : "";
    // Der unsichtbare große Kreis macht den Ort auf dem Handy leichter antippbar
    return `<g class="ort ${art} ${a.linien ? "gross" : ""}" data-ort="${name}"><circle class="tippfeld" cx="${x}" cy="${y}" r="40"/>
      <circle cx="${x}" cy="${y}" r="${radius}"/><text x="${x}" y="${a.linien ? y + 8 : y - 20}">${name}</text></g>`;
  }).join("");
  return `<svg class="tourplan" viewBox="${x0} ${y0} ${breite} ${hoehe}" role="img" aria-label="Karte der Orte">
    <defs>${spitze("meine")}${spitze("soll")}</defs>
    ${strahl}${linien.map((l) => l.strich).join("")}${pfeile(tour, "meine")}${loesung ? pfeile(loesung, "soll") : ""}${linien.map((l) => l.laenge).join("")}${orte}</svg>`;
}

// ---------- Aufgabe anzeigen ----------
// Zeichnet Frage, Eingabe und nach dem Prüfen das Ergebnis. beiErgebnis(anteil) wird genau einmal aufgerufen.
// notiz = { lesen(), schreiben(text) } speichert den eigenen Text bei offenen Fragen.
export function aufgabeZeigen(el, a, notiz, beiErgebnis) {
  el.innerHTML = `<section class="feld frage">${a.frage}
      ${a.punkte ? `<p class="leise">${zahl(a.punkte)} Punkte, also etwa ${zahl(a.punkte)} Minuten</p>` : ""}</section>
    <div class="loesen"></div><div class="ergebnisfeld"></div>`;
  TYPEN[a.typ](el.querySelector(".loesen"), a, (anteil, html = "", titel = "") => {
    const urteil = anteil >= 1 ? "✅ Richtig!" : anteil >= GESCHAFFT_AB ? "✅ Fast alles richtig." : "❌ Noch nicht. Schau dir den Weg an.";
    el.querySelector(".ergebnisfeld").innerHTML = `<section class="feld"><b>${titel ? `${titel} ${anteil >= GESCHAFFT_AB ? "✅" : "❌"}` : urteil}</b>
      ${html || ""}${anteil < GESCHAFFT_AB ? `<p class="leise">Die Aufgabe kommt beim Wiederholen noch einmal.</p>` : ""}<div class="quelle">${a.quelle}</div></section>`;
    beiErgebnis(anteil);
  }, notiz);
}
