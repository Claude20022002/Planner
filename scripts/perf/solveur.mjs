/**
 * Rôle : dit si le solveur peut être mesuré ici, sans le lancer et sans Docker.
 * college-fictif --resoudre attend sans limite : on ne l'appelle pas.
 *
 * Lancement : node scripts/perf/solveur.mjs
 */
import fs from "node:fs";
import net from "node:net";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const instance = path.join(RACINE, "solver", "src", "test", "resources", "college-fictif.json");

const ecoute = (port) => new Promise((resoudre) => {
    const socket = net.connect({ host: "127.0.0.1", port, timeout: 800 }, () => {
        socket.end();
        resoudre(true);
    });
    const non = () => resoudre(false);
    socket.on("error", non);
    socket.on("timeout", () => {
        socket.destroy();
        non();
    });
});

const outil = (commande) => {
    const resultat = spawnSync(commande, ["-version"], { encoding: "utf8", timeout: 8000, windowsHide: true });
    if (resultat.error || resultat.status !== 0) return "absent";
    return (resultat.stderr || resultat.stdout || "").split(/\r?\n/).find((ligne) => ligne.trim()) ?? "présent";
};

const ouvert = await ecoute(8080);
const resume = {
    port_8080: ouvert,
    instance_college_fictif: fs.existsSync(instance),
    java: outil("java"),
    mvn: outil("mvn"),
    conclusion: ouvert
        ? "Un service écoute 127.0.0.1:8080. Cette étude ne l'a pas appelé."
        : "Rien n'écoute 127.0.0.1:8080. MOT-14 et college-fictif --resoudre ne tournent pas : le script attendrait sans fin, et Docker n'est pas lancé.",
};
console.log(JSON.stringify(resume, null, 2));
