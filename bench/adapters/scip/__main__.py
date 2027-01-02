"""Exécute SCIP sur un fichier instance.v1."""

from ..common import command_line
from . import solve

if __name__ == "__main__":
    raise SystemExit(command_line(solve))
