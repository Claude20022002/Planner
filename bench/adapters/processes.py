"""Exécute un sous-processus avec délai externe et mesure de son arbre."""

import os
from pathlib import Path
import signal
import subprocess
from time import monotonic

try:
    import psutil
except (ImportError, OSError):
    psutil = None


class Sampler:
    """Échantillonne le RSS total et le temps CPU par processus observé."""

    def __init__(self, pid):
        self.cpu = {}
        self.peak = None
        self.root = None
        if psutil is not None:
            try:
                self.root = psutil.Process(pid)
            except psutil.Error:
                pass

    def sample(self):
        if self.root is None:
            return
        rss = 0
        try:
            nodes = [self.root, *self.root.children(recursive=True)]
        except psutil.Error:
            return
        for node in nodes:
            try:
                with node.oneshot():
                    times = node.cpu_times()
                    rss += node.memory_info().rss
                    self.cpu[node.pid, node.create_time()] = times.user + times.system
            except psutil.Error:
                continue
        self.peak = max(self.peak or 0, rss / (1024 * 1024))

    def results(self):
        return dict(cpu_time=sum(self.cpu.values()) if self.cpu else None, peak_rss_mb=self.peak)


def terminate_tree(process, job):
    """Arrête le groupe Unix ou l'arbre Windows du processus de calcul."""
    if job is not None and job.terminate():
        process.wait(timeout=2)
        return
    if os.name != "nt":
        try:
            os.killpg(process.pid, signal.SIGKILL)
        except ProcessLookupError:
            pass
    else:
        try:
            subprocess.run(["taskkill", "/PID", str(process.pid), "/T", "/F"], timeout=2,
                           stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL,
                           stderr=subprocess.DEVNULL, check=False)
        except (OSError, subprocess.TimeoutExpired):
            pass
    if process.poll() is None:
        process.kill()
    process.wait(timeout=2)


def attach_job(pid):
    if os.name == "nt":
        from .windows_job import Job
        try:
            return Job(pid)
        except OSError:
            return None
    return None


def run_process(command, deadline, directory):
    """Surveille le calcul jusqu'au résultat ou à l'expiration du temps."""
    error_path = Path(directory, "stderr.txt")
    timed_out = False
    with error_path.open("wb") as error:
        with subprocess.Popen(command, stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL,
                              stderr=error, start_new_session=os.name != "nt") as process:
            job = attach_job(process.pid)
            sampler = Sampler(process.pid)
            try:
                while True:
                    sampler.sample()
                    delay = deadline - monotonic()
                    if delay <= 0:
                        timed_out = True
                        terminate_tree(process, job)
                        break
                    try:
                        process.wait(timeout=min(delay, 0.025))
                        break
                    except subprocess.TimeoutExpired:
                        continue
            finally:
                if process.poll() is None:
                    terminate_tree(process, job)
                if job is not None:
                    job.close()
    message = error_path.read_bytes()[-4000:].decode("utf-8", errors="replace").strip()
    return timed_out, process.returncode, message, sampler.results()
