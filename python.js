// PaukBär – der Python-Bereich ("Python-Grundlagen fit halten").
// Aufbau wie eine Vorlesung: 9 Module, jedes mit Modulzielen, Lernteil, Üben, Modultest und
// "Sie wissen jetzt …". Das nächste Modul wird erst freigeschaltet, wenn der Modultest bestanden ist.
// Dazu: Tagesmix zum Fitbleiben, Fehler-Training, Abschlusstest und Nachschlagen (Vokabelliste).
//
// Schwerpunkt (Nils' Wunsch vom 17.11.): Code LESEN statt Pauken. Fragearten: Ausgabe vorhersagen,
// Fehler finden, Fehlermeldung verstehen, welcher Code passt, und ein paar "Schreib den Code"-Karten.
// Die Fragen stehen in data/python.json und werden mit werkzeuge/python_fragen.py erzeugt und geprüft.
//
// Jede beantwortete Frage wird über verbuchen() gespeichert. Richtige Antworten zählen deshalb
// genauso fürs tägliche Trainingsziel des Bären wie Logistik-Karten.

// ---------- Einstellungen ----------
const MODULTEST_FRAGEN = 10;     // so viele Fragen hat ein Modultest
const BESTEHEN_AB = 0.8;         // 80 % richtig = bestanden (8 von 10)
const ABSCHLUSS_FRAGEN = 30;     // Abschlusstest über alle Module
const TAGESMIX_FRAGEN = 10;      // Tagesmix zum Fitbleiben (= genau das tägliche Trainingsziel)
const FEHLERTRAINING_MAX = 15;   // höchstens so viele Fragen im Fehler-Training
const NOCHMAL_ABSTAND = 3;       // falsche Frage kommt beim Üben nach so vielen anderen noch einmal

// Überschrift über jeder Frage, je nach Frageart
const ART = {
  ausgabe: "🖥️ Was gibt der Code aus?",
  fehlertyp: "💥 Was passiert?",
  finden: "🔍 Finde den Fehler",
  meldung: "🇬🇧 Fehlermeldung verstehen",
  welcher: "🧩 Welcher Code passt?",
  wissen: "💡 Wissen",
  karte: "✍️ Schreib den Code",
};
// Bei diesen Fragearten sind die Antworten selbst Code bzw. Ausgaben, also in Schreibmaschinenschrift
const CODE_ANTWORTEN = new Set(["ausgabe", "fehlertyp", "welcher"]);

// Werkzeuge aus app.js (Speicher, Anzeige, Hilfsfunktionen). Werden einmal beim Start übergeben,
// damit python.js nicht alles doppelt enthalten muss.
let W = null;
export function pythonEinrichten(werkzeuge) { W = werkzeuge; }

// ---------- Daten und Fortschritt ----------
let DATEN = null;
async function laden() {
  if (!DATEN) DATEN = await (await fetch("data/python.json")).json();
  return DATEN;
}
// Python-Fortschritt im gemeinsamen Speicher S: bestandene Module und Testergebnisse
function stand() {
  if (!W.S.python) W.S.python = { bestanden: {}, abschluss: null };
  return W.S.python;
}
const bestanden = (nr) => !!stand().bestanden[nr];
// Modul 1 ist immer offen, jedes weitere erst, wenn das vorige bestanden ist
const offen = (nr) => nr === 1 || bestanden(nr - 1);
const stufe = (q) => W.S.karten[`python:${q.id}`]?.stufe ?? 0;
const fehler = (q) => W.S.karten[`python:${q.id}`]?.falsch ?? 0;
const gesehen = (q) => !!W.S.karten[`python:${q.id}`];
// "Sitzt" = mindestens zweimal netto richtig (wie die grüne Ampel bei Logistik)
const sitzt = (q) => stufe(q) >= 2;
const unsicher = (q) => fehler(q) > 0 && !sitzt(q);
// Wie viel Prozent der Fragen eines Moduls schon sitzen
const modulQuote = (m) => Math.round((m.fragen.filter(sitzt).length / m.fragen.length) * 100);
const alleFragen = (d) => d.module.flatMap((m) => m.fragen.map((q) => ({ ...q, modul: m.nr })));
// Für Tests nur Multiple-Choice-Fragen (die Schreib-Karten bewertet man selbst, das passt nicht in einen Test)
const mcFragen = (liste) => liste.filter((q) => q.typ !== "karte");

// ---------- Bausteine der Anzeige ----------
const codeBlock = (code) => (code ? `<pre class="code">${W.esc(code)}</pre>` : "");
const kursBadge = (q) => (q.kurs ? `<span class="badge">aus deinem Kurs</span>` : "");

// Mischt die Antworten einer Frage. In der Datei steht die richtige immer zuerst.
function frageBauen(q) {
  return { q, optionen: W.mischen(q.optionen.map((text, i) => ({ text, richtig: i === 0 }))) };
}

// Zeichnet eine Multiple-Choice-Frage. Nach der Wahl: richtig/falsch markieren und Erklärung zeigen.
// mitAuswertung = false im Test: Dort sieht man die Lösung erst am Ende.
function frageHtml(f, gewaehlt, mitAuswertung = true) {
  const q = f.q;
  const beantwortet = gewaehlt !== undefined && mitAuswertung;
  const code = CODE_ANTWORTEN.has(q.typ) ? " code-antwort" : "";
  return `
    <section class="feld">
      <div class="py-art">${ART[q.typ]} ${kursBadge(q)}</div>
      ${ART[q.typ].endsWith(q.frage) ? "" : `<h2 class="py-frage">${W.esc(q.frage)}</h2>`}
      ${codeBlock(q.code)}
    </section>
    ${f.optionen.map((o, i) => {
      const kl = beantwortet ? (o.richtig ? "richtig" : i === gewaehlt ? "falsch" : "") : "";
      return `<button class="option${code} ${kl}" data-i="${i}" ${beantwortet ? "disabled" : ""}><b>${"ABCD"[i]})</b> ${W.esc(o.text)}</button>`;
    }).join("")}
    ${beantwortet ? `<section class="feld">
        <b>${f.optionen[gewaehlt].richtig ? "✅ Richtig!" : "❌ Leider falsch."}</b>
        ${q.meldung ? `<p class="leise">Python meldet:</p><pre class="code">${W.esc(q.meldung)}</pre>` : ""}
        <p>${W.esc(q.erklaerung)}</p>
      </section>` : ""}`;
}
function klicks(beiWahl) {
  document.querySelectorAll(".option").forEach((b) => (b.onclick = () => beiWahl(+b.dataset.i)));
}

// ---------- Übersicht ----------
async function uebersicht() {
  const d = await laden();
  const alle = alleFragen(d);
  const anzahlUnsicher = alle.filter(unsicher).length;
  const alleBestanden = d.module.every((m) => bestanden(m.nr));
  const a = stand().abschluss;
  W.zeige(`
    ${W.kopf(d.titel, "start")}
    <p class="leise" style="margin-top:-6px">${W.esc(d.untertitel)} · ${alle.length} Fragen in ${d.module.length} Modulen</p>
    <section class="feld">
      <h3>🏋️ Fit bleiben</h3>
      <p class="leise">${TAGESMIX_FRAGEN} gemischte Fragen aus deinen freigeschalteten Modulen. Unsichere Fragen kommen bevorzugt. Jede richtige Antwort zählt fürs Trainingsziel des Bären.</p>
      <button class="knopf" data-los="py/mix">Tagesmix starten</button>
      <div class="abstand"></div>
      <button class="knopf zweit" data-los="py/fehler" ${anzahlUnsicher ? "" : "disabled"}>🎯 Fehler-Training${anzahlUnsicher ? ` (${anzahlUnsicher} unsicher)` : ""}</button>
    </section>
    ${d.module.map((m) => {
      const zu = !offen(m.nr), q = modulQuote(m);
      const status = bestanden(m.nr) ? "✅" : zu ? "🔒" : "▶️";
      return `<button class="feld fach paket" ${zu ? "disabled" : `data-los="py/modul/${m.nr}"`} style="${zu ? "opacity:.5" : ""}">
        <span class="symbol" style="font-size:26px;width:44px;height:44px">${m.symbol}</span>
        <span class="info"><span class="titel">${m.nr}. ${W.esc(m.titel)}</span>
          <div class="balken"><span style="width:${q}%"></span></div></span>
        <span class="leise">${status}</span>
      </button>`;
    }).join("")}
    <section class="feld">
      <h3>🏁 Abschlusstest</h3>
      <p class="leise">${ABSCHLUSS_FRAGEN} Fragen aus allen Modulen, ab ${BESTEHEN_AB * 100} % bestanden. ${alleBestanden ? "Alle Module bestanden, los geht's!" : "Wird freigeschaltet, wenn alle Modultests bestanden sind."}</p>
      ${a ? `<p class="leise">Letzter Versuch: ${a.richtig}/${a.gesamt} ${a.richtig / a.gesamt >= BESTEHEN_AB ? "✅ bestanden" : ""}</p>` : ""}
      <button class="knopf" data-los="py/abschluss" ${alleBestanden ? "" : "disabled"}>Abschlusstest starten</button>
    </section>
    <button class="knopf zweit" data-los="py/nachschlagen">📖 Nachschlagen: Python-Vokabeln</button>
    <p class="leise">Tipp: Du kannst bei jedem offenen Modul direkt den Modultest machen. Was du aus dem Kurs schon kannst, ist so schnell freigeschaltet.</p>
  `);
}

// ---------- Modulseite ----------
async function modulSeite(nr) {
  const d = await laden();
  const m = d.module.find((x) => x.nr === +nr);
  if (!offen(m.nr)) return uebersicht();
  const naechstes = d.module.find((x) => x.nr === m.nr + 1);
  W.zeige(`
    ${W.kopf(`${m.symbol} Modul ${m.nr}`, "fach/python")}
    <h2 style="margin:-4px 0 12px">${W.esc(m.titel)}</h2>
    <section class="feld">
      <h3>🎯 Modulziele</h3>
      <ul>${m.ziele.map((z) => `<li>${W.esc(z)}</li>`).join("")}</ul>
    </section>
    <button class="knopf zweit" data-los="py/lernen/${m.nr}/0">📘 Lernen (${m.lernen.length} Lernkarten)</button>
    <div class="abstand"></div>
    <button class="knopf zweit" data-los="py/ueben/${m.nr}">🔁 Üben mit Erklärungen (${m.fragen.length} Fragen)</button>
    <div class="abstand"></div>
    <button class="knopf" data-los="py/test/${m.nr}">📝 Modultest (${MODULTEST_FRAGEN} Fragen, ab ${Math.round(BESTEHEN_AB * MODULTEST_FRAGEN)} richtig bestanden)</button>
    <div class="abstand"></div>
    <section class="feld">
      <p class="leise" style="margin:0">Fortschritt: ${modulQuote(m)} % der Fragen sitzen · ${bestanden(m.nr) ? "✅ Modultest bestanden" : "Modultest noch offen"}</p>
    </section>
    ${bestanden(m.nr) ? wissenJetzt(m) : ""}
    ${bestanden(m.nr) && naechstes ? `<button class="knopf" data-los="py/modul/${naechstes.nr}">Weiter zu Modul ${naechstes.nr}: ${W.esc(naechstes.titel)}</button>` : ""}
  `);
}
function wissenJetzt(m) {
  return `<section class="feld"><h3>🎓 Sie wissen jetzt …</h3><ul>${m.wissen_jetzt.map((z) => `<li>… ${W.esc(z)}</li>`).join("")}</ul></section>`;
}

// ---------- Lernkarten ----------
// Eine Lernkarte nach der anderen: kurze Erklärung + Code-Beispiel. Kein Bewerten, nur Lesen.
async function lernen(nr, pos) {
  const d = await laden();
  const m = d.module.find((x) => x.nr === +nr);
  const i = Math.max(0, Math.min(+pos || 0, m.lernen.length - 1));
  const k = m.lernen[i];
  const letzte = i === m.lernen.length - 1;
  W.zeige(`
    ${W.kopf(`Modul ${m.nr} · Lernen`, `py/modul/${m.nr}`)}
    <div class="fortschritt">Lernkarte ${i + 1} von ${m.lernen.length}</div>
    <section class="feld">
      <h2>${W.esc(k.titel)}</h2>
      <p>${W.esc(k.text)}</p>
      ${codeBlock(k.code)}
    </section>
    <div class="reihe">
      <button class="knopf zweit" ${i === 0 ? "disabled" : `data-los="py/lernen/${m.nr}/${i - 1}"`}>‹ Zurück</button>
      ${letzte ? `<button class="knopf" data-los="py/ueben/${m.nr}">Jetzt üben</button>` : `<button class="knopf" data-los="py/lernen/${m.nr}/${i + 1}">Weiter ›</button>`}
    </div>
  `);
}

// ---------- Üben (mit sofortiger Erklärung) ----------
// Wird für "Üben", "Tagesmix" und "Fehler-Training" benutzt. Falsch beantwortete Fragen kommen
// nach NOCHMAL_ABSTAND anderen Fragen noch einmal (sofort wiederholen bringt wenig).
// Schreib-Karten: Aufgabe lesen, im Kopf oder auf Papier lösen, dann Lösung zeigen und selbst bewerten.
function ueben(liste, titel, zurueck) {
  const stapel = W.mischen(liste);
  const nochmal = new Set();
  let pos = 0, richtig = 0, gesamt = 0;

  const verbuchen = (q, ok) => {
    W.verbuchen("python", q.id, ok); gesamt++;
    if (ok) richtig++;
    else if (!nochmal.has(q.id)) {
      nochmal.add(q.id);
      stapel.splice(Math.min(stapel.length, pos + 1 + NOCHMAL_ABSTAND), 0, q);
    }
  };
  const weiter = () => { pos++; pos < stapel.length ? zeigen() : ende(); };
  const kopfzeile = () => `${W.kopf(titel, zurueck)}<div class="fortschritt">Frage ${pos + 1} von ${stapel.length} · ${richtig} richtig</div>`;

  const zeigen = (f = null, gewaehlt) => {
    const q = stapel[pos];
    if (q.typ === "karte") return karte(q);
    f = f || frageBauen(q);
    const beantwortet = gewaehlt !== undefined;
    W.zeige(`${kopfzeile()}${frageHtml(f, gewaehlt)}${beantwortet ? `<button class="knopf" id="weiter">Weiter</button>` : ""}`);
    if (!beantwortet) klicks((i) => { verbuchen(q, f.optionen[i].richtig); zeigen(f, i); });
    else document.getElementById("weiter").onclick = weiter;
  };

  // Schreib-den-Code-Karte: vorne die Aufgabe, hinten Lösungscode und Ausgabe
  const karte = (q, umgedreht = false) => {
    W.zeige(`${kopfzeile()}
      <section class="feld">
        <div class="leise">${ART.karte}</div>
        <h2 class="py-frage">${W.esc(q.frage)}</h2>
        ${umgedreht ? `<div class="antwort">
            <div class="leise">Lösung:</div>${codeBlock(q.code)}
            ${q.ausgabe ? `<div class="leise">Ausgabe:</div><pre class="code ausgabe">${W.esc(q.ausgabe)}</pre>` : ""}
            <p>${W.esc(q.erklaerung)}</p></div>`
          : `<p class="leise">Schreib den Code im Kopf, auf Papier oder in Jupyter. Dann Lösung zeigen.</p>`}
      </section>
      ${umgedreht ? `<div class="reihe"><button class="knopf rot" id="nein">Hatte ich nicht</button><button class="knopf gruen" id="ja">Hatte ich</button></div>`
        : `<button class="knopf" id="drehen">Lösung zeigen</button>`}`);
    if (!umgedreht) document.getElementById("drehen").onclick = () => karte(q, true);
    else {
      document.getElementById("ja").onclick = () => { verbuchen(q, true); weiter(); };
      document.getElementById("nein").onclick = () => { verbuchen(q, false); weiter(); };
    }
  };

  const ende = () => W.zeige(`
    ${W.kopf("Geschafft! 🎉", zurueck)}
    <section class="feld" style="text-align:center"><div class="ergebnis">${richtig}/${gesamt}</div>
      <p>Antworten richtig. Tägliches Trainingsziel: ${Math.min(W.heuteRichtig(), W.TAGESZIEL)} von ${W.TAGESZIEL} ${W.heuteRichtig() >= W.TAGESZIEL ? "✅" : ""}</p></section>
    <button class="knopf zweit" data-los="${zurueck}">Zurück</button>
    <div class="abstand"></div>
    <button class="knopf zweit" data-los="start">Zum Bären</button>
  `);

  if (!stapel.length) return W.zeige(`${W.kopf(titel, zurueck)}<section class="feld"><p>Hier gibt es gerade nichts zu üben. 👍</p></section>`);
  zeigen();
}

// ---------- Tests (Auswertung erst am Ende) ----------
// art = "modul" (Modultest, schaltet das nächste Modul frei) oder "abschluss"
function test(fragen, titel, zurueck, beiErgebnis) {
  const liste = fragen.map(frageBauen);
  const antworten = [];
  let pos = 0;
  const zeigen = () => {
    W.zeige(`${W.kopf(titel, zurueck)}<div class="fortschritt">Frage ${pos + 1} von ${liste.length}</div>${frageHtml(liste[pos], undefined, false)}`);
    klicks((i) => { antworten[pos] = i; pos++; pos < liste.length ? zeigen() : ende(); });
  };
  const ende = () => {
    let richtig = 0;
    const falsch = [];
    liste.forEach((f, i) => {
      const ok = f.optionen[antworten[i]].richtig;
      W.verbuchen("python", f.q.id, ok);
      ok ? richtig++ : falsch.push({ f, gewaehlt: f.optionen[antworten[i]].text });
    });
    const geschafft = richtig / liste.length >= BESTEHEN_AB;
    const extra = beiErgebnis(richtig, liste.length, geschafft);
    W.speichern();
    const loesung = (f) => f.optionen.find((o) => o.richtig).text;
    W.zeige(`
      ${W.kopf(`${titel} – Ergebnis`, zurueck)}
      <section class="feld" style="text-align:center">
        <div class="ergebnis">${richtig}/${liste.length}</div>
        <p><b>${geschafft ? "✅ Bestanden!" : `❌ Noch nicht bestanden. Du brauchst ${Math.ceil(BESTEHEN_AB * liste.length)} richtige.`}</b></p>
      </section>
      ${extra}
      ${falsch.length ? `<section class="feld"><h3>Das solltest du wiederholen</h3><ul class="fehler">
        ${falsch.map(({ f, gewaehlt }) => `<li><b>${W.esc(f.q.frage)}</b>${codeBlock(f.q.code)}✅ <code>${W.esc(loesung(f))}</code><br><span class="leise">Deine Antwort: ${W.esc(gewaehlt)}</span><br><span class="leise">${W.esc(f.q.erklaerung)}</span></li>`).join("")}
      </ul></section>` : ""}
      <button class="knopf zweit" data-los="${zurueck}">Zurück</button>
    `);
  };
  zeigen();
}

async function modultest(nr) {
  const d = await laden();
  const m = d.module.find((x) => x.nr === +nr);
  if (!offen(m.nr)) return uebersicht();
  const fragen = W.mischen(mcFragen(m.fragen)).slice(0, MODULTEST_FRAGEN);
  const naechstes = d.module.find((x) => x.nr === m.nr + 1);
  test(fragen, `Modultest ${m.nr}`, `py/modul/${m.nr}`, (richtig, gesamt, geschafft) => {
    if (!geschafft) return `<p class="leise">Tipp: Erst „Üben“, dann nochmal versuchen. Die Fragen werden jedes Mal neu gemischt.</p>`;
    const neu = !bestanden(m.nr);
    stand().bestanden[m.nr] = true;
    return `${wissenJetzt(m)}
      ${naechstes ? `${neu ? `<p style="text-align:center"><b>🔓 Modul ${naechstes.nr} ist freigeschaltet!</b></p>` : ""}
        <button class="knopf" data-los="py/modul/${naechstes.nr}">Weiter zu Modul ${naechstes.nr}: ${W.esc(naechstes.titel)}</button><div class="abstand"></div>`
      : `<p style="text-align:center"><b>🏁 Alle Module geschafft! Jetzt wartet der Abschlusstest.</b></p>`}`;
  });
}

async function abschlusstest() {
  const d = await laden();
  // Aus jedem Modul ungefähr gleich viele Fragen, damit nichts zu kurz kommt
  const proModul = Math.ceil(ABSCHLUSS_FRAGEN / d.module.length);
  const fragen = W.mischen(d.module.flatMap((m) => W.mischen(mcFragen(m.fragen)).slice(0, proModul))).slice(0, ABSCHLUSS_FRAGEN);
  test(fragen, "Abschlusstest", "fach/python", (richtig, gesamt, geschafft) => {
    stand().abschluss = { richtig, gesamt, datum: Date.now() };
    return geschafft ? `<p style="text-align:center"><b>🏆 Python-Grundlagen komplett. Stark!</b></p>` : "";
  });
}

// ---------- Tagesmix und Fehler-Training ----------
// Tagesmix: zuerst unsichere Fragen, dann nie gesehene, dann der Rest. Nur aus offenen Modulen.
async function tagesmix() {
  const d = await laden();
  const pool = alleFragen(d).filter((q) => offen(q.modul));
  const rang = (q) => (unsicher(q) ? 0 : !gesehen(q) ? 1 : sitzt(q) ? 3 : 2);
  const sortiert = W.mischen(pool).sort((a, b) => rang(a) - rang(b));
  ueben(sortiert.slice(0, TAGESMIX_FRAGEN), "🏋️ Tagesmix", "fach/python");
}
async function fehlertraining() {
  const d = await laden();
  const liste = alleFragen(d).filter(unsicher).sort((a, b) => fehler(b) - fehler(a)).slice(0, FEHLERTRAINING_MAX);
  ueben(liste, "🎯 Fehler-Training", "fach/python");
}

// ---------- Nachschlagen ----------
// Vokabelliste mit Suche und Filter nach Gruppe. Zum Nachschlagen, nicht zum Pauken.
async function nachschlagen(gruppe) {
  const d = await laden();
  const gruppen = [...new Set(d.vokabeln.map((v) => v.gruppe))];
  const g = gruppe ? decodeURIComponent(gruppe) : "";
  const liste = d.vokabeln.filter((v) => !g || v.gruppe === g);
  W.zeige(`
    ${W.kopf("📖 Python-Vokabeln", "fach/python")}
    <input id="suche" class="eingabe" type="search" placeholder="Suchen, z. B. split oder Liste" autocapitalize="off" spellcheck="false">
    <div class="chips">
      <button class="chip ${g ? "" : "an"}" data-los="py/nachschlagen">Alle</button>
      ${gruppen.map((x) => `<button class="chip ${x === g ? "an" : ""}" data-los="py/nachschlagen/${encodeURIComponent(x)}">${W.esc(x)}</button>`).join("")}
    </div>
    <div id="vokabeln">${liste.map((v) => `
      <section class="feld vokabel" data-text="${W.esc(`${v.wort} ${v.bedeutung} ${v.englisch}`.toLowerCase())}">
        <div class="vok-wort">${W.esc(v.wort)}</div>
        <div>${W.esc(v.bedeutung)}</div>
        <div class="leise">🇬🇧 ${W.esc(v.englisch)}</div>
        <pre class="code">${W.esc(v.beispiel)}</pre>
      </section>`).join("")}</div>
  `);
  document.getElementById("suche").oninput = (e) => {
    const s = e.target.value.toLowerCase().trim();
    document.querySelectorAll(".vokabel").forEach((el) => { el.style.display = !s || el.dataset.text.includes(s) ? "" : "none"; });
  };
}

// ---------- Navigation innerhalb von Python ----------
// Adressen: #fach/python, #py/modul/3, #py/lernen/3/0, #py/ueben/3, #py/test/3, #py/mix, #py/fehler,
// #py/abschluss, #py/nachschlagen(/Gruppe)
export function pythonSeite(teil, a, b) {
  if (!teil) return uebersicht();
  ({
    modul: () => modulSeite(a),
    lernen: () => lernen(a, b),
    ueben: async () => { const d = await laden(); const m = d.module.find((x) => x.nr === +a); offen(m.nr) ? ueben(m.fragen, `Modul ${m.nr} · Üben`, `py/modul/${m.nr}`) : uebersicht(); },
    test: () => modultest(a),
    mix: tagesmix,
    fehler: fehlertraining,
    abschluss: abschlusstest,
    nachschlagen: () => nachschlagen(a),
  }[teil] || uebersicht)();
}
