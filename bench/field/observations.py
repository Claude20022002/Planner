"""Extraction anonyme des mesures publiques du supérieur, avec unité et périmètre."""

from calendar import monthrange
from collections import defaultdict
from datetime import date
import json
from math import isfinite
from pathlib import Path
from unicodedata import normalize
import re

from .benchmark import plage

# Ces codes séparent les mesures comparables. Le libellé original reste dans le corpus.
CHAMPS = {
    "students": "etudiant", "students_subunit": "etudiant", "capacity": "place",
    "teachers": "enseignant", "adjuncts": "enseignant", "adjuncts_subunit": "enseignant",
    "permanent_teachers": "enseignant", "visiting_teachers": "enseignant",
    "campuses": "campus", "faculties_or_components": "composante", "rooms": "salle",
    "laboratories": "labo", "teaching_hours_per_week": "heure",
    "teaching_hours_total": "heure", "hours_per_credit": "heure",
    "class_hours_per_credit": "heure", "semester_weeks": "semaine",
    "slot_minutes": "minute", "daily_minutes_max": "minute", "weekly_minutes": "minute",
    "days": "jour", "room_occupancy_percent": "pourcent",
    "adjunct_teaching_share": "pourcent",
}
FACTEURS = {
    ("minute", "heure"): 1 / 60, ("heure", "minute"): 60,
    ("minutes", "heure"): 1 / 60, ("heures", "minute"): 60,
    ("h", "minute"): 60, ("min", "heure"): 1 / 60,
    ("minutes", "minute"): 1, ("heures", "heure"): 1,
    ("etudiants", "etudiant"): 1, ("students", "etudiant"): 1,
    ("%", "pourcent"): 1, ("ratio", "pourcent"): 100,
}


def lire_sources(dossier):
    """Indexe le millésime et la confiance du registre sans recopier ses identifiants nominatifs."""
    sources = {}
    for ligne in (dossier / "SOURCES.md").read_text(encoding="utf-8-sig").splitlines():
        if re.match(r"^\| S\d+ \|", ligne):
            champs = [c.strip() for c in ligne.split("|")[1:-1]]
            ref, publication, confiance = champs[0], champs[6], champs[-1]
            sources[ref] = (publication, confiance)
    return sources


def ancienne(repère, aujourd_hui):
    """Compare à cinq ans, à partir de la date la plus tardive documentée."""
    if re.fullmatch(r"\d{4}-\d{4}", repère or ""):
        repère = repère[-4:]
    match = re.match(r"^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?(?:\s|$)", repère or "")
    if not match:
        return False
    annee, mois, jour = match.groups()
    annee, mois = int(annee), int(mois or 12)
    fin = date(annee, mois, int(jour) if jour else monthrange(annee, mois)[1])
    return (fin.year + 5, fin.month, fin.day) < (aujourd_hui.year, aujourd_hui.month, aujourd_hui.day)


def nombre(valeur, unite, destination):
    """Convertit les valeurs exactes et les bornes numériques sans imputer de null."""
    qualite = "exact"
    if isinstance(valeur, dict):
        for cle in ("minimum_exclusive", "approximate", "approximate_percent"):
            if cle in valeur:
                valeur, qualite = valeur[cle], cle
                break
    if type(valeur) not in (int, float) or not isfinite(valeur) or valeur < 0:
        return None, None
    if unite is not None:
        unite = normalize("NFKD", unite.strip().casefold()).encode("ascii", "ignore").decode("ascii")
    facteur = 1 if unite in (None, destination) else FACTEURS.get((unite, destination))
    if facteur is None:
        raise ValueError(f"Unité incompatible : {unite} pour {destination}.")
    return valeur * facteur, qualite


def mesure(cle, item, unite, sources, aujourd_hui):
    """Minimise les données de sortie en conservant les repères numériques auditables."""
    if item is None:
        return None
    valeur, qualite = nombre(item["value"], item.get("unit"), unite)
    if valeur is None:
        return None
    ref = item["source"]
    publication, confiance = sources[ref]
    repère = item.get("school_year") or publication
    nature = item.get("kind") or "published"
    if nature not in ("published", "derived") or confiance != item.get("confidence"):
        raise ValueError(f"Provenance incohérente : {ref}/{cle}.")
    return dict(value=valeur, qualifier=qualite, source=ref, confidence=confiance, vintage=repère,
                old=ancienne(repère, aujourd_hui), kind=nature)


def hhmm(horaire):
    """Encode une heure du jour en minutes."""
    heures, minutes = map(int, horaire.split(":"))
    return heures * 60 + minutes


def grille(document):
    """Isole les plages de cours publiées des plages d'ouverture administrative."""
    structure = document["timetable"].get("published_structure")
    if structure is None:
        return
    valeur = structure["value"]
    for duree in valeur.get("observed_session_minutes") or []:
        yield "seance_observee", "minute", dict(structure, value=duree)
    for periode in ("morning_window", "afternoon_window"):
        if valeur.get(periode):
            debut, fin = map(hhmm, valeur[periode])
            yield f"duree_{periode}", "minute", dict(structure, value=fin - debut, kind="derived")
    for periode in ("weekday_windows", "saturday_windows"):
        for debut, fin in valeur.get(periode) or []:
            yield f"duree_{periode}", "minute", dict(structure, value=hhmm(fin) - hhmm(debut), kind="derived")


def heures_maquette(document):
    """Garde les heures de maquette par semestre et unité, même si les semaines manquent."""
    champs = {"cm_hours", "td_hours", "tp_hours", "personal_hours"}

    def parcourir(item, chemin):
        if isinstance(item, dict):
            for cle, valeur in item.items():
                if cle in champs:
                    yield (".".join((*chemin, cle)), valeur)
                elif isinstance(valeur, (dict, list)):
                    yield from parcourir(valeur, (*chemin, cle))
        elif isinstance(item, list):
            for i, valeur in enumerate(item, 1):
                yield from parcourir(valeur, (*chemin, str(i)))

    for numero, (cle, item) in enumerate(document["values"].items(), 1):
        if item is not None and "curriculum" in cle:
            for champ, valeur in parcourir(item["value"], (str(numero),)):
                yield f"maquette.{champ}", "heure", None if valeur is None else dict(item, value=valeur)


def resume(observations, unite, public):
    """Conserve les bornes contradictoires et écarte les seules mesures d'appoint."""
    valeurs = [v for v in observations if v is not None]
    exactes = [v for v in valeurs if v["qualifier"] != "minimum_exclusive"]
    solides = [v for v in exactes if v["confidence"] != "C" and not v["old"]]
    solides_sources = {v["source"] for v in solides}
    appuis = [v for v in exactes if v in solides or v["source"] not in solides_sources] if solides else []
    provenance = "derived" if any(v["kind"] == "derived" for v in appuis) else "published"
    parametre = plage([v["value"] for v in appuis], unite, provenance)
    if solides:
        parametre["mode"] = plage([v["value"] for v in solides], unite, provenance)["mode"]
    return dict(parameter=parametre, observations=observations, public_reference_only=public)


def extraire(dossier, aujourd_hui):
    """Lit les fiches brutes autorisées par CX-07. Les profils de verdict restent scellés."""
    dossier = Path(dossier)
    sources = lire_sources(dossier)
    resultats = []
    for chemin in sorted((dossier / "etablissements").glob("*.json")):
        doc = json.loads(chemin.read_text(encoding="utf-8-sig"))
        if doc.get("cycle") != "superieur" or doc.get("status") not in ("prive", "public"):
            continue
        # La fiche, le champ et le périmètre explicite identifient chaque ensemble comparable.
        groupes = defaultdict(list)
        for section in ("values", "timetable", "calendar"):
            for cle, item in doc.get(section, {}).items():
                if cle not in CHAMPS:
                    continue
                unite = CHAMPS[cle]
                for observation in item if isinstance(item, list) else [item]:
                    perimetre = (observation or {}).get("scope")
                    valeur = mesure(cle, observation, unite, sources, aujourd_hui)
                    groupes[(section, cle, unite, perimetre)].append(valeur)
        for cle, unite, item in grille(doc):
            groupes[("timetable", cle, unite, item.get("scope"))].append(mesure(cle, item, unite, sources, aujourd_hui))
        for cle, unite, item in heures_maquette(doc):
            groupes[("values", cle, unite, None)].append(mesure(cle, item, unite, sources, aujourd_hui))
        for numero, ((section, cle, unite, _), valeurs) in enumerate(groupes.items(), 1):
            resultats.append(dict(field=f"{section}.{cle}", scope=f"{doc['country']}-{len(resultats) + 1}-{numero}",
                                  **resume(valeurs, unite, doc["status"] == "public")))
    return resultats
