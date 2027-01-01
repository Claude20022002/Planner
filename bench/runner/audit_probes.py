"""Sondes de l'audit (phase 1) : petits essais ciblés sur le service réel, un fichier JSON de preuves en sortie.

Ce ne sont pas des mesures de campagne : elles montrent un comportement, pas une performance.
    python -m bench.runner.audit_probes <sortie.json> [noms de sondes...]
"""
from __future__ import annotations

import copy
import json
import pathlib
import random
import sys
import time

from bench.adapters.timefold.service import ServiceError, SolverService, phases

CAMPUS = pathlib.Path("scripts/mesures/mot-02/jeux/campus-480-probleme.json")
HUGE = pathlib.Path("scripts/mesures/mot-02/jeux/superieur-probleme.json")
WEIGHTS = ["Un seul campus par jour pour un groupe", "Séances d'un enseignement sur des jours différents",
           "CM avant TD et TP du même module", "Journées sans trous", "Vœu : créneau à éviter", "Vœu : créneau préféré",
           "Pas de salle en distanciel", "Salle à la taille du groupe", "Même salle pour deux cours qui se suivent"]


def campus() -> dict:
    return json.loads(CAMPUS.read_text(encoding="utf8"))


def lesson(i: int, **changes) -> dict:
    return {"id": f"l{i}", "enseignementId": i, "coursId": 1, "type": "TD", "regime": "initiale", "longueur": 1,
            "enseignants": [i], "groupes": [i], "groupesDirects": [i], "feuilles": [i], "effectif": 20, "typeSalleRequis": None,
            "equipementsRequis": [], "distanciel": False, "epinglee": False, **changes}


def micro(lessons: list, rooms: int = 1, **changes) -> dict:
    base = campus()
    return {"creneaux": base["creneaux"][:8], "voeux": [], "ressources": [], "parametres": base["parametres"], "lecons": lessons,
            "salles": [{"id": r + 1, "nom": f"R{r + 1}", "capacite": 30, "type": "salle", "equipements": [], "campusId": 1}
                       for r in range(rooms)], **changes}


def brief(result: dict) -> dict:
    state = result["state"]
    return {"total_s": round(result["total"], 2), "statut": state["statut"], "score": state.get("score"), "erreur": state.get("erreur"),
            "placees": result["trajectory"][-1][4], "lecons": len(state["lecons"]), "premier": result["trajectory"][:2][-1],
            "dernier": result["trajectory"][-1], "violations": [(v["contrainte"], v["dur"], v["souple"]) for v in state.get("violations") or []]}


def attempt(service, problem: dict, seconds: int = 5) -> dict:
    try:
        return brief(service.solve(problem, seconds))
    except ServiceError as error:
        return {"http": error.status, "corps": error.body[:240]}


def probe_floor(s):
    """Problème trivial : combien de temps le service garde-t-il un résultat déjà optimal (coût 0) ?"""
    attempt(s, micro([lesson(1)]))  # chauffe, écartée
    return [attempt(s, micro([lesson(1), lesson(2)]), d) for d in (5, 30, 60)]


def probe_infeasible(s):
    """Neuf leçons d'un enseignant pour huit créneaux : infaisable par le principe des tiroirs."""
    return attempt(s, micro([lesson(i, enseignants=[1], groupes=[i], feuilles=[i]) for i in range(1, 10)], rooms=9))


def probe_partial(s):
    """Grand jeu, peu de temps : le score annoncé d'une solution incomplète."""
    problem = json.loads(HUGE.read_text(encoding="utf8"))
    return attempt(s, problem, 30)


def probe_mixed_leaves(s):
    """Une leçon avec feuilles, une autre sans (groupesDirects = la promotion) : le conflit CM/TD est-il vu ?"""
    cm = lesson(1, type="CM", groupes=[1, 4, 5], groupesDirects=[1], feuilles=[])
    td = lesson(2, groupes=[4, 1], groupesDirects=[4], feuilles=[4])
    both = [dict(cm, creneau={"id": 1}, salle={"id": 1}, epinglee=True), dict(td, creneau={"id": 1}, salle={"id": 2}, epinglee=True)]
    full = [dict(both[0], feuilles=[4, 5]), both[1]]
    return {"sans_feuilles": attempt(s, micro(both, rooms=2)), "avec_feuilles": attempt(s, micro(full, rooms=2))}


def probe_inputs(s):
    """Entrées malformées ou douteuses : refus clair, plantage ou acceptation silencieuse ?"""
    ok = micro([lesson(1), lesson(2)], rooms=2)
    cases = {}

    def case(name, change):
        problem = copy.deepcopy(ok)
        change(problem)
        cases[name] = attempt(s, problem)

    case("salle_en_double", lambda p: p["salles"].append(dict(p["salles"][0])))
    case("creneau_en_double", lambda p: p["creneaux"].append(dict(p["creneaux"][0])))
    case("lecon_en_double", lambda p: p["lecons"][1].update(id="l1"))
    case("aucun_creneau", lambda p: p.update(creneaux=[]))
    case("aucune_salle", lambda p: p.update(salles=[]))
    case("aucune_lecon", lambda p: p.update(lecons=[]))
    case("champ_inconnu", lambda p: p.update(poidDesRegles={"x": 1}))
    case("regle_inconnue", lambda p: p.update(poidsDesRegles={"x": 1}))
    case("poids_negatif", lambda p: p.update(poidsDesRegles={WEIGHTS[0]: -1}))
    case("regime_inconnu", lambda p: p["lecons"][0].update(regime="soir"))
    case("effectif_negatif", lambda p: p["lecons"][0].update(effectif=-5))
    case("epinglee_creneau_inconnu", lambda p: p["lecons"][0].update(epinglee=True, creneau={"id": 999}))
    case("epinglee_salle_inconnue", lambda p: p["lecons"][0].update(epinglee=True, creneau={"id": 1}, salle={"id": 999}))
    case("suivant_inconnu", lambda p: [c.update(suivantId=999) for c in p["creneaux"]] and p["lecons"][0].update(longueur=2))
    case("creneau_fin_avant_debut", lambda p: p["creneaux"][0].update(fin=100))
    case("voeu_type_inconnu", lambda p: p["voeux"].append({"enseignantId": 1, "creneauId": 1, "type": "JAMAIS"}))
    case("voeux_null", lambda p: p.update(voeux=None))
    case("enseignants_vides", lambda p: p["lecons"][0].update(enseignants=[], groupes=[], groupesDirects=[], feuilles=[]))
    case("salle_null_dans_liste", lambda p: p["salles"].append(None))
    cases["duree_negative"] = attempt(s, ok, -5)
    return cases


def probe_determinism(s):
    """Trois résolutions identiques de 20 s, puis trois ordres de leçons différents, puis tous les poids × 10."""
    base, out = campus(), {}
    out["identiques"] = [attempt(s, base, 20)["score"] for _ in range(3)]
    shuffled = []
    for seed in range(3):
        problem = copy.deepcopy(base)
        random.Random(seed).shuffle(problem["lecons"])
        random.Random(seed).shuffle(problem["salles"])
        shuffled.append(attempt(s, problem, 20)["score"])
    out["permutees"] = shuffled
    defaults = dict(zip(WEIGHTS, [10, 20, 5, 5, 3, 1, 5, 1, 2]))
    out["poids_x10"] = [attempt(s, {**base, "poidsDesRegles": {k: 10 * v for k, v in defaults.items()}}, 20)["score"]]
    return out


def probe_warm_start(s):
    """Solution de 30 s, renvoyée telle quelle (non épinglée) : est-elle reprise, et que coûte la reprise ?"""
    base = campus()
    cold = s.solve(base, 30)
    placed = {x["id"]: x for x in cold["state"]["lecons"]}
    warm = copy.deepcopy(base)
    for item in warm["lecons"]:
        item["creneau"], item["salle"] = {"id": placed[item["id"]]["creneauId"]}, {"id": placed[item["id"]]["salleId"]}
    hot = s.solve(warm, 30)
    after = {x["id"]: x for x in hot["state"]["lecons"]}
    changed = sum(1 for k in placed if (placed[k].get("creneauId"), placed[k].get("salleId")) != (after[k].get("creneauId"), after[k].get("salleId")))
    return {"froid": brief(cold), "chaud": brief(hot), "affectations_modifiees": changed, "lecons": len(placed)}


def probe_ablation(s):
    """Vitesse d'évaluation (recherche locale) règle souple coupée ou non, en ordre mêlé, après une chauffe de 25 s."""
    base, out = campus(), {}
    s.solve(base, 25)
    plan = [(name, i) for i in range(3) for name in ("référence", *WEIGHTS)]
    random.Random(7).shuffle(plan)
    for name, _ in plan:
        before = len(phases(s.logs()))
        s.solve({**base, "poidsDesRegles": {} if name == "référence" else {name: 0}}, 8)
        time.sleep(0.2)
        out.setdefault(name, []).append(phases(s.logs())[before:][-1]["speed"])
    return out


def probe_capacity(s):
    """Trois calculs à la fois (deux permis), puis arrêt demandé : réponses et délais."""
    base, ids, out = campus(), [], {}
    for i in range(3):
        try:
            ids.append(s.call("POST", "/timetables", {**base, "dureeSecondes": 60})["id"])
        except ServiceError as error:
            out[f"calcul_{i + 1}"] = {"http": error.status, "corps": error.body[:120]}
    time.sleep(3)
    for i in ids:
        s.call("DELETE", f"/timetables/{i}")
    t0 = time.perf_counter()
    while any(s.call("GET", f"/timetables/{i}")["statut"] != "NOT_SOLVING" for i in ids) and time.perf_counter() - t0 < 30:
        time.sleep(0.05)
    out["arret_s"] = round(time.perf_counter() - t0, 2)
    timings = []
    for _ in range(3):
        t = time.perf_counter()
        s.call("GET", f"/timetables/{ids[0]}")
        timings.append(round(time.perf_counter() - t, 3))
    out["lectures_apres_calcul_s"] = timings
    try:
        s.call("GET", f"/timetables/{ids[0]}", token="x" * 40)
    except ServiceError as error:
        out["jeton_faux"] = error.status
    return out


PROBES = {name[6:]: fn for name, fn in list(globals().items()) if name.startswith("probe_")}


def main() -> int:
    target, names = pathlib.Path(sys.argv[1]), sys.argv[2:] or list(PROBES)
    results = json.loads(target.read_text(encoding="utf8")) if target.exists() else {}
    for name in names:
        with SolverService() as service:
            print(f"→ {name}", flush=True)
            results[name] = {"resultat": PROBES[name](service), "pic_mio": service.peak_mb(), "oom": service.oom_killed()}
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(json.dumps(results, ensure_ascii=False, indent=1), encoding="utf8")
    return 0


if __name__ == "__main__":
    sys.exit(main())
