# Baut data/python.json aus den Inhalten in inhalte_*.py und PRÜFT dabei jede Code-Frage.
#
# Warum ein Skript statt die JSON-Datei von Hand zu schreiben?
# Bei "Was gibt der Code aus?" wird der Code hier wirklich in Python ausgeführt. Die richtige Antwort
# ist das, was Python ausgibt, nicht das, was wir glauben. So kann keine falsche Lösung in die App kommen.
#
# Aufruf (im Ordner lernkarten-wi):  python3 werkzeuge/python_fragen.py
# Danach data/python.json committen und in sw.js die Cache-Version hochzählen.

import contextlib
import io
import json
import os
import sys
import tempfile

HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HIER)


# ---------- Bausteine für Fragen ----------
# Jede Frage ist ein Dictionary. "optionen" hat die richtige Antwort immer an erster Stelle,
# die App mischt sie später (wie bei Logistik).

def L(titel, text, code=None):
    """Eine Lernkarte im Lernteil eines Moduls: kurze Erklärung, optional mit Code-Beispiel."""
    return {"titel": titel, "text": text, "code": code}


def A(code, falsch, erkl, kurs=False, frage="Was gibt der Code aus?"):
    """Ausgabe vorhersagen. Die richtige Antwort wird durch Ausführen des Codes ermittelt."""
    return {"typ": "ausgabe", "frage": frage, "code": code, "falsch": falsch, "erklaerung": erkl, "kurs": kurs}


def F(code, falsch, erkl, kurs=False, frage="Was passiert, wenn man den Code ausführt?"):
    """Fehler vorhersagen: Der Code MUSS einen Fehler werfen, richtige Antwort = Name des Fehlers."""
    return {"typ": "fehlertyp", "frage": frage, "code": code, "falsch": falsch, "erklaerung": erkl, "kurs": kurs}


def W(frage, richtig, falsch, erkl, code=None, kurs=False, typ="wissen", laeuft=None):
    """Frage, die nicht automatisch berechnet wird (Wissen, Fehler finden, Fehlermeldung verstehen).
    typ: "wissen" | "finden" (Finde den Fehler) | "meldung" (Fehlermeldung verstehen) | "welcher" (welcher Code passt)
    laeuft=False: der Code muss einen Fehler werfen (Prüfung für "Finde den Fehler")."""
    return {"typ": typ, "frage": frage, "code": code, "richtig": richtig, "falsch": falsch,
            "erklaerung": erkl, "kurs": kurs, "laeuft": laeuft}


def K(aufgabe, loesung, erkl, ausgabe=None):
    """Schreib-den-Code-Karte: Aufgabe vorne, Lösungscode hinten, man bewertet sich selbst.
    Der Lösungscode wird ausgeführt; ist 'ausgabe' angegeben, muss genau das herauskommen."""
    return {"typ": "karte", "frage": aufgabe, "code": loesung, "erklaerung": erkl, "ausgabe": ausgabe}


def M(nr, titel, symbol, ziele, lernen, fragen, wissen_jetzt):
    """Ein Modul wie in der Vorlesung: Ziele am Anfang, Lernteil, Fragen, "Sie wissen jetzt …" am Ende."""
    return {"nr": nr, "titel": titel, "symbol": symbol, "ziele": ziele, "lernen": lernen,
            "fragen": fragen, "wissen_jetzt": wissen_jetzt}


# ---------- Code ausführen ----------
def ausfuehren(code):
    """Führt Code in einem leeren Ordner aus und liefert (Ausgabe, Fehler-Objekt oder None)."""
    puffer = io.StringIO()
    fehler = None
    alter_ordner = os.getcwd()
    with tempfile.TemporaryDirectory() as ordner:
        os.chdir(ordner)
        # Manche Datei-Aufgaben lesen eine vorhandene Datei: die legen wir hier an
        with open("notizen.txt", "w") as f:
            f.write("Zeile 1\nZeile 2\nZeile 3\n")
        with open("data.csv", "w") as f:
            f.write("name,alter,stadt\nAnna,23,Mannheim\nBen,31,Heidelberg\nCem,27,Mannheim\n")
        try:
            with contextlib.redirect_stdout(puffer):
                exec(code, {"__name__": "__main__"})
        except Exception as e:  # noqa: BLE001 – genau das wollen wir auffangen
            fehler = e
        finally:
            os.chdir(alter_ordner)
    return puffer.getvalue().rstrip("\n"), fehler


# ---------- Prüfen und in App-Format bringen ----------
PROBLEME = []


def problem(text):
    PROBLEME.append(text)


def fertig_machen(modul_nr, i, q):
    """Prüft eine Frage und baut daraus den Eintrag für die App."""
    qid = f"m{modul_nr}-{i + 1}"
    eintrag = {"id": qid, "typ": q["typ"], "frage": q["frage"], "code": q.get("code"),
               "erklaerung": q["erklaerung"]}
    if q.get("kurs"):
        eintrag["kurs"] = True

    if q["typ"] == "ausgabe":
        aus, fehler = ausfuehren(q["code"])
        if fehler:
            problem(f"{qid}: Code wirft {type(fehler).__name__}: {fehler}")
        richtig = aus if aus != "" else "(keine Ausgabe)"
        eintrag["optionen"] = [richtig] + q["falsch"]
    elif q["typ"] == "fehlertyp":
        aus, fehler = ausfuehren(q["code"])
        if not fehler:
            problem(f"{qid}: Code sollte einen Fehler werfen, läuft aber durch (Ausgabe: {aus!r})")
            richtig = "?"
        else:
            richtig = type(fehler).__name__
        eintrag["optionen"] = [richtig] + q["falsch"]
        eintrag["meldung"] = f"{type(fehler).__name__}: {fehler}" if fehler else ""
    elif q["typ"] == "karte":
        aus, fehler = ausfuehren(q["code"])
        if fehler:
            problem(f"{qid}: Lösungscode wirft {type(fehler).__name__}: {fehler}")
        if q.get("ausgabe") is not None and aus != q["ausgabe"]:
            problem(f"{qid}: Lösung gibt {aus!r} aus, erwartet {q['ausgabe']!r}")
        eintrag["ausgabe"] = aus
    else:
        if q.get("laeuft") is False and q.get("code"):
            _, fehler = ausfuehren(q["code"])
            if not fehler:
                problem(f"{qid}: 'Finde den Fehler'-Code läuft ohne Fehler durch")
        eintrag["optionen"] = [q["richtig"]] + q["falsch"]

    # Gemeinsame Prüfungen für Multiple Choice
    if "optionen" in eintrag:
        o = eintrag["optionen"]
        if len(o) != 4:
            problem(f"{qid}: {len(o)} statt 4 Antworten")
        if len(set(o)) != len(o):
            problem(f"{qid}: doppelte Antwort, eine falsche Antwort ist gleich der richtigen: {o}")
    return eintrag


def bauen():
    import inhalte_1
    import inhalte_2
    import inhalte_3
    from vokabeln import VOKABELN

    module = inhalte_1.MODULE + inhalte_2.MODULE + inhalte_3.MODULE
    daten = {
        "id": "python",
        "titel": "Python-Grundlagen",
        "untertitel": "Code lesen, Ausgabe vorhersagen, Fehler finden",
        "symbol": "🐍",
        "module": [],
        "vokabeln": VOKABELN,
    }
    for m in module:
        fragen = [fertig_machen(m["nr"], i, q) for i, q in enumerate(m["fragen"])]
        daten["module"].append({**m, "fragen": fragen})

    if PROBLEME:
        print("PROBLEME – python.json wurde NICHT geschrieben:")
        for p in PROBLEME:
            print(" -", p)
        sys.exit(1)

    ziel = os.path.join(HIER, "..", "data", "python.json")
    with open(ziel, "w", encoding="utf-8") as f:
        json.dump(daten, f, ensure_ascii=False, indent=1)
    anzahl = sum(len(m["fragen"]) for m in daten["module"])
    print(f"OK: {len(daten['module'])} Module, {anzahl} Fragen, alle geprüft → data/python.json")


if __name__ == "__main__":
    bauen()
