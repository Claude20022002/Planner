"""Dialogue avec le noyau Java chargé pour examiner et valider un déplacement."""

from functools import lru_cache
from itertools import product
from pathlib import Path
from subprocess import PIPE, Popen, TimeoutExpired
from tempfile import TemporaryDirectory
from typing import NamedTuple

from bench.verifier import DECLARED_CODES, HARD_CODES
from bench.verifier.inputs import WEIGHTS

from . import TRAVAIL, commande
from .export import exporter

# Indices du vecteur Java Score, avec un compteur par niveau des règles déclarées.
_CODES = (*HARD_CODES, *WEIGHTS, *(DECLARED_CODES * 3), None, "s10_overcapacity")
_DEBUT_DECLAREES = len(HARD_CODES) + len(WEIGHTS)
_DURES = ((1 << len(HARD_CODES)) - 1) | (((1 << len(DECLARED_CODES)) - 1) << _DEBUT_DECLAREES)


class Verdict(NamedTuple):
    couleur: str
    regles: tuple[str, ...]


@lru_cache(maxsize=1024)
def _verdict(masque):
    regles = tuple(sorted({code for i, code in enumerate(_CODES) if code and masque & (1 << i)}))
    return Verdict("rouge" if masque & _DURES else "orange" if regles else "vert", regles)


class NoyauDeplacements:
    """Prépare l'export une fois et garde la JVM vivante pour la série de gestes."""

    def __init__(self, instance, depart):
        TRAVAIL.mkdir(parents=True, exist_ok=True)
        self.dossier = TemporaryDirectory(prefix="deplacements-", dir=TRAVAIL)
        try:
            chemin = Path(self.dossier.name) / "instance.n1"
            self.index = exporter(instance, chemin, "full", depart)
            self.cmd = commande(chemin)
            self.cmd[self.cmd.index("-cp") + 2] = "ma.hestim.solver.noyau.Deplacements"
        except BaseException:
            self.dossier.cleanup()
            raise
        self.lecons = {lecon: i for i, lecon in enumerate(self.index.lecons)}
        self.creneaux = {creneau: i for i, creneau in enumerate(self.index.creneaux)}
        self.salles = {salle: i for i, salle in enumerate(self.index.salles)}
        en_salle = tuple(product(self.index.creneaux, self.index.salles))
        a_distance = tuple(product(self.index.creneaux, (None, *self.index.salles)))
        self.positions = {lecon["id"]: a_distance if lecon["distanciel"] else en_salle
                          for lecon in instance["problem"]["lecons"]}

    def __enter__(self):
        try:
            self.java = Popen(self.cmd, stdin=PIPE, stdout=PIPE, text=True, encoding="ascii")
        except BaseException:
            self.dossier.cleanup()
            raise
        return self

    def __exit__(self, *_):
        try:
            self.java.stdin.close()
            self.java.stdout.close()
            try:
                self.java.wait(timeout=5)
            except TimeoutExpired:
                self.java.kill()
                self.java.wait()
        finally:
            self.dossier.cleanup()

    def _demander(self, message):
        self.java.stdin.write(message + "\n")
        self.java.stdin.flush()
        reponse = self.java.stdout.readline()
        if not reponse:
            raise RuntimeError(f"Le noyau de déplacements s'est arrêté pendant {message!r}.")
        return reponse.split()

    def grille(self, lecon):
        """Rend les verdicts de la grille et laisse le planning à l'identique."""
        code, *masques = self._demander(f"grille {self.lecons[lecon]}")
        positions = self.positions[lecon]
        if code != "positions" or len(masques) != len(positions):
            raise RuntimeError("Réponse de grille incomplète.")
        return {position: _verdict(int(masque)) for position, masque in zip(positions, masques, strict=True)}

    def deplacer(self, lecon, position):
        """Valide le geste si le placement garde le planning faisable."""
        creneau, salle = position
        c = self.creneaux[creneau]
        s = -1 if salle is None else self.salles[salle]
        reponse = self._demander(f"poser {self.lecons[lecon]} {c} {s}")
        if reponse not in (["true"], ["false"]):
            raise RuntimeError("Réponse de déplacement invalide.")
        return reponse == ["true"]
