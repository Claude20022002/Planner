"""Produit QUESTIONNAIRE.md et creer_formulaire.gs depuis questions.json (source unique), puis vérifie parcours, durées et couverture.

    python docs/enquete/generer.py
Échoue si un parcours dépasse 35 questions ou 15 minutes, si plus de quatre questions ouvertes existent, ou si une question n'alimente rien.
"""
from __future__ import annotations

import json
import pathlib

ICI = pathlib.Path(__file__).parent
SECONDES = {"choix": 10, "cases": 10, "court": 10, "email": 10, "grille": 30, "rangs": 30, "long": 60}
TYPES = {"choix": "Choix multiple", "cases": "Cases à cocher", "court": "Réponse courte", "email": "Réponse courte (validation e-mail)", "grille": "Grille à choix multiples",
         "rangs": "Grille à choix multiples, une réponse par colonne", "long": "Paragraphe"}
FAMILLES = {"01": "Établissement", "02": "Calendrier", "03": "Groupes", "04": "Matières", "05": "Enseignants", "06": "Salles", "07": "Horaires", "08": "Pédagogie", "09": "Humain",
            "10": "Ressources", "11": "Réglementation", "12": "Logistique", "13": "Examens", "14": "Préférences", "15": "Moteur", "16": "Imprévus", "17": "Finances", "18": "Événements"}
MODULES = {"M1": "Supérieur privé", "M2": "Université publique", "M3": "Collège ou lycée", "M4": "Formation professionnelle", "M5": "Autre type"}
TRONC = ["INTRO", "A", "B", "C", "C2", "D", "E", "F", "G"]


def questions(donnees: dict, ids: list[str]) -> list[dict]:
    return [q for s in donnees["sections"] if s["id"] in ids for q in s["questions"]]


def options(q: dict) -> str:
    if q["type"] in ("grille", "rangs"):
        return "Lignes : " + " ; ".join(q["lignes"]) + "<br>Colonnes : " + " · ".join(q["cols"])
    texte = " ; ".join(o if isinstance(o, str) else o[0] for o in q.get("o", []))
    return (texte + (" ; **Autre (préciser)**" if q.get("autre") else "") + (f"<br>{q['max']} choix au plus" if q.get("max") else "")) or "—"


def saut(q: dict, titres: dict) -> str:
    sauts = [f"« {o[0]} » → {'envoi' if o[1] == 'FIN' else titres[o[1]]}" for o in q.get("o", []) if not isinstance(o, str)]
    return "<br>".join(sauts) or "—"


def tableau(donnees: dict) -> list[str]:
    titres = {s["id"]: f"section {s['id']}" for s in donnees["sections"]}
    lignes = ["| N° | Section | Question (texte exact) | Type Google Forms | Options de réponse | Obligatoire | Condition d'affichage / saut | Élément du modèle alimenté | Exemple d'usage dans le modèle |",
              "|---|---|---|---|---|---|---|---|---|"]
    for s in donnees["sections"]:
        condition = {"C2": "si C5 = non", **{m: f"si A4 = {nom.lower()}" for m, nom in MODULES.items()}}.get(s["id"], "")
        for q in s["questions"]:
            renvoi = saut(q, titres)
            lignes.append(f"| {q['n']} | {s['titre']} | {q['t']} | {TYPES[q['type']]} | {options(q)} | {'oui' if q.get('req') else 'non'} | "
                          f"{'; '.join(x for x in (condition, renvoi if renvoi != '—' else '') if x) or '—'} | {q['el']} | {q['us']} |")
    return lignes


def durees(donnees: dict) -> list[str]:
    lignes = ["| Branche | Questions vues | Fermées | Grilles | Ouvertes | Durée calculée |", "|---|---:|---:|---:|---:|---:|"]
    for module, nom in MODULES.items():
        vues = questions(donnees, TRONC + [module])
        grilles = sum(q["type"] in ("grille", "rangs") for q in vues)
        ouvertes = sum(q["type"] == "long" for q in vues)
        secondes = sum(SECONDES[q["type"]] for q in vues) + 60  # lecture de l'introduction
        assert len(vues) <= 35, f"{nom} : {len(vues)} questions"
        assert secondes <= 900, f"{nom} : {secondes} s"
        lignes.append(f"| {nom} | {len(vues)} | {len(vues) - grilles - ouvertes} | {grilles} | {ouvertes} | {secondes // 60} min {secondes % 60:02d} |")
    return lignes


def couverture(donnees: dict) -> list[str]:
    lignes = ["| Famille du catalogue (498 paramètres) | Tronc commun | Modules |", "|---|---|---|"]
    for code, nom in FAMILLES.items():
        tronc = [q["n"] for q in questions(donnees, TRONC) if code in q["fam"]]
        autres = [q["n"] for q in questions(donnees, list(MODULES)) if code in q["fam"]]
        lignes.append(f"| {code} {nom} | {', '.join(tronc) or '—'} | {', '.join(autres) or '—'} |")
        assert tronc or autres, f"famille {code} non couverte"
    return lignes


def main() -> None:
    donnees = json.loads((ICI / "questions.json").read_text(encoding="utf8"))
    toutes = [q for s in donnees["sections"] for q in s["questions"]]
    assert all(q["el"] and q["us"] for q in toutes) and len({q["n"] for q in toutes}) == len(toutes)
    vu = " ".join([q["t"] + " " + options(q) for q in toutes]).lower()
    assert not any(mot in vu for mot in ("contrainte", "variable", "objectif", "paramètre", "optimis")), "jargon dans une question"
    assert sum(q["type"] == "long" for q in toutes) <= 4
    assert not any(q.get("autre") for q in toutes if any(not isinstance(o, str) for o in q.get("o", []))), "« Autre » interdit avec un saut"
    modele = (ICI / "questionnaire.modele.md").read_text(encoding="utf8")
    rendu = modele.replace("{{TABLEAU}}", "\n".join(tableau(donnees))).replace("{{DUREES}}", "\n".join(durees(donnees))).replace("{{COUVERTURE}}", "\n".join(couverture(donnees)))
    rendu = rendu.replace("{{TOTAL}}", str(len(toutes)))
    (ICI / "QUESTIONNAIRE.md").write_text(rendu, encoding="utf8", newline="\n")
    script = (ICI / "formulaire.modele.gs").read_text(encoding="utf8").replace("/*DONNEES*/null", json.dumps(donnees, ensure_ascii=False, indent=1))
    (ICI / "creer_formulaire.gs").write_text(script, encoding="utf8", newline="\n")
    print("\n".join(durees(donnees)), f"\n{len(toutes)} questions en tout")


if __name__ == "__main__":
    main()
