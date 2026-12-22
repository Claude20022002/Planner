/**
 * Banc du studio de planification (EDT-09, étape 1) : poids du jeu de données d'une semaine,
 * temps du verdict partagé et grille par tranches (`evaluerGrille`), sur des écoles fictives de plusieurs tailles. Rien ne touche une base.
 *
 * Lancement, depuis la racine du dépôt (les modules du serveur doivent être installés) :
 *   node bench/studio/verdict.mjs            tailles 4, 8, 40 et 100 promotions
 *   node bench/studio/verdict.mjs 8 40       tailles choisies
 * Sortie : un tableau Markdown à recopier dans bench/studio/mesures.md avec la date et le poste.
 */
import { gzipSync } from "node:zlib";
import { performance } from "node:perf_hooks";
import { construireJeu } from "../../backend/services/planning/studio/semaine.js";
import { evaluer, evaluerGrille, indexerJeu } from "../../shared/planning/verdict/index.js";
import { ecoleFictive } from "./jeu-fictif.mjs";

const POSES = 5000; // verdicts d'un créneau, tirés au hasard
const GRILLES = 300; // grilles complètes : une séance saisie, tous les créneaux de la semaine
const OUVERTURES = 30; // indexations du jeu (ouverture de la semaine)
// Grille par tranches : 50 ms au profil lent (processeur six fois plus lent) font environ 8,3 ms ici
const RALENTI = 6;
const BUDGET = 50 / RALENTI;

const centile = (valeurs, p) => {
    const tri = [...valeurs].sort((a, b) => a - b);
    return tri[Math.min(tri.length - 1, Math.max(0, Math.ceil(p * tri.length) - 1))];
};
const chrono = (fn) => {
    const debut = performance.now();
    const resultat = fn();
    return [performance.now() - debut, resultat];
};
const ms = (x) => (x < 1 ? x.toFixed(3) : x.toFixed(1));
const kio = (octets) => (octets / 1024).toFixed(1);

const mesurer = async (promotions) => {
    const ecole = ecoleFictive(promotions);
    const { hasard } = ecole;
    const [tempsJeu, jeu] = chrono(() => construireJeu(ecole));
    const json = JSON.stringify(jeu);

    const ouvertures = Array.from({ length: OUVERTURES }, () => chrono(() => indexerJeu(JSON.parse(json)))[0]);
    const index = indexerJeu(jeu);
    const seances = jeu.seances;
    const dateDu = (creneau) => ecole.dates[["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"].indexOf(creneau.jour_semaine)];
    // La séance saisie, posée sur un créneau (et une salle) : c'est ce qu'évalue le survol
    const poser = (seance, creneau, idSalle = seance.id_salle) =>
        ({ ...seance, date_seance: dateDu(creneau), id_creneau: creneau.id_creneau, id_salle: idSalle });

    for (let i = 0; i < 500; i++) evaluer(index, poser(seances[i % seances.length], jeu.creneaux[i % jeu.creneaux.length])); // chauffe
    let impossibles = 0;
    const poses = Array.from({ length: POSES }, () => {
        const seance = seances[Math.floor(hasard() * seances.length)];
        const creneau = jeu.creneaux[Math.floor(hasard() * jeu.creneaux.length)];
        const pose = poser(seance, creneau, ecole.salles[Math.floor(hasard() * ecole.salles.length)]);
        const [t, { verdict }] = chrono(() => evaluer(index, pose));
        if (verdict === "impossible") impossibles++;
        return t;
    });
    const grilles = Array.from({ length: GRILLES }, () => {
        const seance = seances[Math.floor(hasard() * seances.length)];
        return chrono(() => jeu.creneaux.map((c) => evaluer(index, poser(seance, c))))[0];
    });
    // La même grille, calculée par tranches (evaluerGrille) : nombre de tranches et la plus longue
    const parTranches = [];
    for (let i = 0; i < GRILLES; i++) {
        const seance = seances[Math.floor(hasard() * seances.length)];
        const { tranches } = await evaluerGrille(index, jeu.creneaux.map((c) => poser(seance, c)), { budgetMs: BUDGET });
        parTranches.push(tranches);
    }
    const plusLongues = parTranches.map((t) => Math.max(...t));
    return {
        promotions,
        etudiants: promotions * 120,
        seances: seances.length,
        occupations: jeu.occupations.length,
        poids: kio(Buffer.byteLength(json)),
        poidsGzip: kio(gzipSync(json).length),
        construire: ms(tempsJeu),
        ouverture: [ms(centile(ouvertures, 0.5)), ms(centile(ouvertures, 0.95))],
        pose: [ms(centile(poses, 0.5)), ms(centile(poses, 0.95)), ms(Math.max(...poses))],
        grille: [ms(centile(grilles, 0.5)), ms(centile(grilles, 0.95))],
        tranches: [Math.max(...parTranches.map((t) => t.length)), ms(centile(plusLongues, 0.95)), ms(Math.max(...plusLongues))],
        creneaux: jeu.creneaux.length,
        impossibles: Math.round((impossibles / POSES) * 100),
    };
};

const tailles = process.argv.slice(2).map(Number).filter((n) => n > 0);
const resultats = [];
for (const taille of tailles.length ? tailles : [4, 8, 40, 100]) resultats.push(await mesurer(taille));

console.log(`Node ${process.version}, ${process.platform}, ${POSES} poses et ${GRILLES} grilles par taille, temps en ms\n`);
console.log(
    "| Promotions · étudiants · séances | Jeu (Kio, gzip) | Construire | Ouvrir p50 / p95 | " +
        `Un créneau p50 / p95 / max | Grille complète p50 / p95 | Grille par tranches de ${ms(BUDGET)} ms : tranches max, ` +
        "plus longue p95 / max | Poses impossibles |"
);
console.log("|---|---|---|---|---|---|---|---|");
for (const r of resultats) {
    console.log(
        `| ${r.promotions} · ${r.etudiants} · ${r.seances} | ${r.poids} (${r.poidsGzip}) | ${r.construire} | ${r.ouverture.join(" / ")} | ` +
            `${r.pose.join(" / ")} | ${r.grille.join(" / ")} (${r.creneaux} créneaux) | ${r.tranches[0]} · ${r.tranches[1]} / ${r.tranches[2]} | ` +
            `${r.impossibles} % |`
    );
}
