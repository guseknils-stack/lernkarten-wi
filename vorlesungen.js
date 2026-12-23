// PaukBär – das Fach Logistik (Vorbereitung auf die Klausur).
// Aufbau: Vorlesung -> Lernziele -> je Lernziel erst Verstehen, dann Lernkarten, dann Aufgaben.
// Dazu Wiederholen (was heute fällig ist), Gemischt üben und Nachschlagen.
//
// Die Inhalte stehen in data/logistik-vlNN.json. Welche Vorlesungen es gibt, steht in data/logistik.json
// im Feld "vorlesungen". Eine neue Vorlesung braucht also keinen neuen Code (Anleitung in README.md).
// Die Texte sind selbst formuliert, Übungen und Zahlen selbst erstellt. Bitte keine Foliengrafiken und
// keinen wörtlichen Folientext einbauen, die Seite ist öffentlich.
//
// Jede Karte und Aufgabe wird wie überall in der App über verbuchen() gespeichert.
// Zeichen ° in den Texten = eigene Folgerung, steht nicht in den Folien.

import { bildSVG } from "./bilder.js";
import { aufgabeBauen } from "./touren.js";
import { aufgabeZeigen, GESCHAFFT_AB } from "./aufgaben.js";

// ---------- Einstellungen ----------
const FACH = "logistik";
// Nach so vielen Tagen kommt eine Karte wieder, je nach Stufe (0 = falsch, 3 = sitzt gut)
const WIEDER_NACH = [0, 1, 4, 10];
const WIEDERHOLEN_KARTEN = 20;  // höchstens so viele fällige Karten in einer Runde
const WIEDERHOLEN_AUFGABEN = 5; // höchstens so viele misslungene Aufgaben in einer Runde
const GEMISCHT_AUFGABEN = 8;    // so viele Aufgaben bei "Gemischt üben"

// Werkzeuge aus app.js (Speicher, Anzeige, Hilfsfunktionen), werden einmal beim Start übergeben
let W = null;
export function vorlesungenEinrichten(werkzeuge) { W = werkzeuge; }

// ---------- Daten ----------
// Kennungen entstehen aus der Position in der Datei, z. B. vl2-3-k1 = VL 2, Lernziel 3, Karte 1 (a = Aufgabe).
// Daran hängt der Lernfortschritt. Deshalb neue Karten und Aufgaben immer HINTEN anhängen, nie dazwischen.
let VORLESUNGEN = null;
async function laden() {
  if (VORLESUNGEN) return VORLESUNGEN;
  const fach = await W.fachLaden(FACH);
  const liste = await Promise.all(fach.vorlesungen.map(async (datei) => (await fetch(datei)).json()));
  liste.forEach((v) => v.lernziele.forEach((lz, i) => {
    Object.assign(lz, { id: `vl${v.nr}-${i + 1}`, nr: `${v.nr}.${i + 1}`, vl: v });
    lz.karten.forEach((k, j) => Object.assign(k, { id: `${lz.id}-k${j + 1}`, lz }));
    lz.aufgaben.forEach((a, j) => Object.assign(a, { id: `${lz.id}-a${j + 1}`, lz }));
  }));
  VORLESUNGEN = liste;
  return liste;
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
const eintrag = (x) => W.S.karten[`${FACH}:${x.id}`];
const stufe = (x) => eintrag(x)?.stufe ?? 0;
const gesehen = (x) => !!eintrag(x);
const gelesen = (lz) => !!stand().gelesen[lz.id];
// Karten sitzen ab zweimal netto richtig. Aufgaben dauern länger, da reicht einmal gelöst.
const karteSitzt = (k) => stufe(k) >= 2;
const aufgabeGeloest = (a) => stufe(a) >= 1;

function merken(x, richtig) {
  W.verbuchen(FACH, x.id, richtig);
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

// Für den Bären auf der Startseite: wie viele Lernziele komplett sitzen (grüne Ampel) und wie viele es gibt
export async function lernzieleGeschafft() {
  const alle = alleLernziele(await laden());
  return { geschafft: alle.filter((lz) => ampel([lz]) === "gruen").length, gesamt: alle.length };
}

// Kasten oben auf der Logistik-Seite: Wiederholen, was fällig ist, oder beim nächsten Lernziel weitermachen
function weiterKasten(liste) {
  const lz = naechstes(liste), alle = alleLernziele(liste), n = faelligeKarten(liste).length + misslungeneAufgaben(liste).length;
  return `<section class="feld">
      <h3>🎓 Klausur: Vorlesung ${liste[0].nr} bis ${liste.at(-1).nr}</h3>
      <p class="leise">${mehrzahl(alle.length, "Lernziel", "Lernziele")}, je mit Erklärung, Lernkarten und Aufgaben. Geschafft: ${prozent(alle)}%</p>
      <div class="balken"><span style="width:${prozent(alle)}%"></span></div>
      <div class="abstand"></div>
      ${n ? `<button class="knopf" data-los="vl/wiederholen">🔁 Wiederholen (${n})</button><div class="abstand"></div>` : ""}
      ${lz ? `<button class="knopf ${n ? "zweit" : ""}" data-los="vl/lernziel/${lz.id}">${alle.some(angefangen) ? "Weiter" : "Los geht’s"}: ${W.esc(lernzielTitel(lz))}</button>` : ""}
      <p class="leise">${n ? "Zuerst wiederholen, dann neuen Stoff." : "Heute ist nichts zu wiederholen."} Karten kommen nach 1, 4 und 10 Tagen von selbst wieder.</p>
    </section>`;
}

// ---------- Startseite des Fachs: weiterlernen und alle Vorlesungen ----------
async function uebersicht() {
  const liste = await laden(), fach = W.fachInfo(FACH);
  const datum = new Date(fach.testdatum + "T12:00").toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long" });
  W.zeige(`
    ${W.kopf(fach.titel, "start")}
    <p class="leise" style="margin-top:-6px">${fach.pruefung} am ${datum} · ${W.countdownText(fach.testdatum)}</p>
    ${weiterKasten(liste)}
    ${liste.map((v) => `<button class="feld fach paket" data-los="vl/${v.nr}">
        <span class="ampel ${ampel(v.lernziele)}"></span>
        <span class="info"><span class="leise">VL ${v.nr}</span><br><span class="titel">${W.esc(v.titel)}</span>
          <div class="balken"><span style="width:${prozent(v.lernziele)}%"></span></div></span>
        <span class="leise">${prozent(v.lernziele)}%</span>
      </button>`).join("")}
    <button class="knopf zweit" data-los="vl/gemischt">🎲 Gemischt üben (${GEMISCHT_AUFGABEN} Aufgaben)</button>
    <div class="abstand"></div>
    <button class="knopf zweit" data-los="vl/nachschlagen">📖 Nachschlagen</button>
    <p class="leise">° heißt: eigene Folgerung, steht so nicht in den Folien.</p>
  `);
}

// ---------- Eine Vorlesung mit ihren Lernzielen ----------
async function vorlesung(nr) {
  const liste = await laden();
  const v = liste.find((x) => x.nr === +nr);
  if (!v) return uebersicht();
  const chip = (lz, teil, text, fertig) => `<button class="chip ${fertig ? "an" : ""}" data-los="vl/lernziel/${lz.id}/${teil}">${text}${fertig ? " ✓" : ""}</button>`;
  W.zeige(`
    ${W.kopf(`VL ${v.nr}: ${v.titel}`, `fach/${FACH}`)}
    <p>${v.kern}</p>
    ${v.lernziele.map((lz) => {
      const k = lz.karten.filter(karteSitzt).length, a = lz.aufgaben.filter(aufgabeGeloest).length;
      return `<section class="feld">
        <button class="fach paket schlicht" data-los="vl/lernziel/${lz.id}"><span class="ampel ${ampel([lz])}"></span>
          <span class="info"><span class="titel">${W.esc(lernzielTitel(lz))}</span><br><span class="leise">Stufe: ${W.esc(lz.stufe)}</span></span></button>
        <div class="chips">${chip(lz, "verstehen", "Verstehen", gelesen(lz))}${chip(lz, "karten", `Karten ${k}/${lz.karten.length}`, k === lz.karten.length)}${chip(lz, "aufgaben", `Aufgaben ${a}/${lz.aufgaben.length}`, a === lz.aufgaben.length)}</div>
      </section>`;
    }).join("")}
    <p class="leise">Eine Karte sitzt, wenn du sie zweimal mehr richtig als falsch hattest. Eine Aufgabe ist gelöst, wenn du mindestens ${GESCHAFFT_AB * 100} % hast.</p>
  `);
}

// ---------- Lernrunde ----------
// Zeigt immer nur einen Schritt: Verstehen, Karte oder Aufgabe.
// schritte: Liste aus { art: "verstehen" | "karte" | "aufgabe", x: Lernziel, Karte oder Aufgabe }
const ARTNAME = { verstehen: "Verstehen", karte: "Karte", aufgabe: "Aufgabe" };
const alsKarte = (x) => ({ art: "karte", x });
const alsAufgabe = (x) => ({ art: "aufgabe", x });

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
        ${umgedreht ? `<div class="antwort">${punktliste(k.antwort)}<p class="warum"><b>Warum?</b> ${k.warum}</p><div class="quelle">Quelle: ${k.quelle}</div></div>`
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

  // Schritt 3: Aufgabe. Zufallsaufgaben bekommen bei jedem Aufruf neue Zahlen.
  const aufgabe = (a) => {
    zeichnen(`<div id="aufgabe"></div><div id="danach"><button class="knopf zweit" id="weiter">Überspringen</button></div>`);
    const notiz = {
      lesen: () => stand().notizen[a.id] || "",
      schreiben: (text) => { stand().notizen[a.id] = text; W.speichern(); },
    };
    aufgabeZeigen(document.getElementById("aufgabe"), aufgabeBauen(a), notiz, (wieGut) => {
      merken(a, wieGut >= GESCHAFFT_AB);
      document.getElementById("danach").innerHTML = `<button class="knopf" id="weiter">Weiter</button><div class="abstand"></div>
        <button class="knopf zweit" id="nochmal">${a.typ === "zufall" ? "Nochmal mit neuen Zahlen" : "Nochmal versuchen"}</button>`;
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
async function lernziel(id, teil) {
  const liste = await laden(), alle = alleLernziele(liste);
  const lz = alle.find((x) => x.id === id);
  if (!lz) return uebersicht();
  const schritte = [{ art: "verstehen", x: lz }, ...lz.karten.map(alsKarte), ...lz.aufgaben.map(alsAufgabe)];
  const sprung = { verstehen: 0, karten: 1, aufgaben: 1 + lz.karten.length }[teil];
  const offen = schritte.findIndex((s) => (s.art === "verstehen" ? !gelesen(lz) : !gesehen(s.x)));
  const danach = alle[alle.indexOf(lz) + 1];
  runde({
    zurueck: `vl/${lz.vl.nr}`, schritte, start: sprung ?? Math.max(0, offen),
    ende: () => W.zeige(`
      ${W.kopf(`${lz.nr} ist durch 🎉`, `vl/${lz.vl.nr}`)}
      <section class="feld">
        <p>${lz.karten.filter(karteSitzt).length} von ${lz.karten.length} Karten sitzen, ${lz.aufgaben.filter(aufgabeGeloest).length} von ${lz.aufgaben.length} Aufgaben sind gelöst. Der Rest kommt beim Wiederholen von selbst wieder.</p>
        <h3>Letzter Check</h3><p>Erkläre „${W.esc(lz.titel)}“ laut in drei Sätzen, ohne hinzuschauen. Wo du hängst, liegt deine Lücke.</p></section>
      ${danach ? `<button class="knopf" data-los="vl/lernziel/${danach.id}">Weiter mit ${W.esc(lernzielTitel(danach))}</button><div class="abstand"></div>` : ""}
      <button class="knopf zweit" data-los="vl/${lz.vl.nr}">Zur Vorlesung</button>
      <div class="abstand"></div>
      <button class="knopf zweit" data-los="start">Zum Bären</button>`),
  });
}

// Schluss-Seite für Wiederholen und Gemischt üben
const rundeFertig = () => W.zeige(`
  ${W.kopf("Runde geschafft! 🎉", `fach/${FACH}`)}
  <section class="feld"><p>Stark. Mit Abstand wiederholen bringt mehr als alles auf einmal.</p></section>
  <button class="knopf" data-los="fach/${FACH}">Zu den Vorlesungen</button>
  <div class="abstand"></div>
  <button class="knopf zweit" data-los="start">Zum Bären</button>`);

// Wiederholen: erst fällige Karten, dann Aufgaben, die noch nicht geklappt haben
async function wiederholen() {
  const liste = await laden();
  const schritte = [...W.mischen(faelligeKarten(liste)).slice(0, WIEDERHOLEN_KARTEN).map(alsKarte),
    ...W.mischen(misslungeneAufgaben(liste)).slice(0, WIEDERHOLEN_AUFGABEN).map(alsAufgabe)];
  if (!schritte.length) return uebersicht();
  runde({ titel: "🔁 Wiederholen", zurueck: `fach/${FACH}`, schritte, ende: rundeFertig });
}

// Gemischt üben: Aufgaben quer durch alles, was schon angefangen ist (am Anfang: alles aus der ersten Vorlesung)
async function gemischt() {
  const liste = await laden();
  const begonnen = alleLernziele(liste).filter(angefangen);
  const aufgaben = (begonnen.length ? begonnen : liste[0].lernziele).flatMap((lz) => lz.aufgaben);
  runde({ titel: "🎲 Gemischt üben", zurueck: `fach/${FACH}`, schritte: W.mischen(aufgaben).slice(0, GEMISCHT_AUFGABEN).map(alsAufgabe), ende: rundeFertig });
}

// ---------- Nachschlagen ----------
// Alle Lernkarten zum Aufklappen, mit Suche
async function nachschlagen() {
  const liste = await laden();
  const ohneHtml = (t) => t.replace(/<[^>]+>/g, "");
  W.zeige(`
    ${W.kopf("📖 Nachschlagen", `fach/${FACH}`)}
    <input class="eingabe" id="suche" type="search" placeholder="Suchen, z. B. Incoterms" autocapitalize="off" spellcheck="false">
    <div class="abstand"></div>
    ${liste.map((v) => `<section class="feld suchgruppe"><h3>VL ${v.nr}: ${W.esc(v.titel)}</h3>
      ${v.lernziele.flatMap((lz) => lz.karten).map((k) => `<details class="schwer" data-text="${W.esc(ohneHtml(`${k.lz.titel} ${k.frage} ${k.antwort.join(" ")} ${k.warum}`).toLowerCase())}">
        <summary><b>${k.frage}</b></summary>${punktliste(k.antwort)}<p class="warum"><b>Warum?</b> ${k.warum}</p><div class="quelle">Quelle: ${k.quelle}</div></details>`).join("")}</section>`).join("")}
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

// ---------- Navigation innerhalb der Vorlesungen ----------
// Adressen: #vl, #vl/3, #vl/lernziel/vl2-3(/karten), #vl/wiederholen, #vl/gemischt, #vl/nachschlagen
export function vorlesungSeite(teil, a, b) {
  if (!teil) return uebersicht();
  ({ lernziel: () => lernziel(a, b), wiederholen, gemischt, nachschlagen }[teil] || (() => vorlesung(teil)))();
}
