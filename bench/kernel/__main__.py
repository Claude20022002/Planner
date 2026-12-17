"""Entrée en ligne de commande de l'adaptateur Java."""

from bench.adapters.common import command_line
from . import solve

if __name__ == "__main__":
    raise SystemExit(command_line(solve))
