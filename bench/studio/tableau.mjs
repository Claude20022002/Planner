/**
 * Banc du tableau du jour (EDT-09 P1, pas 3) : le verdict d'une séance choisie sur toute la vue Salles d'un jour
 * (toutes les salles × 12 créneaux), avec l'évaluateur unique et toutes ses règles (`evaluerPose`), par tranches de
 * 50 ms au profil lent (processeur six fois plus lent : environ 8,3 ms ici), comme au navigateur. Écoles fictives de
 * 40, 80 et 160 salles (jeu-fictif.mjs, complété de ce que lit le jeu complet). Rien ne touche une base ; le rendu
 * n'est pas mesuré ici (il l'est au navigateur, au branchement par S2).
 *
 * Lancement, depuis la racine du dépôt (les modules du serveur doivent être installés) :
 *   node bench/studio/tableau.mjs            40, 80 et 160 salles
 *   node bench/studio/tableau.mjs 40         tailles choisies, en salles
 * Sortie : un tableau Markdown à recopier dans bench/studio/mesures.md avec la date et le poste.
 */
import { performance } from "node:perf_hooks";
import { construireJeu } from "../../backend/services/planning/studio/semaine.js";
import { indexerJeu } from "../../shared/planning/verdict/index.js";
import { modeleTableau } from "../../frontend/src/components/studio-planification/tableau/modeleTableau.js";
import { calculerVerdictsTableau } from "../../frontend/src/components/studio-planification/tableau/verdictsTableau.js";
import { ecoleFictive } from "./jeu-fictif.mjs";

const MARDI = "2035-01-02";
const CHOIX = 40; // séances choisies par taille
const RALENTI = 6;
const BUDGET = 50 / RALENTI;
const CRENEAUX_DU_JOUR = 12;

const hhmm = (minutes) => `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
const centile = (valeurs, p) => {
    const tri = [...valeurs].sort((a, b) => a - b);
    return tri[Math.min(tri.length - 1, Math.max(0, Math.ceil(p * tri.length) - 1))];
};
const ms = (x) => (x < 1 ? x.toFixed(3) : x.toFixed(1));

/** Le jeu de la semaine, complété comme `completerJeu` (salles, cours, enseignants, régimes, composantes) et porté à 12 créneaux le mardi. */
const jeuComplet = (ecole) => {
    const jeu = construireJeu(ecole);
    const deja = jeu.creneaux.filter((c) => c.jour_semaine === "mardi").length;
    const debut = 17 * 60 + 30;
    const enPlus = Array.from({ length: Math.max(0, CRENEAUX_DU_JOUR - deja) }, (_, i) => ({
        id_creneau: 900 + i, jour_semaine: "mardi", heure_debut: hhmm(debut + i * 60), heure_fin: hhmm(debut + i * 60 + 45), regime: "initiale",
    }));
    const profondeur = (g, parId) => (g.id_groupe_parent == null ? 0 : 1 + profondeur(parId.get(g.id_groupe_parent), parId));
    const parId = new Map(jeu.groupes.map((g) => [g.id_groupe, g]));
    const ids = (cle) => [...new Set(jeu.seances.map((s) => s[cle]))];
    return {
        ...jeu,
        creneaux: [...jeu.creneaux, ...enPlus],
        groupes: jeu.groupes.map((g) => ({ ...g, effectif: [120, 60, 30][profondeur(g, parId)] ?? 30, regime: "initiale" })),
        salles: ecole.salles.map((id) => ({
            id_salle: id, id_campus: 1 + (id % 3), disponible: true, capacite: [30, 40, 60, 120][id % 4], capacite_max: null, marge_places: null,
            type_salle: "cours", equipements: [],
        })),
        cours: ids("id_cours").map((id_cours) => ({ id_cours, id_filiere: 1 })),
        enseignants: ids("id_user_enseignant").map((id_user) => ({ id_user, statut: "permanent", plafond: null })),
        enseignements: jeu.enseignements.map((e) => ({
            ...e, equipe: e.co_enseignants, composante: { type: "CM", type_salle_requis: null, equipements_requis: [], modalite: "presentiel" },
        })),
        aujourdhui: "2035-01-01",
        maxHeures: { groupe: 8, enseignant: 8 },
        declarations: [],
        plages: {},
        evenements: [],
        marges: {},
        trajets: { paires: {}, defaut: 0 },
    };
};

const mesurer = async (salles) => {
    const ecole = ecoleFictive(Math.ceil(salles / 2.5));
    const jeu = jeuComplet(ecole);
    const index = indexerJeu(jeu);
    const modeles = Array.from({ length: 22 }, () => {
        const debut = performance.now();
        const m = modeleTableau(jeu, {}, { date: MARDI, regroupement: "salles" });
        return [performance.now() - debut, m];
    });
    const modele = modeles.at(-1)[1];
    const tempsModele = modeles.slice(2).map((x) => x[0]); // les deux premiers, à froid, écartés
    const choisies = jeu.seances.filter((s) => s.date_seance === MARDI);
    const totaux = [];
    const plusLongues = [];
    let tranchesMax = 0;
    const verdicts = {};
    for (let i = 0; i < CHOIX + 5; i++) {
        const seance = choisies[(i * 7) % choisies.length];
        const tranches = [];
        let depuis = performance.now();
        const debut = depuis;
        const ceder = async () => {
            tranches.push(performance.now() - depuis);
            depuis = performance.now();
        };
        const tous = await calculerVerdictsTableau(index, jeu, modele, seance, { ceder, budgetMs: BUDGET });
        tranches.push(performance.now() - depuis);
        if (i < 5) continue; // chauffe
        totaux.push(performance.now() - debut);
        plusLongues.push(Math.max(...tranches));
        tranchesMax = Math.max(tranchesMax, tranches.length);
        for (const v of tous.values()) verdicts[v.verdict] = (verdicts[v.verdict] ?? 0) + 1;
    }
    const n = ["possible", "possible_mais", "impossible"].reduce((a, v) => a + (verdicts[v] ?? 0), 0);
    return {
        salles: modele.lignes.length,
        creneaux: modele.colonnes.length,
        cases: modele.cases.size,
        modele: [ms(centile(tempsModele, 0.5)), ms(centile(tempsModele, 0.95))],
        vue: [ms(centile(totaux, 0.5)), ms(centile(totaux, 0.95))],
        estime: ms(centile(totaux, 0.95) * RALENTI),
        tranches: [tranchesMax, ms(centile(plusLongues, 0.95)), ms(Math.max(...plusLongues))],
        repartition: ["possible", "possible_mais", "impossible"].map((v) => `${Math.round(((verdicts[v] ?? 0) / n) * 100)} %`).join(" / "),
    };
};

const tailles = process.argv.slice(2).map(Number).filter((n) => n > 0);
const resultats = [];
for (const taille of tailles.length ? tailles : [40, 80, 160]) resultats.push(await mesurer(taille));

console.log(`Node ${process.version}, ${process.platform}, ${CHOIX} séances choisies par taille (après 5 de chauffe), temps en ms\n`);
console.log(
    "| Salles × créneaux (cases) | Modèle p50 / p95 | Toute la vue p50 / p95 | Estimé au profil lent (× 6), p95 | " +
        `Tranches de ${ms(BUDGET)} ms : nombre max · plus longue p95 / max | Libre / Possible, mais / Impossible |`
);
console.log("|---|---|---|---|---|---|");
for (const r of resultats) {
    console.log(
        `| ${r.salles} × ${r.creneaux} (${r.cases}) | ${r.modele.join(" / ")} | ${r.vue.join(" / ")} | ${r.estime} | ` +
            `${r.tranches[0]} · ${r.tranches[1]} / ${r.tranches[2]} | ${r.repartition} |`
    );
}
