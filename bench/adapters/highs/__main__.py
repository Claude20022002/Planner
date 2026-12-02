"""Commande de l'oracle HiGHS."""

from . import solve
from ..common import command_line

if __name__ == "__main__":
    raise SystemExit(command_line(solve))
