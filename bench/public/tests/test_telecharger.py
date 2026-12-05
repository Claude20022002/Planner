"""Téléchargement des jeux publics : empreinte, scellées, comptes, destination hors du dépôt (plan MOT-16, § 8)."""

import hashlib
import json

import pytest

from bench.public.telecharger import DEPOT, Arret, principal, telecharger, verifier_dossier

CONTENU = b"Name: essai\n"
SHA = hashlib.sha256(CONTENU).hexdigest()


def entree(**champs):
    base = {"id": "itc2007-essai", "jeu": "itc2007", "adresse": "https://exemple.invalid/essai.ectt", "chemin": "itc2007/essai.ectt",
            "sha256": SHA, "acces": "libre"}
    return {**base, **champs}


def jamais(adresse):
    raise AssertionError(f"lecture interdite : {adresse}")


def test_empreinte_fausse_arrete_et_ne_garde_rien(tmp_path):
    with pytest.raises(Arret, match="SHA-256"):
        telecharger(entree(sha256="0" * 64), tmp_path, lire=lambda _: CONTENU)
    assert not any(tmp_path.rglob("*"))


def test_empreinte_juste_puis_present_sans_relire(tmp_path):
    assert telecharger(entree(), tmp_path, lire=lambda _: CONTENU) == "telecharge"
    assert (tmp_path / "itc2007" / "essai.ectt").read_bytes() == CONTENU
    assert telecharger(entree(), tmp_path, lire=jamais) == "present"


def test_fichier_local_altere_est_retelecharge(tmp_path):
    (tmp_path / "itc2007").mkdir()
    (tmp_path / "itc2007" / "essai.ectt").write_bytes(b"autre")
    assert telecharger(entree(), tmp_path, lire=lambda _: CONTENU) == "telecharge"
    assert (tmp_path / "itc2007" / "essai.ectt").read_bytes() == CONTENU


def test_empreinte_absente_demande_noter(tmp_path):
    with pytest.raises(Arret, match="--noter"):
        telecharger(entree(sha256=None), tmp_path, lire=jamais)
    fiche = entree(sha256=None)
    assert telecharger(fiche, tmp_path, noter=True, lire=lambda _: CONTENU) == "note"
    assert fiche["sha256"] == SHA


@pytest.mark.parametrize("acces", ["scellee", "compte"])
def test_scellees_et_comptes_jamais_lus(tmp_path, acces):
    assert telecharger(entree(acces=acces, adresse=None), tmp_path, noter=True, lire=jamais) == acces
    assert not any(tmp_path.rglob("*"))


def deposer(tmp_path, contenu=CONTENU):
    (tmp_path / "itc2019").mkdir()
    (tmp_path / "itc2019" / "essai.xml").write_bytes(contenu)


def compte(**champs):
    return entree(id="itc2019-essai", jeu="itc2019", adresse=None, chemin="itc2019/essai.xml", acces="compte", **champs)


def test_compte_depose_et_juste_present_sans_reseau_e4_1(tmp_path):
    deposer(tmp_path)
    assert telecharger(compte(), tmp_path, lire=jamais) == "present"


def test_compte_depose_empreinte_fausse_arrete_e4_1(tmp_path):
    deposer(tmp_path, b"autre")
    with pytest.raises(Arret, match="SHA-256"):
        telecharger(compte(), tmp_path, lire=jamais)


def test_compte_depose_sans_empreinte_demande_noter_e4_1(tmp_path):
    deposer(tmp_path)
    with pytest.raises(Arret, match="--noter"):
        telecharger(compte(sha256=None), tmp_path, lire=jamais)
    fiche = compte(sha256=None)
    assert telecharger(fiche, tmp_path, noter=True, lire=jamais) == "note" and fiche["sha256"] == SHA


def test_destination_dans_le_depot_refusee(tmp_path):
    for interdit in (DEPOT, DEPOT / "bench" / "public"):
        with pytest.raises(Arret, match="hors du dépôt"):
            verifier_dossier(interdit)
    assert verifier_dossier(tmp_path) == tmp_path.resolve()


def manifeste_essai(tmp_path, sha):
    chemin = tmp_path / "manifeste.json"
    chemin.write_text(json.dumps({"fichiers": [entree(sha256=sha)]}), encoding="utf-8")
    return chemin


def test_principal_rend_un_code_non_nul_sur_empreinte_fausse(tmp_path):
    manifeste = manifeste_essai(tmp_path, "0" * 64)
    code = principal(["--dossier", str(tmp_path / "jeux")], lire=lambda _: CONTENU, manifeste=manifeste)
    assert code == 1


def test_principal_note_les_empreintes_absentes(tmp_path):
    manifeste = manifeste_essai(tmp_path, None)
    assert principal(["--dossier", str(tmp_path / "jeux"), "--noter"], lire=lambda _: CONTENU, manifeste=manifeste) == 0
    assert json.loads(manifeste.read_text(encoding="utf-8"))["fichiers"][0]["sha256"] == SHA
    assert principal(["--dossier", str(tmp_path / "jeux")], lire=jamais, manifeste=manifeste) == 0
