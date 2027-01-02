"""Service du solveur dans un conteneur jetable : démarrage, appels HTTP, mémoire, arrêt.

Un conteneur neuf par mesure, limité comme le contrat le dit, jeton éphémère, port aléatoire sur 127.0.0.1.
Seuls les conteneurs portant l'étiquette planner.bench=mot-14 sont créés et retirés ici.
"""
from __future__ import annotations

import json
import os
import re
import secrets
import subprocess
import time
import urllib.error
import urllib.request

IMAGE = os.environ.get("BENCH_IMAGE", "planner-solver:mot-14")
LABEL = "planner.bench=mot-14"
LIMITS = {"vps": ("1.5", "640m"), "free": ("4", "2g"), "e6": ("2", "1g")}


class ServiceError(RuntimeError):
    """Réponse HTTP d'erreur, ou service injoignable."""

    def __init__(self, status: int, body: str):
        super().__init__(f"HTTP {status}: {body[:300]}")
        self.status = status
        self.body = body


def _docker(*args: str, check: bool = True) -> str:
    done = subprocess.run(["docker", *args], capture_output=True, text=True, encoding="utf8", errors="replace")
    if check and done.returncode:
        raise RuntimeError(f"docker {args[0]}: {done.stderr.strip()[:300]}")
    return done.stdout.strip()


def image_digest(image: str | None = None) -> str:
    return _docker("image", "inspect", image or IMAGE, "--format", "{{.Id}}")


class SolverService:
    """Gestionnaire de contexte : `with SolverService() as s: s.solve(...)`."""

    def __init__(self, limits: str = "vps", java_opts: str | None = None, env: dict | None = None, mounts: list | None = None,
                 image: str | None = None):
        self.image = image or IMAGE
        self.limits, self.java_opts, self.env, self.mounts = limits, java_opts, env or {}, mounts or []
        self.token = secrets.token_hex(24)
        self.name = f"planner_bench_{secrets.token_hex(4)}"

    def __enter__(self) -> "SolverService":
        cpus, memory = LIMITS[self.limits]
        args = ["run", "-d", "--name", self.name, "--label", LABEL, "--oom-score-adj", "1000", "--cpus", cpus, "--memory", memory, "--memory-swap", memory,
                "-e", "SOLVER_TOKEN", "-p", "127.0.0.1::8080"]
        if os.environ.get("BENCH_CPUSET"):  # serveur partagé : cœurs réservés au banc
            args += ["--cpuset-cpus", os.environ["BENCH_CPUSET"]]
        if self.java_opts:
            args += ["-e", f"JAVA_OPTS={self.java_opts}"]
        for key, value in self.env.items():
            args += ["-e", f"{key}={value}"]
        for mount in self.mounts:
            args += ["-v", mount]

        started = time.perf_counter()
        done = subprocess.run(["docker", *args, self.image], capture_output=True, text=True, env={**os.environ, "SOLVER_TOKEN": self.token})
        if done.returncode:
            raise RuntimeError(done.stderr.strip()[:300])
        port = _docker("port", self.name, "8080").splitlines()[0].rsplit(":", 1)[1]
        self.base = f"http://127.0.0.1:{port}"
        while True:
            try:
                urllib.request.urlopen(self.base + "/health", timeout=2).read()
                break
            except (urllib.error.URLError, ConnectionError, TimeoutError, OSError):
                if time.perf_counter() - started > 90:
                    self.__exit__()
                    raise RuntimeError("le service ne démarre pas")
                time.sleep(0.2)
        self.startup_seconds = time.perf_counter() - started
        return self

    def __exit__(self, *_) -> None:
        _docker("rm", "-f", self.name, check=False)

    # ── HTTP ────────────────────────────────────────────────────────────────
    def call(self, method: str, path: str, body: bytes | dict | None = None, timeout: float = 120.0, token: str | None = None):
        data = json.dumps(body).encode() if isinstance(body, dict) else body
        request = urllib.request.Request(self.base + path, method=method, data=data, headers={
            "X-Solver-Token": self.token if token is None else token, "Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(request, timeout=timeout) as answer:
                return json.load(answer)
        except urllib.error.HTTPError as error:
            raise ServiceError(error.code, error.read().decode("utf8", "replace")) from None

    def logs(self) -> str:
        done = subprocess.run(["docker", "logs", self.name], capture_output=True, text=True, encoding="utf8", errors="replace")
        return done.stdout + done.stderr

    def peak_mb(self) -> float | None:
        out = _docker("exec", self.name, "cat", "/sys/fs/cgroup/memory.peak", check=False)
        return round(int(out) / 1048576, 1) if out.isdigit() else None

    def cpu_seconds(self) -> float | None:
        match = re.search(r"usage_usec (\d+)", _docker("exec", self.name, "cat", "/sys/fs/cgroup/cpu.stat", check=False))
        return int(match.group(1)) / 1e6 if match else None

    def oom_killed(self) -> bool:
        return _docker("inspect", self.name, "--format", "{{.State.OOMKilled}}", check=False) == "true"

    # ── Calcul ──────────────────────────────────────────────────────────────
    def solve(self, problem: dict, seconds: int, poll: float = 0.25, guard: float = 30.0, on_state=None,
              *, borner_http: bool = False) -> dict:
        """Lance, observe et rend {post, first_state, total, requested, state, trajectory, killed}."""
        payload = json.dumps({**problem, "dureeSecondes": seconds}, separators=(",", ":")).encode()
        t0 = time.perf_counter()
        limite = t0 + seconds + guard
        accepted = self.call("POST", "/timetables", payload, timeout=seconds + guard if borner_http else 120)
        posted = time.perf_counter() - t0
        trajectory, last, killed = [], None, False
        state = None
        while True:
            delai = limite - time.perf_counter()
            if borner_http and delai <= 0:
                killed = True
                break
            try:
                state = self.call("GET", f"/timetables/{accepted['id']}", timeout=delai if borner_http else 120)
            except OSError as erreur:
                if not borner_http or not isinstance(getattr(erreur, "reason", erreur), TimeoutError):
                    raise
                killed = True
                break
            now = time.perf_counter() - t0
            placed = sum(1 for lesson in state["lecons"] if lesson.get("creneauId") is not None)
            key = (state.get("dur"), state.get("moyen"), state.get("souple"), placed)
            if key != last:
                trajectory.append([round(now, 3), *key])
                last = key
                if on_state:
                    on_state(now, state)
            if state["statut"] in ("NOT_SOLVING", "ECHEC"):
                break
            if now > seconds + guard:
                killed = True
                break
            time.sleep(min(poll, max(0, limite - time.perf_counter())) if borner_http else poll)
        total = time.perf_counter() - t0
        if killed and borner_http:
            try:
                self.call("DELETE", f"/timetables/{accepted['id']}", timeout=1)
            except (ServiceError, OSError):
                pass  # La sortie du contexte retire le conteneur même sans accusé d'arrêt.
        return {"post": posted, "total": total, "requested": accepted["dureeSecondes"], "id": accepted["id"],
                "payload_bytes": len(payload), "state": state, "trajectory": trajectory, "killed": killed}


_PHASE = re.compile(r"(Construction Heuristic|Local Search) phase \(\d+\) ended: time spent \((\d+)\).*?"
                    r"move evaluation speed \(([\d ,  ]+)/sec\), step total \((\d+)\)")


def phases(logs: str) -> list[dict]:
    """Fins de phase du journal de Timefold : durée cumulée (ms), vitesse d'évaluation, nombre de pas."""
    return [{"phase": m[0], "ms": int(m[1]), "speed": int(re.sub(r"\D", "", m[2])), "steps": int(m[3])} for m in _PHASE.findall(logs)]
