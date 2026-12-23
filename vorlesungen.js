// PaukBär – die Klausurfächer (zurzeit Logistik und BPM / MSIM).
// Aufbau: Kapitel (Vorlesung oder Block) -> Lernziele -> je Lernziel erst Verstehen, dann Lernkarten, dann Aufgaben.
// Dazu Wiederholen (was heute fällig ist), Gemischt üben und Nachschlagen.
//
// Alle Klausurfächer benutzen denselben Code. Ein Fach ist ein Klausurfach, wenn es in data/faecher.json ein
// "kuerzel" hat. Seine Datei (z. B. data/logistik.json) nennt im Feld "vorlesungen" die Dateien der Kapitel.
// Ein neues Kapitel oder ein neues Klausurfach braucht also keinen neuen Code (Anleitung in README.md).
// Die Texte sind selbst formuliert, Übungen und Zahlen selbst erstellt. Bitte keine Foliengrafiken und
// keinen wörtlichen Folientext einbauen, die Seite ist öffentlich.
//
// Jede Karte und Aufgabe wird wie überall in der App über verbuchen() gespeichert.
// Zeichen ° in den Texten = eigene Folgerung, steht nicht in den Folien.

import { bildSVG } from "./bilder.js";
import { KOPFRECHNUNGEN } from "./kopfrechnen.js";
import { aufgabeZeigen, GESCHAFFT_AB } from "./aufgaben.js";

// ---------- Einstellungen ----------
// Nach so vielen Tagen kommt eine Karte wieder, je nach Stufe (0 = falsch, 3 = sitzt gut)
const WIEDER_NACH = [0, 1, 4, 10];
const WIEDERHOLEN_KARTEN = 20;  // höchstens so viele fällige Karten in einer Runde
const WIEDERHOLEN_AUFGABEN = 5; // höchstens so viele misslungene Aufgaben in einer Runde
const GEMISCHT_AUFGABEN = 8;    // so viele Aufgaben bei "Gemischt üben"

// Werkzeuge aus app.js (Speicher, Anzeige, Hilfsfunktionen), werden einmal beim Start übergeben
let W = null;
export function vorlesungenEinrichten(werkzeuge) { W = werkzeuge; }

// ---------- Daten ----------
// Kennungen entstehen aus Kürzel und Position in der Datei, z. B. vl2-3-k1 = VL 2, Lernziel 3, Karte 1 (a = Aufgabe)
// oder bm1-2-a1 = BPM / MSIM, Block 1, Lernziel 2, Aufgabe 1.
// Daran hängt der Lernfortschritt. Deshalb neue Karten und Aufgaben immer HINTEN anhängen, nie dazwischen.
// Fällt eine Aufgabe weg, bleibt an ihrer Stelle { "typ": "entfernt" } stehen. So behalten die anderen ihre Nummer.
//
// laden() liefert ein Klausurfach f mit: id, kuerzel, titel, pruefung, testdatum (aus faecher.json),
// einheit, name, mehrzahl, hinweis, buchstaben (aus der Datei des Fachs) und liste = alle Kapitel mit Inhalt.
const GELADEN = {};
async function laden(fachId) {
  if (GELADEN[fachId]) return GELADEN[fachId];
  const daten = await W.fachLaden(fachId);
  const f = { ...daten, ...W.fachInfo(fachId) };
  f.liste = await Promise.all(daten.vorlesungen.map(async (datei) => (await fetch(datei)).json()));
  f.liste.forEach((v) => v.lernziele.forEach((lz, i) => {
    // Bei BPM / MSIM heißen die Lernziele 1a, 1b … statt 1.1, 1.2. Sonst verwechselt man sie mit den Nummern der Lernziel-Liste.
    const nr = f.buchstaben ? `${v.nr}${"abcdefghijkl"[i]}` : `${v.nr}.${i + 1}`;
    Object.assign(lz, { id: `${f.kuerzel}${v.nr}-${i + 1}`, nr, vl: v, fach: fachId });
    lz.karten.forEach((k, j) => Object.assign(k, { id: `${lz.id}-k${j + 1}`, lz, fach: fachId }));
    lz.aufgaben.forEach((a, j) => Object.assign(a, { id: `${lz.id}-a${j + 1}`, lz, fach: fachId }));
    lz.aufgaben = lz.aufgaben.filter((a) => a.typ !== "entfernt"); // erst nach dem Nummerieren
  }));
  GELADEN[fachId] = f;
  return f;
}
const alleLernziele = (liste) => liste.flatMap((v) => v.lernziele);
const alleKarten = (liste) => alleLernziele(liste).flatMap((lz) => lz.karten);
const alleAufgaben = (liste) => alleLernziele(liste).flatMap((lz) => lz.aufgaben);

// ---------- Fortschritt ----------
// Eigener Teil im gemeinsamen Speicher S: gelesen (Verstehen-Schritt), zuletzt (Datum je Karte/Aufgabe), notizen (eigene Antworten)
function stand() {
  if (!W.S.vorlesung) W.S.vorlesung = { gelesen: {}, zuletzt: {}, notizen: {} };
  return W.S.vorlesung;
}
const eintrag = (x) => W.S.karten[`${x.fach}:${x.id}`];
const stufe = (x) => eintrag(x)?.stufe ?? 0;
const gesehen = (x) => !!eintrag(x);
const gelesen = (lz) => !!stand().gelesen[lz.id];
// Karten sitzen ab zweimal netto richtig. Aufgaben dauern länger, da reicht einmal gelöst.
const karteSitzt = (k) => stufe(k) >= 2;
const aufgabeGeloest = (a) => stufe(a) >= 1;

function merken(x, richtig) {
  W.verbuchen(x.fach, x.id, richtig);
  stand().zuletzt[x.id] = W.heute();
  W.speichern();
}
// Fällig = schon einmal gesehen und der Abstand für die Stufe ist vorbei
const faellig = (k) => gesehen(k) && W.tageZwischen(stand().zuletzt[k.id] || W.heute(), W.heute()) >= WIEDER_NACH[stufe(k)];
const faelligeKarten = (liste) => alleKarten(liste).filter(faellig);
const misslungeneAufgaben = (liste) => alleAufgaben(liste).filter((a) => gesehen(a) && !aufgabeGeloest(a));

// Anteil 0 bis 1 über mehrere Lernziele. Eine Karte zählt nach dem ersten Mal richtig schon halb.
function anteil(lernziele) {
  let geschafft = 0, gesamt = 0;
  lernziele.forEach((lz) => {
    geschafft += (gelesen(lz) ? 1 : 0) + lz.karten.reduce((s, k) => s + Math.min(2, stufe(k)) / 2, 0) + lz.aufgaben.filter(aufgabeGeloest).length;
    gesamt += 1 + lz.karten.length + lz.aufgaben.length;
  });
  return geschafft / gesamt;
}
const prozent = (lernziele) => Math.floor(anteil(lernziele) * 100);
const angefangen = (lz) => gelesen(lz) || lz.karten.some(gesehen) || lz.aufgaben.some(gesehen);
const ampel = (lernziele) => (anteil(lernziele) === 1 ? "gruen" : lernziele.some(angefangen) ? "gelb" : "rot");
// Ein Lernziel ist einmal durchgearbeitet, wenn alles darin mindestens einmal dran war
const durch = (lz) => gelesen(lz) && [...lz.karten, ...lz.aufgaben].every(gesehen);
const naechstes = (liste) => alleLernziele(liste).find((lz) => !durch(lz));

// ---------- Bausteine der Anzeige ----------
const punktliste = (zeilen) => `<ul>${zeilen.map((z) => `<li>${z}</li>`).join("")}</ul>`;
const lernzielTitel = (lz) => `${lz.nr} ${lz.titel}`;
const mehrzahl = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;
// Eselsbrücke unter einer Karte, falls es eine gibt
const merkhilfe = (k) => (k.merke ? `<p class="merke"><b>🧠 Eselsbrücke:</b> ${k.merke}</p>` : "");
// Rückseite einer Karte: Antwort, Warum, Eselsbrücke, Quelle
const rueckseite = (k) => `${punktliste(k.antwort)}<p class="warum"><b>Warum?</b> ${k.warum}</p>${merkhilfe(k)}<div class="quelle">Quelle: ${k.quelle}</div>`;

// Für den Bären auf der Startseite: je Klausurfach, wie viele Lernziele komplett sitzen (grüne Ampel) und wie viele es gibt
export async function lernzieleGeschafft(fachIds) {
  return Promise.all(fachIds.map(async (id) => {
    const alle = alleLernziele((await laden(id)).liste);
    return { geschafft: alle.filter((lz) => ampel([lz]) === "gruen").length, gesamt: alle.length };
  }));
}

// Kasten oben auf der Fachseite: Wiederholen, was fällig ist, oder beim nächsten Lernziel weitermachen
function weiterKasten(f) {
  const liste = f.liste, lz = naechstes(liste), alle = alleLernziele(liste), n = faelligeKarten(liste).length + misslungeneAufgaben(liste).length;
  return `<section class="feld">
      <h3>🎓 ${f.pruefung}: ${f.name} ${liste[0].nr} bis ${liste.at(-1).nr}</h3>
      <p class="leise">${mehrzahl(alle.length, "Lernziel", "Lernziele")}, je mit Erklärung, Lernkarten und Aufgaben. Geschafft: ${prozent(alle)}%</p>
      <div class="balken"><span style="width:${prozent(alle)}%"></span></div>
      <div class="abstand"></div>
      ${n ? `<button class="knopf" data-los="${f.kuerzel}/wiederholen">🔁 Wiederholen (${n})</button><div class="abstand"></div>` : ""}
      ${lz ? `<button class="knopf ${n ? "zweit" : ""}" data-los="${f.kuerzel}/lernziel/${lz.id}">${alle.some(angefangen) ? "Weiter" : "Los geht’s"}: ${W.esc(lernzielTitel(lz))}</button>` : ""}
      <p class="leise">${n ? "Zuerst wiederholen, dann neuen Stoff." : "Heute ist nichts zu wiederholen."} Karten kommen nach 1, 4 und 10 Tagen von selbst wieder.</p>
    </section>`;
}

// ---------- Startseite des Fachs: weiterlernen und alle Kapitel ----------
function uebersicht(f) {
  const datum = new Date(f.testdatum + "T12:00").toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long" });
  W.zeige(`
    ${W.kopf(f.titel, "start")}
    <p class="leise" style="margin-top:-6px">${f.pruefung} am ${datum} · ${W.countdownText(f.testdatum)}</p>
    ${f.hinweis ? `<p>${f.hinweis}</p>` : ""}
    ${weiterKasten(f)}
    ${klausurKnopf(f)}
    ${f.liste.map((v) => `<button class="feld fach paket" data-los="${f.kuerzel}/${v.nr}">
        <span class="ampel ${ampel(v.lernziele)}"></span>
        <span class="info"><span class="leise">${f.einheit} ${v.nr}${v.herkunft ? ` · ${v.herkunft}` : ""}</span><br><span class="titel">${W.esc(v.titel)}</span>
          <div class="balken"><span style="width:${prozent(v.lernziele)}%"></span></div></span>
        <span class="leise">${prozent(v.lernziele)}%</span>
      </button>`).join("")}
    <button class="knopf zweit" data-los="${f.kuerzel}/gemischt">🎲 Gemischt üben (${GEMISCHT_AUFGABEN} Aufgaben)</button>
    <div class="abstand"></div>
    <button class="knopf zweit" data-los="${f.kuerzel}/nachschlagen">📖 Nachschlagen</button>
    <p class="leise">° heißt: eigene Folgerung, steht so nicht in den Folien.${alleKarten(f.liste).some((k) => k.merke) ? " Auch die Eselsbrücken 🧠 sind selbst ausgedacht." : ""}</p>
  `);
}

// ---------- Ein Kapitel mit seinen Lernzielen ----------
// Ein Lernziel als Feld: Ampel, Titel und drei Knöpfe, um direkt zu einem Teil zu springen
function lernzielFeld(f, lz) {
  const chip = (teil, text, fertig) => `<button class="chip ${fertig ? "an" : ""}" data-los="${f.kuerzel}/lernziel/${lz.id}/${teil}">${text}${fertig ? " ✓" : ""}</button>`;
  const k = lz.karten.filter(karteSitzt).length, a = lz.aufgaben.filter(aufgabeGeloest).length;
  const info = [lz.klausur && `🎯 ${lz.klausur}`, lz.stufe && `Stufe: ${W.esc(lz.stufe)}`, lz.liste && `Lernziel ${lz.liste} in der Lernziel-Liste`].filter(Boolean);
  return `<section class="feld">
    <button class="fach paket schlicht" data-los="${f.kuerzel}/lernziel/${lz.id}"><span class="ampel ${ampel([lz])}"></span>
      <span class="info"><span class="titel">${W.esc(lernzielTitel(lz))}</span>${info.map((t) => `<br><span class="leise">${t}</span>`).join("")}</span></button>
    <div class="chips">${chip("verstehen", "Verstehen", gelesen(lz))}${chip("karten", `Karten ${k}/${lz.karten.length}`, k === lz.karten.length)}${chip("aufgaben", `Aufgaben ${a}/${lz.aufgaben.length}`, a === lz.aufgaben.length)}</div>
  </section>`;
}
const wannGeschafft = `<p class="leise">Eine Karte sitzt, wenn du sie zweimal mehr richtig als falsch hattest. Eine Aufgabe ist gelöst, wenn du mindestens ${GESCHAFFT_AB * 100} % hast.</p>`;

// Alle Lernziele eines Kapitels
function kapitel(f, nr) {
  const v = f.liste.find((x) => x.nr === +nr);
  if (!v) return uebersicht(f);
  W.zeige(`
    ${W.kopf(`${f.einheit} ${v.nr}: ${v.titel}`, `fach/${f.id}`)}
    <p>${v.kern}</p>
    ${v.lernziele.map((lz) => lernzielFeld(f, lz)).join("")}
    ${wannGeschafft}
  `);
}

// ---------- Nur Themen aus alten Klausuren ----------
// Lernziele mit dem Feld "klausur" kamen in einer alten Klausur vor. Wenn die Zeit knapp wird, sind sie zuerst dran.
const klausurZiele = (f) => alleLernziele(f.liste).filter((lz) => lz.klausur);
function klausurKnopf(f) {
  const ziele = klausurZiele(f);
  return ziele.length ? `<button class="knopf zweit" data-los="${f.kuerzel}/klausur">🎯 Nur Themen aus alten Klausuren (${ziele.length}, ${prozent(ziele)}%)</button><div class="abstand"></div>` : "";
}
function klausurthemen(f) {
  W.zeige(`
    ${W.kopf("🎯 Aus alten Klausuren", `fach/${f.id}`)}
    <p>Diese Lernziele kamen in einer alten Klausur vor oder ihre Formel steht in deren Formelsammlung. Wenn die Zeit knapp wird, fang hier an. Eine Garantie ist das nicht: Es können auch andere Themen drankommen.</p>
    ${klausurZiele(f).map((lz) => lernzielFeld(f, lz)).join("")}
    ${wannGeschafft}
  `);
}

// ---------- Lernrunde ----------
// Zeigt immer nur einen Schritt: Verstehen, Karte oder Aufgabe.
// schritte: Liste aus { art: "verstehen" | "karte" | "aufgabe", x: Lernziel, Karte oder Aufgabe }
const ARTNAME = { verstehen: "Verstehen", karte: "Karte", aufgabe: "Aufgabe" };
const alsKarte = (x) => ({ art: "karte", x });
const alsAufgabe = (x) => ({ art: "aufgabe", x });

// Macht aus einem Eintrag der Datendatei eine fertige Aufgabe. Kopfrechnungen würfeln dabei neue Zahlen.
const fertigeAufgabe = (a) => (a.typ === "kopf" ? { ...KOPFRECHNUNGEN[a.name](), quelle: a.quelle } : a);

function runde({ titel, zurueck, schritte, start = 0, ende }) {
  let pos = start;

  // Zeichnet die Kopfzeile und den Inhalt. Oben sieht man, der wievielte Schritt es ist.
  const zeichnen = (html) => {
    const s = schritte[pos], gleiche = schritte.filter((x) => x.art === s.art);
    const lz = s.art === "verstehen" ? s.x : s.x.lz;
    W.zeige(`
      ${W.kopf(titel || lernzielTitel(lz), zurueck)}
      <div class="schritte">${schritte.map((x, i) => `<span class="${i < pos ? "war" : i === pos ? "ist" : ""}"></span>`).join("")}</div>
      <div class="fortschritt">${ARTNAME[s.art]}${s.art === "verstehen" ? "" : ` ${gleiche.indexOf(s) + 1} von ${gleiche.length}`}${titel ? ` · Lernziel ${lz.nr}` : ""}</div>
      ${html}`);
  };
  const weiter = () => { pos++; pos < schritte.length ? zeigen() : ende(); };

  // Schritt 1: Erklärung lesen, Denkfrage beantworten
  const verstehen = (lz) => {
    const v = lz.verstehen;
    zeichnen(`
      <section class="feld lerntext">${v.text}${v.bild ? `${bildSVG(v.bild, v.bildtext)}<p class="leise mitte">${v.bildtext}</p>` : ""}</section>
      <section class="feld"><h3>🤔 Denkfrage</h3><p>${v.denkfrage}</p>
        <button class="knopf zweit" id="aufdecken">Antwort zeigen</button><div id="denkantwort" hidden><p>${v.antwort}</p></div>
        <div class="quelle">Quelle: ${v.quelle}</div></section>
      <button class="knopf" id="weiter">Verstanden, weiter</button>`);
    document.getElementById("aufdecken").onclick = (e) => { e.target.hidden = true; document.getElementById("denkantwort").hidden = false; };
    document.getElementById("weiter").onclick = () => { stand().gelesen[lz.id] = W.heute(); W.speichern(); weiter(); };
  };

  // Schritt 2: Lernkarte. Falsch gewusst kommt sie am Ende der Karten noch einmal (nicht nach den Aufgaben).
  const karte = (k, umgedreht = false) => {
    zeichnen(`
      <section class="feld karteikarte"><div class="begriff lang">${k.frage}</div>
        ${umgedreht ? `<div class="antwort">${rueckseite(k)}</div>`
          : `<p class="leise">Sag die Antwort laut. Dann dreh um.</p>`}</section>
      ${umgedreht ? `<div class="reihe"><button class="knopf rot" id="nein">Nicht gewusst</button><button class="knopf gruen" id="ja">Gewusst</button></div>`
        : `<button class="knopf" id="drehen">Umdrehen</button>`}`);
    if (!umgedreht) { document.getElementById("drehen").onclick = () => karte(k, true); return; }
    document.getElementById("ja").onclick = () => { merken(k, true); weiter(); };
    document.getElementById("nein").onclick = () => {
      merken(k, false);
      let platz = pos + 1;
      while (schritte[platz]?.art === "karte") platz++;
      schritte.splice(platz, 0, alsKarte(k));
      weiter();
    };
  };

  // Schritt 3: Aufgabe
  const aufgabe = (a) => {
    zeichnen(`<div id="aufgabe"></div><div id="danach"><button class="knopf zweit" id="weiter">Überspringen</button></div>`);
    const notiz = {
      lesen: () => stand().notizen[a.id] || "",
      schreiben: (text) => { stand().notizen[a.id] = text; W.speichern(); },
    };
    aufgabeZeigen(document.getElementById("aufgabe"), fertigeAufgabe(a), notiz, (wieGut) => {
      merken(a, wieGut >= GESCHAFFT_AB);
      document.getElementById("danach").innerHTML = `<button class="knopf" id="weiter">Weiter</button><div class="abstand"></div>
        <button class="knopf zweit" id="nochmal">${a.typ === "kopf" ? "Nochmal mit neuen Zahlen" : "Nochmal versuchen"}</button>`;
      document.getElementById("weiter").onclick = weiter;
      document.getElementById("nochmal").onclick = () => aufgabe(a);
    });
    document.getElementById("weiter").onclick = weiter;
  };

  const zeigen = () => ({ verstehen, karte, aufgabe }[schritte[pos].art])(schritte[pos].x);
  zeigen();
}

// Ein Lernziel von vorne bis hinten. teil (verstehen, karten, aufgaben) springt direkt zu einem Abschnitt,
// sonst geht es beim ersten Schritt weiter, der noch nicht dran war.
function lernziel(f, id, teil) {
  const alle = alleLernziele(f.liste);
  const lz = alle.find((x) => x.id === id);
  if (!lz) return uebersicht(f);
  const schritte = [{ art: "verstehen", x: lz }, ...lz.karten.map(alsKarte), ...lz.aufgaben.map(alsAufgabe)];
  const sprung = { verstehen: 0, karten: 1, aufgaben: 1 + lz.karten.length }[teil];
  const offen = schritte.findIndex((s) => (s.art === "verstehen" ? !gelesen(lz) : !gesehen(s.x)));
  const danach = alle[alle.indexOf(lz) + 1];
  runde({
    zurueck: `${f.kuerzel}/${lz.vl.nr}`, schritte, start: sprung ?? Math.max(0, offen),
    ende: () => W.zeige(`
      ${W.kopf(`${lz.nr} ist durch 🎉`, `${f.kuerzel}/${lz.vl.nr}`)}
      <section class="feld">
        <p>${lz.karten.filter(karteSitzt).length} von ${lz.karten.length} Karten sitzen, ${lz.aufgaben.filter(aufgabeGeloest).length} von ${lz.aufgaben.length} Aufgaben sind gelöst. Der Rest kommt beim Wiederholen von selbst wieder.</p>
        <h3>Letzter Check</h3><p>Erkläre „${W.esc(lz.titel)}“ laut in drei Sätzen, ohne hinzuschauen. Wo du hängst, liegt deine Lücke.</p></section>
      ${danach ? `<button class="knopf" data-los="${f.kuerzel}/lernziel/${danach.id}">Weiter mit ${W.esc(lernzielTitel(danach))}</button><div class="abstand"></div>` : ""}
      <button class="knopf zweit" data-los="${f.kuerzel}/${lz.vl.nr}">Alle Lernziele: ${f.einheit} ${lz.vl.nr}</button>
      <div class="abstand"></div>
      <button class="knopf zweit" data-los="start">Zum Bären</button>`),
  });
}

// Schluss-Seite für Wiederholen und Gemischt üben
const rundeFertig = (f) => W.zeige(`
  ${W.kopf("Runde geschafft! 🎉", `fach/${f.id}`)}
  <section class="feld"><p>Stark. Mit Abstand wiederholen bringt mehr als alles auf einmal.</p></section>
  <button class="knopf" data-los="fach/${f.id}">Zurück zu ${W.esc(f.titel)}</button>
  <div class="abstand"></div>
  <button class="knopf zweit" data-los="start">Zum Bären</button>`);

// Wiederholen: erst fällige Karten, dann Aufgaben, die noch nicht geklappt haben
function wiederholen(f) {
  const liste = f.liste;
  const schritte = [...W.mischen(faelligeKarten(liste)).slice(0, WIEDERHOLEN_KARTEN).map(alsKarte),
    ...W.mischen(misslungeneAufgaben(liste)).slice(0, WIEDERHOLEN_AUFGABEN).map(alsAufgabe)];
  if (!schritte.length) return uebersicht(f);
  runde({ titel: "🔁 Wiederholen", zurueck: `fach/${f.id}`, schritte, ende: () => rundeFertig(f) });
}

// Gemischt üben: Aufgaben quer durch alles, was schon angefangen ist (am Anfang: alles aus dem ersten Kapitel)
function gemischt(f) {
  const liste = f.liste;
  const begonnen = alleLernziele(liste).filter(angefangen);
  const aufgaben = (begonnen.length ? begonnen : liste[0].lernziele).flatMap((lz) => lz.aufgaben);
  runde({ titel: "🎲 Gemischt üben", zurueck: `fach/${f.id}`, schritte: W.mischen(aufgaben).slice(0, GEMISCHT_AUFGABEN).map(alsAufgabe), ende: () => rundeFertig(f) });
}

// ---------- Nachschlagen ----------
// Alle Lernkarten zum Aufklappen, mit Suche
function nachschlagen(f) {
  const ohneHtml = (t) => t.replace(/<[^>]+>/g, "");
  W.zeige(`
    ${W.kopf("📖 Nachschlagen", `fach/${f.id}`)}
    <input class="eingabe" id="suche" type="search" placeholder="Suchen, z. B. ${W.esc(f.suchbeispiel)}" autocapitalize="off" spellcheck="false">
    <div class="abstand"></div>
    ${f.liste.map((v) => `<section class="feld suchgruppe"><h3>${f.einheit} ${v.nr}: ${W.esc(v.titel)}</h3>
      ${v.lernziele.flatMap((lz) => lz.karten).map((k) => `<details class="schwer" data-text="${W.esc(ohneHtml(`${k.lz.titel} ${k.frage} ${k.antwort.join(" ")} ${k.warum} ${k.merke || ""}`).toLowerCase())}">
        <summary><b>${k.frage}</b></summary>${rueckseite(k)}</details>`).join("")}</section>`).join("")}
    <p class="leise" id="nichts" hidden>Dazu gibt es keine Karte. Probier ein kürzeres Wort.</p>
  `);
  document.getElementById("suche").oninput = (e) => {
    const wort = e.target.value.toLowerCase().trim();
    document.querySelectorAll(".suchgruppe").forEach((gruppe) => {
      const karten = [...gruppe.querySelectorAll("details")];
      karten.forEach((el) => (el.hidden = !el.dataset.text.includes(wort)));
      gruppe.hidden = karten.every((el) => el.hidden);
    });
    document.getElementById("nichts").hidden = !!document.querySelector(".suchgruppe:not([hidden])");
  };
}

// ---------- Navigation innerhalb eines Klausurfachs ----------
// Adressen mit dem Kürzel des Fachs, z. B. für Logistik: #vl, #vl/3, #vl/lernziel/vl2-3(/karten), #vl/wiederholen,
// #vl/gemischt, #vl/nachschlagen. Für BPM / MSIM genauso mit #bm und zusätzlich #bm/klausur.
export async function vorlesungSeite(fachId, teil, a, b) {
  const adresse = location.hash;
  const f = await laden(fachId);
  // Beim ersten Mal dauert das Laden kurz. Ist man inzwischen woanders hingegangen, nichts mehr anzeigen.
  if (location.hash !== adresse) return;
  if (!teil) return uebersicht(f);
  ({ lernziel: () => lernziel(f, a, b), wiederholen: () => wiederholen(f), gemischt: () => gemischt(f), nachschlagen: () => nachschlagen(f), klausur: () => klausurthemen(f) }[teil]
    || (() => kapitel(f, teil)))();
}
