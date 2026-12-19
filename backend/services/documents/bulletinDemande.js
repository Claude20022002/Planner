// Sélectionne la publication active du demandeur et réutilise la délivrance VSC-08.
import { QueryTypes } from "sequelize";
import { requete } from "../../models/acces.js";
import { aDroit } from "../habilitations/matrice.js";
import { conflit, identifiant, introuvable, refuse } from "../evaluations/validation.js";
import { delivrerReleveAcademique } from "./relevesAcademiques.js";

export async function delivrerBulletin(user, demande, donnees, transaction) {
    if (!aDroit(user, "notes.releve.delivrer")) throw refuse();
    const idContexte = donnees.id_contexte == null ? null : identifiant(donnees.id_contexte);
    const publications = await requete(
        `SELECT c.id_contexte, c.id_publication_active AS id_publication,
                CONCAT(c.semestre_cursus, ' · ', a.libelle, ' · ', f.nom_filiere) AS libelle
         FROM ContextesEvaluation c
         JOIN AnneesUniversitaires a ON a.id_annee = c.id_annee
         JOIN Filiere f ON f.id_filiere = c.id_filiere
         JOIN ResultatsEvaluation r
           ON r.id_contexte = c.id_contexte AND r.id_publication = c.id_publication_active
         WHERE r.id_etudiant = :idEtudiant ${idContexte === null ? "" : "AND c.id_contexte = :idContexte"}
         ORDER BY c.id_contexte`,
        {
            replacements: { idEtudiant: demande.id_user, idContexte }, type: QueryTypes.SELECT,
            transaction, logging: false,
        }
    );
    if (idContexte !== null && !publications.length) throw introuvable();
    if (!publications.length) throw conflit("Aucun résultat publié pour le bulletin.", "BULLETIN_INDISPONIBLE");
    if (publications.length > 1) {
        const erreur = conflit("Choisissez le semestre du bulletin.", "BULLETIN_CONTEXTE_REQUIS");
        erreur.semestres = publications.map(({ id_contexte, libelle }) => ({ id_contexte, libelle }));
        throw erreur;
    }
    return delivrerReleveAcademique(user, { ...publications[0], id_etudiant: demande.id_user }, { transaction });
}
