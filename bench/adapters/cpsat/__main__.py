"""Commande de l'oracle CP-SAT."""

from . import solve
from ..common import command_line

if __name__ == "__main__":
    raise SystemExit(command_line(solve))
