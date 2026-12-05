"""Manifeste des jeux publics : contenu attendu, sceau de MOT-14, et aucune instance publique suivie par git (plan MOT-16, § 8)."""

import json
import pathlib
import re
import shutil
import subprocess

import pytest

from bench.public.telecharger import DEPOT, MANIFESTE

DONNEES = json.loads(MANIFESTE.read_text(encoding="utf-8"))
FICHIERS = DONNEES["fichiers"]


def du_jeu(jeu, nature="instance"):
    return [f for f in FICHIERS if f["jeu"] == jeu and f["nature"] == nature]


def test_identifiants_uniques_et_acces_connus():
    identifiants = [f["id"] for f in FICHIERS]
    assert len(identifiants) == len(set(identifiants))
    assert {f["acces"] for f in FICHIERS} <= set(DONNEES["acces"])
    for f in FICHIERS:
        if f["acces"] == "libre":
            assert re.match(r"https?://", f["adresse"]), f["id"]
        assert not pathlib.PurePosixPath(f["chemin"]).is_absolute() and ".." not in f["chemin"]


def test_itc2007_vingt_et_une_instances_paires_scellees():
    instances = du_jeu("itc2007")
    assert [f["nom"] for f in instances] == [f"comp{i:02d}" for i in range(1, 22)]
    for f in instances:
        attendu = "scellee" if int(f["nom"][4:]) % 2 == 0 else "libre"
        assert f["acces"] == attendu, f["nom"]
        if attendu == "scellee":
            assert f["sha256"] is None  # jamais téléchargée avant le verdict de MOT-14


def test_xhstt_2014_vingt_cinq_instances_dans_une_archive():
    (archive,) = du_jeu("xhstt", "archive")
    assert len(archive["contient"]) == 25


def test_itc2019_trente_six_instances_sans_adresse():
    instances = du_jeu("itc2019")
    assert len(instances) == 36
    assert {f["groupe"] for f in instances} == {"test", "early", "middle", "late"}
    assert all(f["acces"] == "compte" and f["adresse"] is None for f in instances)


def test_meilleures_connues_relues_a_la_source():
    meilleures = {m["instance"]: m for m in DONNEES["meilleures_connues"]}
    assert meilleures["itc2007-comp05"]["valeur"] == 283  # OptHub, plus bas que Ceschia et al. (284)
    assert meilleures["itc2007-comp12"]["valeur"] == 289  # OptHub, plus bas que Ceschia et al. (294)
    connues = {f["id"] for f in FICHIERS} | {f"xhstt-{nom}" for nom in du_jeu("xhstt", "archive")[0]["contient"]}
    assert set(meilleures) <= connues
    assert all(m["source"].startswith("https://") and m["lue_le"] for m in meilleures.values())


def test_aucune_adresse_electronique_dans_le_manifeste():
    assert "@" not in MANIFESTE.read_text(encoding="utf-8")


@pytest.mark.skipif(shutil.which("git") is None, reason="git absent")
def test_aucune_instance_publique_suivie_par_git():
    suivis = subprocess.run(["git", "ls-files"], cwd=DEPOT, capture_output=True, text=True, check=True).stdout.splitlines()
    noms = {f["nom"] for f in FICHIERS if f["nature"] == "instance"} | set(du_jeu("xhstt", "archive")[0]["contient"])
    interdits = []
    for chemin in suivis:
        base = pathlib.PurePosixPath(chemin)
        racine = base.name.split(".")[0]
        if base.suffix in (".ctt", ".ectt") or base.name in ("XHSTT-2014.zip", "validator.cc") or base.name.startswith("khe-"):
            interdits.append(chemin)
        elif racine in noms or re.match(r"(cbctt|itc2007|itc2019|xhstt)-", racine):
            interdits.append(chemin)
    assert interdits == []
