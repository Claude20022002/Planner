// Mesure en octets le problème de référence et les réponses des deux moteurs locaux.
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { once } from "node:events";
import { access, readdir, readFile } from "node:fs/promises";
import { createInterface } from "node:readline";
import { setTimeout as attendre } from "node:timers/promises";

const dossier = new URL("../../scripts/mesures/mot-02/jeux/", import.meta.url);
const fichiers = (await readdir(dossier)).filter((nom) => nom.endsWith("-probleme.json")).sort();
const problemes = await Promise.all(fichiers.map(async (nom) => {
    const probleme = JSON.parse(await readFile(new URL(nom, dossier), "utf8"));
    const corps = JSON.stringify(probleme);
    return { nom, corps, octets: Buffer.byteLength(corps), dureeSecondes: probleme.dureeSecondes };
}));
const reference = problemes.reduce((plusGrand, candidat) => candidat.octets > plusGrand.octets ? candidat : plusGrand);

const demarrer = async (java, jar, moteur, jeton) => {
    const processus = spawn(java, ["-jar", jar, "--server.address=127.0.0.1", "--server.port=0",
        `--solver.moteur=${moteur}`, `--solver.jeton=${jeton}`],
    { windowsHide: true });
    const ferme = once(processus, "close").catch(() => {});
    const fermer = async () => {
        processus.kill();
        await ferme;
    };
    const lignes = createInterface({ input: processus.stdout });
    processus.stderr.resume();
    let port;
    const pret = new Promise((resolve, reject) => {
        processus.once("error", reject);
        processus.once("exit", (code) => reject(new Error(`Le solveur ${moteur} s'est arrêté au démarrage (code ${code}).`)));
        lignes.on("line", (ligne) => {
            port = ligne.match(/Tomcat started on port (\d+)/)?.[1] ?? port;
            if (port && ligne.includes("Started SolverApplication")) resolve(port);
        });
    });
    const annulation = new AbortController();
    try {
        const portLocal = await Promise.race([
            pret,
            attendre(90_000, null, { signal: annulation.signal }).then(() => {
                throw new Error(`Le solveur ${moteur} ne démarre pas dans le délai.`);
            }),
        ]);
        return { base: `http://127.0.0.1:${portLocal}`, fermer };
    } catch (erreur) {
        await fermer();
        throw erreur;
    } finally {
        annulation.abort();
    }
};

const appeler = async (base, jeton, chemin, options = {}) => {
    const reponse = await fetch(`${base}${chemin}`, {
        ...options,
        headers: { "Content-Type": "application/json", "X-Solver-Token": jeton },
        redirect: "error",
        signal: AbortSignal.timeout(15_000),
    });
    if (!reponse.ok) throw new Error(`Le solveur a répondu HTTP ${reponse.status} à ${options.method ?? "GET"}.`);
    const octets = Buffer.from(await reponse.arrayBuffer());
    return { donnees: JSON.parse(octets.toString("utf8")), octets: octets.length };
};

const mesurer = async (java, jar, moteur) => {
    const jeton = randomUUID();
    const { base, fermer } = await demarrer(java, jar, moteur, jeton);
    try {
        const lancement = await appeler(base, jeton, "/timetables", { method: "POST", body: reference.corps });
        const chemin = `/timetables/${encodeURIComponent(lancement.donnees.id)}`;
        const echeance = Date.now() + (lancement.donnees.dureeSecondes + 30) * 1000;
        let lectures = 0;
        let plusGrandeLecture = 0;
        while (Date.now() < echeance) {
            const etat = await appeler(base, jeton, chemin);
            lectures += 1;
            plusGrandeLecture = Math.max(plusGrandeLecture, etat.octets);
            if (etat.donnees.statut === "ECHEC") throw new Error(`Le calcul ${moteur} se termine en échec.`);
            if (etat.donnees.statut === "NOT_SOLVING" && etat.donnees.score) {
                const arret = await appeler(base, jeton, chemin, { method: "DELETE" });
                return {
                    demande: moteur,
                    utilise: etat.donnees.moteur?.utilise ?? null,
                    raisonRelais: etat.donnees.moteur?.raisonRelais ?? null,
                    lectures,
                    lancementOctets: lancement.octets,
                    plusGrandeLectureOctets: plusGrandeLecture,
                    finaleOctets: etat.octets,
                    arretOctets: arret.octets,
                    plusGrandeReponseOctets: Math.max(lancement.octets, plusGrandeLecture, arret.octets),
                };
            }
            await attendre(2000);
        }
        throw new Error(`Le calcul ${moteur} ne se termine pas dans le délai.`);
    } finally {
        await fermer();
    }
};

const [jar, java = "java"] = process.argv.slice(2);
if (!jar) throw new Error("Utilisation : mesurer-solveur.mjs --entree | <jar solveur> [exécutable Java 21 ou supérieur]");
console.log(JSON.stringify({
    candidats: problemes.map(({ nom, octets }) => ({ nom, octets })),
    reference: { nom: reference.nom, octets: reference.octets, dureeSecondes: reference.dureeSecondes },
}, null, 2));

if (jar !== "--entree") {
    await access(jar);
    for (const moteur of ["timefold", "noyau"]) {
        const resultat = await mesurer(java, jar, moteur);
        console.log(JSON.stringify(resultat, null, 2));
        if (resultat.utilise !== moteur) process.exitCode = 1;
    }
}
