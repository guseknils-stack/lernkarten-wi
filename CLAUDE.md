# Regeln für dieses Projekt (PaukBär)

Nils ist Programmier-Einsteiger. Der Code muss für ihn und für andere nachvollziehbar sein.

## Code-Stil
- **Sprache:** Kommentare, Variablen- und Funktionsnamen auf **Deutsch** (z. B. `verbuchen`, `lernMinuten`). JavaScript-Befehle selbst bleiben englisch, das geht nicht anders.
- **Jede Datei** beginnt mit einem Kommentar: Wofür ist die Datei da?
- **Abschnitte** werden mit `// ---------- Name ----------` getrennt.
- **Jede Funktion** bekommt einen Kommentar darüber, der in einem Satz sagt, was sie tut. Nicht kommentieren, was offensichtlich ist, sondern *warum* etwas so gemacht ist.
- Einstellungen, die man ändern möchte (z. B. Tagesziel), stehen als Konstanten ganz oben in `app.js`.
- Kein Framework, keine Build-Schritte: reines HTML, CSS und JavaScript, damit GitHub Pages es direkt ausliefert.

## Änderungen dokumentieren
- Jede Änderung bekommt einen Eintrag in `CHANGELOG.md` (neueste oben): Datum, was, warum.
- Commit-Nachrichten auf Deutsch, erste Zeile sagt kurz, was sich geändert hat.
- Bei Änderungen an Dateien, die offline gecacht werden, die Version `CACHE` in `sw.js` hochzählen, damit das iPhone das Update lädt.

## Aufbau
- `index.html`: Grundgerüst der Seite
- `app.js`: Grundlogik (Speicher, Lernzeit, Bär-Zustand, Startseite, Trainingskalender, Navigation)
- `python.js`: Python-Bereich (Module, Üben, Tests, Tagesmix, Nachschlagen)
- `vorlesungen.js`: alle Klausurfächer, zurzeit Logistik und BPM / MSIM (Startseite des Fachs, Lernziele, Lernrunde, Wiederholen, Nachschlagen)
- `aufgaben.js`: Aufgabentypen der Vorlesungen (zuordnen, Kopfrechnen, offene Frage …)
- `kopfrechnen.js`: kleine Kopfrechnungen mit immer neuen Zahlen (BPM / MSIM)
- `bear.js`: zeichnet den Bären als SVG
- `bilder.js`: gezeichnete Bilder zu den Begriffen (SVG)
- `style.css`: Design
- `sw.js`: Offline-Funktion (Service Worker)
- `data/faecher.json`: Liste der Fächer; `data/python.json`: Python-Fragen; `data/logistik.json`: Liste der Vorlesungen; `data/logistik-vlNN.json`: eine Vorlesung; `data/bpm-msim.json` und `data/bpm-msim-bN.json`: dasselbe für BPM / MSIM
- `werkzeuge/python_fragen.py`: erzeugt `data/python.json` aus `werkzeuge/inhalte_*.py` und prüft jede Code-Frage durch Ausführen. Python-Fragen nie direkt in der JSON ändern, sondern in `inhalte_*.py` und das Skript neu laufen lassen.

## Klausurfächer (Logistik, BPM / MSIM)
- Regel von Nils (23.12.2026) für alle Klausurfächer: In die App kommt nichts, wofür man Taschenrechner oder Papier braucht. Formeln erklären und kleine Rechnungen im Kopf sind erwünscht. Große Rechnungen und Touren übt er getrennt.
- Die Seite ist öffentlich. In `data/logistik-vlNN.json` und `data/bpm-msim-bN.json` kommen nur selbst formulierte Texte, eigene Zahlen und eigene Bilder, keine Foliengrafiken und kein wörtlicher Folientext.
- Neue Karten und Aufgaben immer hinten an die Liste anhängen, nie dazwischen und nichts umsortieren. Der gespeicherte Lernfortschritt hängt an der Position. Gelöschte Aufgaben durch `{ "typ": "entfernt" }` ersetzen. Aus demselben Grund das `kuerzel` in `data/faecher.json` nie ändern.
