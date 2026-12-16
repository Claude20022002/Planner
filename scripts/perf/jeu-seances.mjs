/**
 * Rôle : séances d'une année, appels fermés et présences du jeu fictif (EXP-08).
 * Une séance sur douze passées n'a pas de présence : c'est une absence.
 */
import { ajouterJours, inserer } from "./jeu-sql.mjs";

const JOURS = { lundi: 0, mardi: 1, mercredi: 2, jeudi: 3, vendredi: 4 };

const GRILLE = [
    ["lundi", "08:30:00", "10:00:00", 1],
    ["lundi", "10:15:00", "11:45:00", 2],
    ["mardi", "08:30:00", "10:00:00", 1],
    ["mardi", "10:15:00", "11:45:00", 2],
    ["mercredi", "08:30:00", "10:00:00", 1],
    ["mercredi", "10:15:00", "11:45:00", 2],
    ["jeudi", "08:30:00", "10:00:00", 1],
    ["jeudi", "10:15:00", "11:45:00", 2],
    ["vendredi", "08:30:00", "10:00:00", 1],
    ["vendredi", "10:15:00", "11:45:00", 2],
];

const creneauxDuGroupe = (indice) => {
    const debut = indice % 2;
    return Array.from({ length: 5 }, (_, k) => debut + k * 2);
};

export async function poserCreneaux(sequelize, quand) {
    const lignes = GRILLE.map(([jour, debut, fin, rang]) => [jour, debut, fin, "matin", 90, "initiale", "normale", rang, quand, quand]);
    await inserer(sequelize, "Creneaux", ["jour_semaine", "heure_debut", "heure_fin", "periode", "duree_minutes", "regime", "variante", "rang", "createdAt", "updatedAt"], lignes);
    const [creneaux] = await sequelize.query("SELECT id_creneau, jour_semaine, heure_debut FROM Creneaux ORDER BY id_creneau");
    return creneaux;
}

/**
 * Pose les séances, les appels des séances passées réalisées, et les présences (92 %).
 * Rend la séance du jour du premier groupe, pour l'appel enseignant.
 */
export async function poserSeances(sequelize, ctx) {
    const { quand, jour, lundi0, semaines, groupes, coursParFiliere, enseignants, salles, adminId, etudiantsParGroupe, creneaux } = ctx;
    const seances = [];
    for (let semaine = 0; semaine < semaines; semaine += 1) {
        for (let g = 0; g < groupes.length; g += 1) {
            const groupe = groupes[g];
            const cours = coursParFiliere.get(groupe.id_filiere);
            for (const slot of creneauxDuGroupe(g)) {
                const creneau = creneaux[slot];
                const date = ajouterJours(lundi0, semaine * 7 + JOURS[creneau.jour_semaine]);
                const passee = date < jour;
                const annulee = passee && (semaine + g + slot) % 20 === 0;
                const statut = annulee ? "annule" : passee ? "realise" : "planifie";
                const enseignant = enseignants[(g + slot * 17) % enseignants.length];
                const salle = salles[Math.floor(g / 2) % salles.length];
                seances.push([
                    date, statut, cours[slot % cours.length].id_cours, groupe.id_groupe, enseignant.id_user, salle.id_salle,
                    creneau.id_creneau, adminId, 0, quand, quand,
                ]);
            }
        }
    }
    console.log(`Séances à écrire : ${seances.length}`);
    await inserer(sequelize, "Affectations", [
        "date_seance", "statut", "id_cours", "id_groupe", "id_user_enseignant", "id_salle", "id_creneau", "id_user_admin", "revision_appel", "createdAt", "updatedAt",
    ], seances);

    const [posees] = await sequelize.query(
        "SELECT id_affectation, date_seance, statut, id_groupe, id_user_enseignant FROM Affectations ORDER BY id_affectation"
    );
    const appels = [];
    const presences = [];
    for (const seance of posees) {
        if (seance.statut !== "realise") continue;
        const ouvert = `${seance.date_seance} 08:30:00`;
        const ferme = `${seance.date_seance} 10:05:00`;
        appels.push([seance.id_affectation, null, null, `secret-fictif-${seance.id_affectation}`, ouvert, ferme, seance.id_user_enseignant, quand, quand]);
        const eleves = etudiantsParGroupe.get(seance.id_groupe) ?? [];
        eleves.forEach((idUser) => {
            if ((idUser + seance.id_affectation) % 12 === 0) return;
            presences.push([seance.id_affectation, idUser, "qr", ouvert, "present", quand, quand]);
        });
    }
    console.log(`Appels : ${appels.length}, présences : ${presences.length}`);
    await inserer(sequelize, "AppelsSeance", [
        "id_affectation", "hors_ligne_recu_le", "provenance", "secret", "ouvert_le", "ferme_le", "id_user_ouverture", "createdAt", "updatedAt",
    ], appels);
    await inserer(sequelize, "Presences", ["id_affectation", "id_user", "source", "marque_le", "statut", "createdAt", "updatedAt"], presences);

    const [duJour] = await sequelize.query(
        `SELECT a.id_affectation, a.id_user_enseignant, a.id_cours, a.id_groupe
         FROM Affectations a JOIN Creneaux c ON c.id_creneau = a.id_creneau
         WHERE a.date_seance = ? AND a.id_groupe = ? AND c.jour_semaine = 'mercredi' AND c.heure_debut = '08:30:00'
         LIMIT 1`,
        { replacements: [jour, groupes[0].id_groupe] }
    );
    if (!duJour.length) throw new Error("Aucune séance le jour de la mesure pour le premier groupe.");
    return { seances: posees.length, presences: presences.length, appels: appels.length, duJour: duJour[0] };
}
