"""Exerce l'adaptateur sur les échanges HTTP du service, sans Docker."""

import io
import json
from urllib.error import HTTPError

import pytest

from bench.adapters import planner_noyau
from bench.adapters.timefold import service
from bench.generator import generate
from bench.generator.specs import normalize
from bench.runner.e6 import anomalie


@pytest.fixture
def serveur(monkeypatch):
    appels = []
    reponse = {}
    options = {}

    def conteneur(conteneur):
        options.update(conteneur.env, limites=conteneur.limits, image=conteneur.image)
        conteneur.base = "http://faux-service"
        return conteneur

    def ouvrir(requete, timeout):
        methode = requete.get_method()
        donnees = json.loads(requete.data) if requete.data else None
        appels.append((methode, donnees, timeout))
        if methode == "POST":
            if donnees["dureeSecondes"] == 5:
                return io.BytesIO(b'{"id":"chauffe","dureeSecondes":5}')
            if reponse.get("http"):
                raise HTTPError(requete.full_url, reponse["http"], "erreur", {}, io.BytesIO(b"Refus du service"))
            return io.BytesIO(json.dumps(dict(id="e6", dureeSecondes=donnees["dureeSecondes"])).encode())
        if requete.full_url.endswith("chauffe"):
            return io.BytesIO(b'{"statut":"NOT_SOLVING","lecons":[]}')
        if methode == "DELETE":
            return io.BytesIO(b'{"statut":"ARRET_DEMANDE"}')
        if reponse.get("delai"):
            raise TimeoutError("Lecture trop longue")
        return io.BytesIO(json.dumps(reponse).encode())

    monkeypatch.setattr(service.SolverService, "__enter__", conteneur)
    monkeypatch.setattr(service.SolverService, "__exit__", lambda *_: None)
    monkeypatch.setattr(service.SolverService, "cpu_seconds", lambda _: 1.0)
    monkeypatch.setattr(service.SolverService, "logs", lambda _: "")
    monkeypatch.setattr(service.SolverService, "peak_mb", lambda _: 70.0)
    monkeypatch.setattr(service.SolverService, "oom_killed", lambda _: False)
    monkeypatch.setattr(planner_noyau, "image_digest", lambda _: "sha256:" + "0" * 64)
    monkeypatch.setattr(service.urllib.request, "urlopen", ouvrir)
    return reponse, appels, options


def calculer(serveur, *, variante=None, changes=None, moteur="noyau"):
    reponse, appels, options = serveur
    instance = generate(dict(normalize("S1-easy"), rule_profile="full", variant=variante), seed=201)
    reponse.update(statut="NOT_SOLVING", score="0hard/0medium/0soft", dur=0, moyen=0, souple=0,
                   moteur=dict(demande=moteur, utilise=moteur), fautesHeritees=dict(dur=0, violations=[]))
    reponse["lecons"] = [dict(id=a["lesson_id"], creneauId=a["slot_id"], salleId=a["room_id"])
                         for a in instance["planted"]["assignments"]]
    if changes:
        changes(reponse)
    trace = {}
    compte, solution = planner_noyau.solve(instance, 9, 1, 201, "full", moteur=moteur,
                                          image="image-e6", telemetrie=trace, poll=0)
    assert options == dict(SOLVER_MOTEUR=moteur, limites="e6", image="image-e6")
    assert appels[2][1]["dureeSecondes"] == 9 and appels[2][2] == 11
    return compte, solution, trace


def test_succes_decide_par_le_verificateur(serveur):
    compte, solution, trace = calculer(serveur, changes=lambda etat: etat.update(dur=-42))
    assert compte["status"] == "feasible" and trace["verdict"] == "resolu"
    assert compte["t_first"] is not None and compte["peak_rss_mb"] == 70
    assert solution["solver"] == "planner-noyau"
    assert trace["moteur"] == dict(demande="noyau", utilise="noyau")


def test_relais_ne_compte_pas_comme_un_succes_du_noyau(serveur):
    def relayer(etat):
        etat["moteur"].update(utilise="timefold", raisonRelais="Le noyau n'a rien placé")

    compte, solution, trace = calculer(serveur, changes=relayer)
    assert compte["status"] == "feasible" and solution
    assert trace["verdict"] == "relais" and trace["moteur"]["raisonRelais"]
    assert compte["t_first"] is None
    assert anomalie(dict(compte, campaign="e6"), trace, "noyau", compte["image_digest"]) is None


def test_partiel_conserve_les_parts_et_ne_devient_pas_faisable(serveur):
    def retirer(etat):
        etat.update(valide=False)
        etat["lecons"][0].update(creneauId=None, salleId=None)

    compte, solution, trace = calculer(serveur, changes=retirer)
    assert compte["status"] == "unknown" and compte["n_unplaced"] == 1 and not compte["invalid"]
    assert trace["verdict"] == "partiel" and trace["cout_partiel"] is not None
    assert compte["placed_share"]["total"][0] < compte["placed_share"]["total"][1]
    assert solution and compte["objective"] is None


@pytest.mark.parametrize("moteur", ("noyau", "timefold"))
def test_heritage_mesure_par_le_banc_et_reponse_brute_conservee(serveur, moteur):
    bilan = dict(dur=-1, violations=[dict(regle="Salle en conflit")])
    compte, _, trace = calculer(serveur, variante="pinned_room_clash", moteur=moteur,
                               changes=lambda etat: etat.update(fautesHeritees=bilan))
    assert compte["status"] == "feasible" and trace["verdict"] == "resolu"
    assert compte["inherited_violations"] == {"h01_room_clash": 1}
    assert trace["fautesHeritees"] == bilan and trace["fautes_nouvelles"] == 0


def test_erreur_http(serveur):
    compte, solution, trace = calculer(serveur, changes=lambda etat: etat.update(http=400))
    assert compte["status"] == "error" and compte["status_claimed"] == "HTTP 400"
    assert solution is None and trace["moteur"] is None and trace["http_code"] == 400


def test_annonce_complete_invalide_si_une_lecon_est_absente(serveur):
    def supprimer(etat):
        etat["lecons"].pop()
        etat["valide"] = True

    compte, _, trace = calculer(serveur, changes=supprimer)
    assert compte["status"] == "unknown" and compte["invalid"] and trace["verdict"] == "invalide"


def test_borne_http_et_arret(serveur):
    compte, solution, trace = calculer(serveur, changes=lambda etat: etat.update(delai=True))
    assert compte["status"] == "timeout" and trace["arret_externe"]
    assert solution is None and serveur[1][-1] == ("DELETE", None, 1)


def test_image_sans_identite_interrompt_la_campagne(serveur):
    compte, _, trace = calculer(serveur, changes=lambda etat: etat.pop("moteur"))
    assert compte["status"] == "feasible" and trace["verdict"] == "invalide"
    assert anomalie(dict(compte, campaign="e6"), trace, "noyau", compte["image_digest"]) == "moteur absent de la réponse"


def _reponse_plantee(reponse):
    instance = generate(dict(normalize("S1-easy"), rule_profile="full"), seed=201)
    reponse.update(statut="NOT_SOLVING", score="0hard/0medium/0soft", dur=0, moyen=0, souple=0,
                   moteur=dict(demande="noyau", utilise="noyau"), fautesHeritees=dict(dur=0, violations=[]),
                   lecons=[dict(id=a["lesson_id"], creneauId=a["slot_id"], salleId=a["room_id"])
                           for a in instance["planted"]["assignments"]])
    return instance


def test_lns_et_recherches_transmises_au_service(serveur):
    reponse, _, options = serveur
    instance = _reponse_plantee(reponse)
    planner_noyau.solve(instance, 9, 1, 201, "full", image="image-p3", poll=0, limites="vps", recherches=1, lns=True)
    assert options == dict(SOLVER_MOTEUR="noyau", SOLVER_RECHERCHES="1", SOLVER_LNS="oui", limites="vps", image="image-p3")


def test_lns_absente_laisse_le_defaut_du_service(serveur):
    reponse, _, options = serveur
    instance = _reponse_plantee(reponse)
    planner_noyau.solve(instance, 9, 1, 201, "full", image="image-p3", poll=0, limites="vps")
    assert options == dict(SOLVER_MOTEUR="noyau", limites="vps", image="image-p3")


def test_lns_refuse_une_valeur_ambigue():
    with pytest.raises(ValueError):
        planner_noyau.solve(dict(), 9, 1, 201, "full", lns="oui")
