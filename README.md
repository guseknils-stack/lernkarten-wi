# PaukBär – Lernkarten Master WI

Kostenlose Karteikarten-Web-App (PWA) fürs Studium. Läuft offline und lässt sich auf dem iPhone über Safari → Teilen → „Zum Home-Bildschirm“ installieren.

- **Fächer** stehen in `data/faecher.json`. Zurzeit: BPM / MSIM und Logistik (Vorbereitung auf die Klausuren) und Python-Grundlagen.
- **Lernfortschritt** wird nur lokal im Browser gespeichert (localStorage).
- **PaukBär:** Sein Trainingsfortschritt steigt pro Trainingstag (Tagesziel: 15 Minuten Lernzeit am Tag, alle Fächer zusammen) um 1, bis er nach 22 Tagen voll entwickelt ist. Ein verpasster Tag kostet 3 (nicht unter 0), danach 1 pro Tag bis -10 (dann ist er krank). Dazu gibt es eine goldene Sonnenbrille, wenn in einem Klausurfach die Hälfte der Lernziele grün ist, und eine Goldkette, wenn dort alle grün sind. Wer beides schon im früheren Kurztest verdient hat, behält es. Der **Trainingskalender** zeigt trainierte und verpasste Tage.
- **Bilder** sind in `bilder.js` als SVG gezeichnet. Ein Lernziel zeigt ein Bild, wenn unter `verstehen` das Feld `bild` steht.
- **Klausurfächer** (`vorlesungen.js`): Logistik ist nach Vorlesungen gegliedert, BPM / MSIM nach Blöcken. Darin gibt es Lernziele mit drei Schritten: Verstehen, Lernkarten, Aufgaben. „Wiederholen“ zeigt Karten nach 1, 4 und 10 Tagen wieder. „Nur Themen aus alten Klausuren“ zeigt alle Lernziele mit 🎯.
- **BPM / MSIM** enthält nur den Teil, den man auswendig können muss: Begriffe, Formeln, Schemata. Dazu kommen kleine Kopfrechnungen. Was Taschenrechner oder Blatt braucht, gehört nicht hinein, das übt Nils getrennt. Die Lernziele sind aus den Unterlagen abgeleitet.

## Neues Klausurfach anlegen

Dafür braucht es keinen neuen Code:

1. Das Fach in `data/faecher.json` eintragen, mit eigenem `kuerzel` (z. B. `bm`). Das Kürzel ist die Adresse (`#bm/...`) und der Anfang aller Kennungen. Es darf später nicht mehr geändert werden, sonst ist der Lernfortschritt weg.
2. Eine Datei wie `data/bpm-msim.json` anlegen: `einheit` (kurz, z. B. „Block“), `name` (lang), `suchbeispiel`, wahlweise `hinweis` und `buchstaben` (Lernziele heißen dann 1a statt 1.1), dazu die Liste `vorlesungen`.
3. Die Kapitel anlegen (siehe unten) und alles in `sw.js` eintragen.

Ein Fach mit ganz anderem Ablauf (wie Python) braucht eine eigene JavaScript-Datei und wird in `app.js` angebunden (`fachSeite` und `route`).

## Neue Vorlesung ergänzen

1. `data/logistik-vl06.json` nach dem Muster von `data/logistik-vl05.json` anlegen.
2. Die Datei in `data/logistik.json` unter `vorlesungen` eintragen.
3. Die Datei in `sw.js` unter `DATEIEN` eintragen und `CACHE` hochzählen.

Jedes Lernziel hat `verstehen` (Text, Bild aus `bilder.js`, Denkfrage, Antwort), `karten` und `aufgaben`. Eine Karte kann mit `merke` eine Eselsbrücke haben. Wahlweise gibt es am Lernziel `klausur` (wo es in einer alten Klausur vorkam) und `liste` (Nummer in der Lernziel-Liste), am Kapitel `herkunft` (Stelle in den Unterlagen, z. B. „BPM Kapitel 1“). Diese Aufgabentypen gibt es:

| `typ` | Was man tut | Wichtige Felder |
|---|---|---|
| `ordnen` | Einträge einer Gruppe zuordnen | `gruppen`, `eintraege`: [Text, Nummer der Gruppe ab 0] |
| `mehrere` | mehrere richtige Antworten wählen | `optionen`: [Text, true/false] |
| `auswahl` | eine richtige Antwort wählen | `optionen`: [Text, Begründung], richtige zuerst |
| `reihenfolge` | Begriffe sortieren | `eintraege` in der richtigen Reihenfolge |
| `rechnen` | Kopfrechnen: Zahlen eintragen | `felder`: `name`, `einheit`, `ergebnis`, `toleranz` |
| `kopf` | Kopfrechnen mit immer neuen Zahlen | `name` einer Funktion aus `KOPFRECHNUNGEN` in `kopfrechnen.js` |
| `entfernt` | nichts, hält nur den Platz einer gelöschten Aufgabe frei | keine |
| `offen` | selbst schreiben, dann Punkte ankreuzen | `punkte`, `musterloesung`, `raster`: [Text, Punkte] |

**Regel für alle Klausurfächer:** Keine Aufgabe, für die man Taschenrechner oder Papier braucht. Formeln erklären und kleine Rechnungen im Kopf sind erwünscht.

**Wichtig:** Neue Karten und Aufgaben immer hinten anhängen. Der Lernfortschritt hängt an der Position, z. B. `vl2-3-k1` = VL 2, Lernziel 3, Karte 1. Wer eine Aufgabe löscht, schreibt an ihre Stelle `{ "typ": "entfernt" }`.
