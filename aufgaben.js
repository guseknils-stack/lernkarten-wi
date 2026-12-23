// PaukBär – Aufgabentypen für die Vorlesungen: zuordnen, mehrere richtige, eine richtige, Reihenfolge,
// Kopfrechnen und offene Frage mit Punkten.
// Regel von Nils: nichts, wofür man Taschenrechner oder Papier braucht. Das große Rechnen übt er getrennt.
// aufgabeZeigen() zeichnet eine Aufgabe in ein Feld der Seite, prüft die Antwort und zeigt die Lösung.
// Die Texte kommen aus den Dateien unter data/ (z. B. data/logistik-vl01.json) und dürfen HTML enthalten (z. B. <b>), deshalb hier kein esc().

// ---------- Einstellungen ----------
export const GESCHAFFT_AB = 0.75; // ab diesem Anteil gilt eine Aufgabe als gelöst

// ---------- Hilfsfunktionen ----------
// Zahl auf Deutsch schreiben, z. B. 1234.5 -> "1.234,5"
const zahl = (x) => x.toLocaleString("de-DE", { maximumFractionDigits: 2 });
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
  let t = text.replace(/[\s€]/g, "");
  if (!t) return NaN;
  if (t.includes(",")) t = t.replace(/\./g, "").replace(",", ".");
  else if (/^-?\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, ""); // 1.234 ist hier Tausend, nicht 1,234
  return Number(t);
}
// Kleine Rundungsfehler sind erlaubt. Bei ganzen Zahlen zählt alles, was gerundet stimmt.
const zahlStimmt = (text, f) => Math.abs(zahlLesen(text) - f.ergebnis) <= (f.toleranz ?? (Number.isInteger(f.ergebnis) ? 0.4 : 0.006));

// Eingabezeile für eine Zahl
const zahlFeld = (f, i) => `<label class="zahlfeld"><span>${f.name}</span>
  <input class="eingabe" data-zahl="${i}" inputmode="decimal" autocomplete="off"><span class="leise">${f.einheit || ""}</span></label>`;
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

  // Kopfrechnen mit einem oder mehreren Zahlenfeldern. Nur Zahlen nehmen, die ohne Taschenrechner und Papier gehen.
  rechnen(el, a, fertig) {
    el.innerHTML = a.felder.map(zahlFeld).join("");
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
    el.innerHTML = `<label class="leise" for="eigene-antwort">Sag deine Antwort laut oder tipp Stichworte ein.</label><textarea class="eingabe" id="eigene-antwort" rows="6"></textarea>`;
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

};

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
