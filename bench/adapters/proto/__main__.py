"""python -m bench.adapters.proto instance.json --time-limit 30 --threads 1 --seed 1 --profile core"""
import sys

from ..common import command_line
from . import solve

if __name__ == "__main__":
    sys.exit(command_line(solve))
