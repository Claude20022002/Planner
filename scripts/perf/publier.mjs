/**
 * Rôle : publie l'emploi du temps fictif (EnvoisEdt), un envoi par groupe et par mois.
 * Sans cela, l'étudiant ne voit aucune séance : il lit la version publiée, pas le brouillon.
 */
import "./environnement.mjs";
import { inserer } from "./jeu-sql.mjs";

const { default: sequelize } = await import("../../backend/config/db.js");

const [deja] = await sequelize.query("SELECT COUNT(*) AS n FROM EnvoisEdt");
if (Number(deja[0].n) > 0) {
    console.log(`Déjà ${deja[0].n} envois, rien à publier.`);
    await sequelize.close();
    process.exit(0);
}

const [seances] = await sequelize.query(
    `SELECT a.id_affectation AS id, a.date_seance AS date, a.statut, a.id_groupe, a.id_creneau, a.id_salle, a.id_user_enseignant,
            c.heure_debut, c.heure_fin, co.nom_cours, co.type_cours, s.nom_salle, u.prenom, u.nom
     FROM Affectations a
     JOIN Creneaux c ON c.id_creneau = a.id_creneau
     JOIN Cours co ON co.id_cours = a.id_cours
     LEFT JOIN Salles s ON s.id_salle = a.id_salle
     JOIN Users u ON u.id_user = a.id_user_enseignant`
);
const parEnvoi = new Map();
for (const seance of seances) {
    const date = seance.date instanceof Date ? seance.date.toISOString().slice(0, 10) : String(seance.date).slice(0, 10);
    const cle = `${seance.id_groupe}|${date.slice(0, 7)}`;
    const lignes = parEnvoi.get(cle) ?? [];
    lignes.push({
        id: seance.id, date, debut: String(seance.heure_debut).slice(0, 5), fin: String(seance.heure_fin).slice(0, 5),
        cours: seance.nom_cours, type: seance.type_cours, salle: seance.nom_salle, enseignant: `${seance.prenom} ${seance.nom}`,
        id_creneau: seance.id_creneau, id_salle: seance.id_salle, id_user_enseignant: seance.id_user_enseignant, statut: seance.statut,
    });
    parEnvoi.set(cle, lignes);
}
const quand = "2026-09-01 08:00:00";
const envois = [...parEnvoi.entries()].map(([cle, lignes]) => {
    const [idGroupe, mois] = cle.split("|");
    lignes.sort((a, b) => `${a.date}${a.debut}${a.id}`.localeCompare(`${b.date}${b.debut}${b.id}`));
    return [Number(idGroupe), mois, JSON.stringify(lignes), quand, 0, 1, quand, quand];
});
await inserer(sequelize, "EnvoisEdt", [
    "id_groupe", "mois", "seances", "envoye_le", "nb_destinataires", "id_user_publication", "createdAt", "updatedAt",
], envois);
console.log(`${envois.length} mois publiés, ${seances.length} séances.`);
await sequelize.close();
