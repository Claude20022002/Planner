/**
 * École fictive pour le banc du studio (EDT-09) : des promotions de CM, deux TD et quatre TP, une
 * semaine de séances, des réservations et des examens. Rejouable : un générateur à graine fixe.
 * Tailles de référence : 4 promotions = 480 étudiants et 84 séances, 8 = 960 et 168 (mesures.md de MOT-02).
 * Rend des lignes au format de la base ; `construireJeu` (studio/semaine.js) en fait le jeu de données.
 */

/** Générateur pseudo-aléatoire à graine (mulberry32). */
export const generateur = (graine) => {
    let a = graine >>> 0;
    return () => {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
};

export const DATES = ["2035-01-01", "2035-01-02", "2035-01-03", "2035-01-04", "2035-01-05", "2035-01-06", "2035-01-07"];
const JOURS = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
const HORAIRES = [["08:30", "10:00"], ["10:15", "11:45"], ["12:00", "13:30"], ["14:00", "15:30"], ["15:45", "17:15"]];

/**
 * @param {number} promotions nombre de promotions (120 étudiants chacune)
 * @param {number} graine graine du générateur
 */
export const ecoleFictive = (promotions, graine = 2035) => {
    const hasard = generateur(graine + promotions);
    const choisir = (liste) => liste[Math.floor(hasard() * liste.length)];
    const creneaux = JOURS.flatMap((jour, j) =>
        HORAIRES.map(([debut, fin], r) => ({
            id_creneau: j * HORAIRES.length + r + 1,
            jour_semaine: jour,
            heure_debut: `${debut}:00`,
            heure_fin: `${fin}:00`,
            regime: "initiale",
            rang: r + 1,
            variante: "normale",
        }))
    );
    const salles = Array.from({ length: Math.ceil(promotions * 2.5) }, (_, i) => i + 1);
    const enseignants = Array.from({ length: promotions * 4 }, (_, i) => 1000 + i);
    const groupes = [];
    const enseignements = [];
    const seances = [];
    let idGroupe = 1;
    let idSeance = 1;
    let precedente = null; // promotion paire dont le CM est réuni avec celui de la suivante
    for (let p = 0; p < promotions; p++) {
        const promo = { id_groupe: idGroupe++, id_groupe_parent: null, id_filiere: Math.floor(p / 2) + 1 };
        const tds = [0, 1].map(() => ({ id_groupe: idGroupe++, id_groupe_parent: promo.id_groupe, id_filiere: promo.id_filiere }));
        const tps = tds.flatMap((td) => [0, 1].map(() => ({ id_groupe: idGroupe++, id_groupe_parent: td.id_groupe, id_filiere: promo.id_filiere })));
        groupes.push(promo, ...tds, ...tps);
        // Un enseignement de CM avec un co-enseignant ; une promotion sur deux réunie avec la précédente
        const idEnseignement = 5000 + p;
        const reunis = [promo.id_groupe, ...(precedente ? [precedente] : [])].map((id) => ({ id_groupe: id }));
        enseignements.push({ id_enseignement: idEnseignement, groupes: reunis, services: [{ id_user: choisir(enseignants) }] });
        precedente = p % 2 ? null : promo.id_groupe;
        const parGroupe = [[promo, 3, idEnseignement], ...tds.map((g) => [g, 3, null]), ...tps.map((g) => [g, 3, null])];
        for (const [groupe, nombre, id_enseignement] of parGroupe) {
            for (let n = 0; n < nombre; n++) {
                const creneau = choisir(creneaux);
                seances.push({
                    id_affectation: idSeance++,
                    date_seance: DATES[JOURS.indexOf(creneau.jour_semaine)],
                    statut: "planifie",
                    id_creneau: creneau.id_creneau,
                    id_salle: choisir(salles),
                    id_groupe: groupe.id_groupe,
                    id_user_enseignant: choisir(enseignants),
                    id_enseignement,
                    id_cours: 100 + p,
                    updatedAt: new Date("2034-12-01T10:00:00Z"),
                    creneau,
                });
            }
        }
    }
    const occupations = DATES.map((date) => ({
        date,
        liste: Array.from({ length: Math.ceil(promotions / 4) }, (_, i) => {
            const [debut, fin] = choisir(HORAIRES);
            return {
                source: i % 2 ? "examen" : "reservation",
                id: 9000 + DATES.indexOf(date) * 100 + i,
                heure_debut: debut,
                heure_fin: fin,
                salles: [{ id_salle: choisir(salles) }],
                personnes: i % 2 ? [choisir(enseignants)] : [],
                groupes: i % 2 ? [choisir(groupes).id_groupe] : [],
            };
        }),
    }));
    return { dates: DATES, seances, creneaux, groupes, enseignements, occupations, salles, hasard };
};
