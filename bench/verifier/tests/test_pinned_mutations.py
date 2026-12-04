"""Vérifie que les témoins CX-21 détectent six régressions ciblées."""

from pathlib import Path

import pytest

from bench import verifier
from bench.verifier import declared, facts, hard

from . import test_pinned as cas


@pytest.mark.parametrize("source, cible, nom, avant, apres, temoin", [
    pytest.param(facts, verifier, "Report", "ids <= self.pinned", "ids & self.pinned",
                 cas.test_h12_intercaler_une_lecon_recalcule_les_paires_de_campus, id="une-seule-epinglee"),
    pytest.param(hard, hard, "h11_daily_minutes",
                 'report.add("h11_daily_minutes", 1 + excess // 60, (p.id for p in values))',
                 'report.add("h11_daily_minutes", 1 + excess // 60, (p.id for p in values), '
                 'inherited=max(0, 1 + (sum(p.end - p.start for p in values if p.lesson["epinglee"]) - limit) // 60))',
                 cas.test_h11_journee_entiere_devient_nouvelle_avec_une_lecon_libre, id="plafond-soustrait"),
    pytest.param(hard, hard, "c02_unknown_reference", "if pinned_room not in facts.rooms:", "if False:",
                 cas.test_salle_hors_liste_se_compte_h07_et_occupe_les_ressources, id="salle-hors-liste-c02"),
    pytest.param(verifier, cas, "verify", "feasible = complete and valid_placed", "feasible = valid_placed",
                 cas.test_partiel_sans_faute_nouvelle_reste_unknown, id="partiel-faisable"),
    pytest.param(declared, declared, "paquets_entiers", "if places and places != libres:", "if False:",
                 cas.test_en_meme_temps_refuse_un_paquet_a_moitie_place_meme_sans_compteur_d_ensemble, id="paquet-a-moitie"),
    pytest.param(declared, declared, "en_meme_temps", "p.id in report.pinned and opposes_epingles", "p.id in report.pinned",
                 cas.test_en_meme_temps_tient_compte_de_tous_les_vis_a_vis_places, id="seule-lecon-fautive"),
])
def test_mutant_tue(monkeypatch, source, cible, nom, avant, apres, temoin):
    temoin()
    texte = Path(source.__file__).read_text(encoding="utf-8")
    assert texte.count(avant) == 1
    variables = vars(source).copy()
    exec(compile(texte.replace(avant, apres), source.__file__, "exec"), variables)
    monkeypatch.setattr(cible, nom, variables[nom])
    with pytest.raises(AssertionError):
        temoin()
