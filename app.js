// PaukBär – Hauptlogik der App.
// Enthält: Speicher (Lernfortschritt auf dem Gerät), Lernzeit, Bär-Zustand, allgemeine Ansichten
// (Startseite, Trainingskalender) und die Navigation.
// Die Fächer stehen in eigenen Dateien und bekommen die Werkzeuge von hier (siehe "anbinden" unten):
// Klausurfächer (Logistik, BPM / MSIM) in vorlesungen.js, Python in python.js.

import { baerSVG } from "./bear.js";
import { pythonEinrichten, pythonSeite } from "./python.js";
import { vorlesungenEinrichten, vorlesungSeite, lernzieleGeschafft } from "./vorlesungen.js";

// ---------- Einstellungen ----------
const TAGESZIEL_MINUTEN = 15; // so viele Minuten Lernzeit pro Tag ergeben einen Trainingstag, egal in welchem Fach
const PAUSE_NACH_MINUTEN = 5; // ohne Tippen oder Scrollen stoppt die Lernzeit nach so vielen Minuten (großzügig, wegen Nachdenken und laut Erklären)
const TAGESZIEL_ALT = 10;    // alte Regel bis zur Umstellung: so viele richtige Karten ergaben einen Trainingstag
const FORTSCHRITT_MAX = 22;  // so viele Lerntage, bis der Bär voll entwickelt ist
const FORTSCHRITT_MIN = -10; // tiefster Stand: Bär ist richtig krank
const MINUS_POSITIV = 3;     // verpasster Tag, solange der Fortschritt über 0 ist
const MINUS_NEGATIV = 1;     // verpasster Tag, wenn der Fortschritt schon bei 0 oder darunter ist
const SPEICHER = "paukbaer-v1";
const SPEICHER_ZEIT = "paukbaer-lernzeit";
// Pakete des Logistik-Kurztests vom 27.11.2026 (erster und letzter Begriff). Der Kurztest ist aus der App entfernt,
// aber was der Bär damit verdient hat, soll er behalten (siehe kurztestPaketeGruen).
const KURZTEST_PAKETE = [[1, 10], [11, 20], [21, 30], [31, 40], [41, 50], [51, 60], [61, 70], [71, 80], [81, 92]];

// ---------- Speicher (nur auf diesem Gerät) ----------
function laden() {
  try { return JSON.parse(localStorage.getItem(SPEICHER)) || {}; } catch { return {}; }
}
// tage = alle Antworten pro Tag, richtigTage = nur die richtigen (danach zählten Trainingstage bis zur Umstellung auf Lernzeit)
// Alte Einträge aus dem Kurztest bleiben im Speicher stehen, auch wenn sie nicht mehr angezeigt werden.
let S = Object.assign({ karten: {}, tage: {}, richtigTage: {} }, laden());
function speichern() {
  try { localStorage.setItem(SPEICHER, JSON.stringify(S)); } catch { /* z. B. privater Modus */ }
}

// ---------- Hilfsfunktionen ----------
const $app = document.getElementById("app");
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const mischen = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const heute = () => datumText(new Date());
function datumText(d) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; }
function tageZwischen(a, b) { return Math.round((new Date(b + "T12:00") - new Date(a + "T12:00")) / 86400000); }
function plusTage(t, n) { const d = new Date(t + "T12:00"); d.setDate(d.getDate() + n); return datumText(d); }

// ---------- Lernzeit ----------
// Misst, wie lange heute gelernt wurde, über alle Fächer zusammen. Alle TAKT_SEKUNDEN wird geprüft,
// ob gerade gelernt wird, und dann die Zeit gutgeschrieben.
// Jede Seite zählt automatisch, auch neue Fächer. Nur die reinen Übersichten in OHNE_LERNZEIT zählen nicht.
const TAKT_SEKUNDEN = 5;
const OHNE_LERNZEIT = new Set(["start", "kalender", "fach"]);

// Die Lernzeit hat einen eigenen Speicherplatz und wird vor jedem Schreiben frisch gelesen. Grund: Sie wird
// ständig gespeichert. Läge sie in S, könnte ein altes, noch offenes Fenster neueren Lernfortschritt überschreiben.
function zeitLaden() {
  try { return JSON.parse(localStorage.getItem(SPEICHER_ZEIT)); } catch { return null; }
}
function zeitSpeichern() {
  try { localStorage.setItem(SPEICHER_ZEIT, JSON.stringify(Z)); } catch { /* z. B. privater Modus */ }
}
// sekunden = Lernzeit pro Tag. umstellung = Tag, an dem dieses Gerät von "10 richtige Karten" auf Lernzeit
// gewechselt hat (leer, wenn vorher noch nichts gelernt wurde). Bis dahin gilt für alte Tage die alte Regel.
let Z = zeitLaden();
if (!Z) {
  Z = { umstellung: Object.keys(S.richtigTage).length ? heute() : "", sekunden: {} };
  zeitSpeichern();
}

const lernMinuten = (d) => Math.floor((Z.sekunden[d] || 0) / 60);
const heuteGeschafft = () => lernMinuten(heute()) >= TAGESZIEL_MINUTEN;
// Kurzer Text zum Tagesziel, z. B. "7 von 15 Minuten"
const tageszielText = () => `${Math.min(lernMinuten(heute()), TAGESZIEL_MINUTEN)} von ${TAGESZIEL_MINUTEN} Minuten${heuteGeschafft() ? " ✅" : ""}`;
// Kleine Anzeige oben rechts beim Lernen, damit man sieht, wie weit das Tagesziel ist
const zeitAnzeige = () => (heuteGeschafft() ? `✅ ${lernMinuten(heute())} min` : `🎯 ${lernMinuten(heute())}/${TAGESZIEL_MINUTEN} min`);

// Wird gerade gelernt? Nur wenn eine Lernseite offen und sichtbar ist und es vor Kurzem eine Eingabe gab.
let letzteEingabe = Date.now();
function lerntGerade() {
  const seite = location.hash.slice(1).split("/")[0] || "start";
  return !OHNE_LERNZEIT.has(seite) && document.visibilityState === "visible"
    && Date.now() - letzteEingabe < PAUSE_NACH_MINUTEN * 60000;
}
// Schreibt einen Takt Lernzeit gut und aktualisiert die Anzeige oben rechts
function lernzeitTakt() {
  if (!lerntGerade()) return;
  Z = zeitLaden() || Z;
  Z.sekunden[heute()] = (Z.sekunden[heute()] || 0) + TAKT_SEKUNDEN;
  zeitSpeichern();
  const el = document.getElementById("lernzeit");
  if (el) el.textContent = zeitAnzeige();
}
setInterval(lernzeitTakt, TAKT_SEKUNDEN * 1000);
// Tippen, Scrollen, Tastatur und Zurückkommen in die App gelten als Eingabe
["pointerdown", "keydown", "scroll", "visibilitychange"].forEach((art) =>
  document.addEventListener(art, () => { letzteEingabe = Date.now(); }, { capture: true, passive: true }));

// ---------- Daten ----------
let FAECHER = [];
const FACHDATEN = {};
async function fachLaden(id) {
  if (FACHDATEN[id]) return FACHDATEN[id];
  const daten = await (await fetch(fachInfo(id).datei)).json();
  FACHDATEN[id] = daten;
  return daten;
}
// Eintrag eines Fachs aus data/faecher.json
const fachInfo = (id) => FAECHER.find((f) => f.id === id);
const kartenSchluessel = (fach, nr) => `${fach}:${nr}`;

// Antwort verbuchen: richtig = eine Stufe höher (max. 3), falsch = eine Stufe runter
function verbuchen(fach, nr, richtig) {
  const k = S.karten[kartenSchluessel(fach, nr)] || { stufe: 0, richtig: 0, falsch: 0 };
  if (richtig) { k.stufe = Math.min(3, k.stufe + 1); k.richtig++; }
  else { k.stufe = Math.max(0, k.stufe - 1); k.falsch++; }
  S.karten[kartenSchluessel(fach, nr)] = k;
  S.tage[heute()] = (S.tage[heute()] || 0) + 1;
  if (richtig) S.richtigTage[heute()] = (S.richtigTage[heute()] || 0) + 1;
  speichern();
}

// ---------- Der Bär ----------
// Ein Trainingstag ist ein Tag mit mindestens TAGESZIEL_MINUTEN Lernzeit. Tage bis zur Umstellung zählen
// auch nach der alten Regel (10 richtige Karten), damit kein früherer Trainingstag verloren geht.
const trainiert = (d) => lernMinuten(d) >= TAGESZIEL_MINUTEN
  || (d <= Z.umstellung && (S.richtigTage[d] || 0) >= TAGESZIEL_ALT);

// Geht alle Tage vom ersten Trainingstag bis heute durch und rechnet den Trainingsfortschritt aus.
// Liefert pro Tag: Datum, ob trainiert/verpasst, die Änderung und den Stand danach (für Bär und Kalender).
// Regeln: +1 pro Trainingstag (bis 22). Verpasster Tag: -3, solange der Stand über 0 ist (aber nicht unter 0),
// danach -1 pro Tag bis -10. Heute zählt erst als verpasst, wenn der Tag vorbei ist.
function trainingsVerlauf() {
  const t = heute();
  const erster = [...Object.keys(S.richtigTage), ...Object.keys(Z.sekunden)].filter(trainiert).sort()[0];
  const verlauf = [];
  let stand = 0;
  if (!erster) return verlauf;
  for (let d = erster; d <= t; d = plusTage(d, 1)) {
    const vorher = stand;
    let art = "offen"; // offen = heute, noch nicht geschafft
    if (trainiert(d)) { art = "trainiert"; stand = Math.min(FORTSCHRITT_MAX, stand + 1); }
    else if (d !== t) {
      art = "verpasst";
      stand = stand > 0 ? Math.max(0, stand - MINUS_POSITIV) : Math.max(FORTSCHRITT_MIN, stand - MINUS_NEGATIV);
    }
    verlauf.push({ datum: d, art, aenderung: stand - vorher, stand, minuten: lernMinuten(d), richtig: S.richtigTage[d] || 0 });
  }
  return verlauf;
}

// Wie viele Pakete des früheren Kurztests grün waren (alle Begriffe mindestens zweimal netto richtig).
// Die alten Antworten liegen weiter im Speicher, deshalb lässt sich das jederzeit nachrechnen.
const kurztestPaketeGruen = () => KURZTEST_PAKETE.filter(([von, bis]) => {
  for (let nr = von; nr <= bis; nr++) if ((S.karten[kartenSchluessel("logistik", nr)]?.stufe ?? 0) < 2) return false;
  return true;
}).length;

// Berechnet den Zustand des Bären: Fortschritt, Stimmung und Serie aus dem Trainingsverlauf,
// Brille und Goldkette aus den geschafften Lernzielen der Klausur (oder früher verdient im Kurztest).
// zieleJeFach = Liste aus { geschafft, gesamt }, je Klausurfach ein Eintrag (aus vorlesungen.js)
// Brille und Kette gibt es, sobald EIN Fach weit genug ist. So geht nichts verloren, wenn ein neues Fach dazukommt.
function baerZustand(zieleJeFach) {
  const t = heute();
  const verlauf = trainingsVerlauf();
  const fortschritt = verlauf.length ? verlauf[verlauf.length - 1].stand : 0;
  const gelernt = verlauf.filter((v) => v.art === "trainiert").map((v) => v.datum);
  const letzter = gelernt[gelernt.length - 1];
  const pause = letzter ? tageZwischen(letzter, t) : 0; // 0 = heute trainiert, 1 = gestern
  // Stimmung: unter 0 wird er Schritt für Schritt kränker. Über 0 wird er nur müde, wenn gestern nicht trainiert wurde.
  const stimmung = fortschritt <= -7 ? "krank" : fortschritt <= -4 ? "zerzaust" : fortschritt <= -1 ? "muede"
    : (letzter && pause >= 2) ? "muede" : "fit";
  // Serie: zusammenhängende Trainingstage bis heute oder gestern
  let serie = 0;
  if (letzter && pause <= 1) { for (let d = letzter; trainiert(d); d = plusTage(d, -1)) serie++; }
  const kurztest = kurztestPaketeGruen();
  const summe = (was) => zieleJeFach.reduce((s, z) => s + z[was], 0);
  const ziele = { geschafft: summe("geschafft"), gesamt: summe("gesamt") };
  const brille = zieleJeFach.some((z) => z.geschafft >= z.gesamt / 2) || kurztest >= KURZTEST_PAKETE.length / 2;
  const kette = zieleJeFach.some((z) => z.geschafft === z.gesamt) || kurztest === KURZTEST_PAKETE.length;
  // Für die Zeichnung: Fortschritt 0–22 auf Muskelstufe 0–10 umrechnen
  const muskeln = Math.max(0, fortschritt) * 10 / FORTSCHRITT_MAX;
  return { fortschritt, muskeln, stimmung, serie, pause, brille, kette, ziele, heuteTrainiert: trainiert(t) };
}

// Der Satz unter dem Bären, passend zu seinem Zustand
function baerText(z) {
  if (z.stimmung === "krank") return "Dein Bär ist krank vor Faulheit. Lern heute, dann wird er wieder fit! 🤒";
  if (z.stimmung === "zerzaust") return "Zu lange kein Training … er sieht ziemlich zerzaust aus.";
  if (z.stimmung === "muede") return z.fortschritt < 0 ? "Er wird schlapp. Trainier heute, damit er wieder fit wird." : "Er wird müde. Gestern wurde nicht trainiert.";
  if (z.heuteTrainiert) return "Tagesziel geschafft! Der Trainingsfortschritt steigt. 💪";
  if (z.kette) return "Voll ausgestattet: Muskeln, Ray-Ban und Goldkette. 💪😎";
  if (z.brille) return "Stark: Die goldene Ray-Ban sitzt! 😎";
  if (z.fortschritt >= FORTSCHRITT_MAX) return "Voll entwickelt! 22 Tage Training haben sich gelohnt. 🏆";
  if (z.fortschritt === 0) return "Hi, ich bin dein PaukBär. Trainier mit mir!";
  return "Bereit fürs Training?";
}

// ---------- Ansichten ----------
function zeige(html) { $app.innerHTML = html; window.scrollTo(0, 0); }
function kopf(titel, zurueck) {
  return `<div class="kopf">${zurueck ? `<button class="zurueck" data-los="${zurueck}" aria-label="Zurück">‹</button>` : ""}<h2>${esc(titel)}</h2><span class="lernzeit" id="lernzeit">${zeitAnzeige()}</span></div>`;
}
function countdownText(datum) {
  const n = tageZwischen(heute(), datum);
  return n > 1 ? `noch ${n} Tage` : n === 1 ? "morgen!" : n === 0 ? "heute!" : "vorbei";
}

async function startseite() {
  const z = baerZustand(await lernzieleGeschafft(FAECHER.filter((f) => f.kuerzel).map((f) => f.id)));
  const ziel = Math.min(100, Math.round((lernMinuten(heute()) / TAGESZIEL_MINUTEN) * 100));
  zeige(`
    <div class="kopf"><h1>PaukBär</h1></div>
    <section class="feld baer-feld">
      ${baerSVG(z)}
      <div class="baer-status">${esc(baerText(z))}</div>
      <div class="serie">
        <div><b>🔥 ${z.serie}</b><span class="leise">Tage Serie</span></div>
        <div><b>🏋️ ${z.fortschritt}/${FORTSCHRITT_MAX}</b><span class="leise">Training</span></div>
        <div><b>🎓 ${z.ziele.geschafft}/${z.ziele.gesamt}</b><span class="leise">Lernziele</span></div>
      </div>
      <div class="tagesziel"><span style="width:${ziel}%"></span></div>
      <div class="leise">Tägliches Lernziel: ${tageszielText()} (alle Fächer zusammen)</div>
      <div class="abstand"></div>
      <button class="knopf zweit" data-los="kalender">📅 Trainingskalender</button>
    </section>
    ${FAECHER.map((f) => `
      <button class="feld fach ${f.bald ? "bald" : ""}" ${f.bald ? "disabled" : `data-los="fach/${f.id}"`}>
        <span class="symbol">${f.symbol}</span>
        <span class="info"><span class="titel">${esc(f.titel)}</span><br>
          <span class="leise">${f.bald || !f.testdatum ? esc(f.hinweis) : `${f.pruefung || "Test"} am ${new Date(f.testdatum + "T12:00").toLocaleDateString("de-DE", { weekday: "short", day: "numeric", month: "long" })}`}</span></span>
        ${f.testdatum ? `<span class="countdown">${countdownText(f.testdatum)}</span>` : ""}
      </button>`).join("")}
    ${iosHinweis()}
  `);
}

function iosHinweis() {
  const standalone = window.navigator.standalone || matchMedia("(display-mode: standalone)").matches;
  if (standalone) return "";
  return `<p class="leise hinweis-ios">📲 Tipp: In Safari auf <b>Teilen</b> → <b>„Zum Home-Bildschirm“</b> tippen, dann hast du PaukBär als App.</p>`;
}

// Jedes Fach hat seine eigene Startseite in einer eigenen Datei
function fachSeite(id) {
  return id === "python" ? pythonSeite() : fachInfo(id)?.kuerzel ? vorlesungSeite(id) : startseite();
}

// ---------- Trainingskalender ----------
// Zeigt, an welchen Tagen trainiert oder verpasst wurde, und wie weit es noch bis zur Bestform ist
function kalender() {
  const t = heute();
  const verlauf = trainingsVerlauf();
  const proTag = Object.fromEntries(verlauf.map((v) => [v.datum, v]));
  const stand = verlauf.length ? verlauf[verlauf.length - 1].stand : 0;
  const anzahl = (art) => verlauf.filter((v) => v.art === art).length;
  // Wie viele Trainingstage fehlen noch bis 22? Unter 0 muss man erst zurück auf 0.
  const fehlen = FORTSCHRITT_MAX - stand;
  const bestform = stand >= FORTSCHRITT_MAX ? "🏆 Bestform erreicht!"
    : `Noch <b>${fehlen}</b> Trainingstag${fehlen === 1 ? "" : "e"} ohne Pause bis zur Bestform.`;

  // Ein Monat als Raster Mo–So
  const monat = (jahr, m) => {
    const erster = new Date(jahr, m, 1);
    const leer = (erster.getDay() + 6) % 7; // Montag = 0
    const tage = new Date(jahr, m + 1, 0).getDate();
    let zellen = "";
    for (let i = 0; i < leer; i++) zellen += `<div></div>`;
    for (let tag = 1; tag <= tage; tag++) {
      const d = datumText(new Date(jahr, m, tag));
      const v = proTag[d];
      const art = v ? v.art : d > t ? "zukunft" : "";
      const zeichen = art === "trainiert" ? "✓" : art === "verpasst" ? "✗" : (lernMinuten(d) || "");
      zellen += `<div class="tag ${art} ${d === t ? "heute" : ""}"><span>${tag}</span><small>${zeichen}</small></div>`;
    }
    const name = erster.toLocaleDateString("de-DE", { month: "long", year: "numeric" });
    return `<section class="feld"><h3>${name}</h3>
      <div class="kalender">${["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"].map((w) => `<div class="wtag">${w}</div>`).join("")}${zellen}</div></section>`;
  };
  // Monate vom ersten Trainingstag bis heute, der aktuelle zuerst
  const jetzt = new Date();
  const start = verlauf.length ? new Date(verlauf[0].datum + "T12:00") : jetzt;
  const monate = [];
  let j = jetzt.getFullYear(), m = jetzt.getMonth();
  while (j * 12 + m >= start.getFullYear() * 12 + start.getMonth()) {
    monate.push(monat(j, m));
    m--; if (m < 0) { m = 11; j--; }
  }
  const zeile = (v) => `<li><b>${new Date(v.datum + "T12:00").toLocaleDateString("de-DE", { weekday: "short", day: "numeric", month: "short" })}</b>:
    ${v.art === "trainiert" ? "✓ trainiert" : v.art === "verpasst" ? "✗ verpasst" : "heute noch offen"} (${v.minuten ? `${v.minuten} min, ` : ""}${v.richtig} richtig)
    <span class="leise">· ${v.aenderung > 0 ? "+" : ""}${v.aenderung} → Stand ${v.stand}</span></li>`;

  zeige(`
    ${kopf("Trainingskalender", "start")}
    <section class="feld">
      <div class="serie">
        <div><b>🏋️ ${stand}/${FORTSCHRITT_MAX}</b><span class="leise">Stand</span></div>
        <div><b>✓ ${anzahl("trainiert")}</b><span class="leise">trainiert</span></div>
        <div><b>✗ ${anzahl("verpasst")}</b><span class="leise">verpasst</span></div>
      </div>
      <div class="tagesziel"><span style="width:${Math.max(0, stand) * 100 / FORTSCHRITT_MAX}%"></span></div>
      <p style="margin:6px 0 0">${bestform}</p>
      <p class="leise">Ein Trainingstag zählt ab ${TAGESZIEL_MINUTEN} Minuten Lernzeit, egal in welchem Fach.${Z.umstellung ? ` Bis ${new Date(Z.umstellung + "T12:00").toLocaleDateString("de-DE")} zählten auch ${TAGESZIEL_ALT} richtige Karten.` : ""} +1 pro Trainingstag, −${MINUS_POSITIV} pro verpasstem Tag (nicht unter 0), ab 0 dann −${MINUS_NEGATIV} pro Tag bis ${FORTSCHRITT_MIN}.</p>
    </section>
    ${monate.join("")}
    <p class="leise">✓ = trainiert · ✗ = verpasst · Zahl = Lernminuten, Ziel noch nicht erreicht</p>
    ${verlauf.length ? `<section class="feld"><h3>Verlauf</h3><ul class="fehler">${verlauf.slice(-14).reverse().map(zeile).join("")}</ul></section>` : `<p class="leise">Noch kein Trainingstag. Lern heute ${TAGESZIEL_MINUTEN} Minuten, dann geht es los!</p>`}
  `);
}

// ---------- Python-Bereich anbinden ----------
// python.js bekommt Zugriff auf Speicher und Anzeige, damit nicht alles doppelt programmiert werden muss.
pythonEinrichten({ S, esc, mischen, zeige, kopf, verbuchen, speichern, tageszielText });

// ---------- Klausurfächer anbinden ----------
// Gleiches Prinzip wie bei Python: vorlesungen.js benutzt Speicher und Anzeige von hier.
vorlesungenEinrichten({ S, esc, mischen, zeige, kopf, verbuchen, speichern, fachLaden, heute, tageZwischen, countdownText, fachInfo });

// ---------- Navigation ----------
function route() {
  const [seite, a, b, c] = (location.hash.slice(1) || "start").split("/");
  // Klausurfächer haben ihr Kürzel als Adresse, z. B. #vl/... für Logistik und #bm/... für BPM / MSIM
  const klausurfach = FAECHER.find((f) => f.kuerzel === seite);
  if (klausurfach) return vorlesungSeite(klausurfach.id, a, b, c);
  ({ start: startseite, py: () => pythonSeite(a, b, c), fach: () => fachSeite(a), kalender }[seite] || startseite)();
}
$app.addEventListener("click", (e) => {
  const z = e.target.closest("[data-los]");
  if (!z || z.disabled) return;
  const ziel = "#" + z.dataset.los;
  if (location.hash === ziel) route(); else location.hash = ziel;
});
window.addEventListener("hashchange", route);

(async () => {
  try {
    FAECHER = await (await fetch("data/faecher.json")).json();
    route();
  } catch (err) {
    $app.innerHTML = `<p>Die Lerndaten konnten nicht geladen werden. Bitte einmal mit Internet öffnen.</p>`;
  }
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
})();
