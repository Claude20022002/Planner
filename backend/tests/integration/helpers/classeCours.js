// Classe de cours pour les tests de l'espace de cours (BIB-07a) : promotion, TD1 et TP1 confiés à un
// enseignant, TD2 à un autre ; un étudiant dans chaque groupe.
import { createPlanningFixture, createUser } from "./testApp.js";
import { Appartenir, CoursComposante, Enseignement, EnseignementEnseignant, Groupe } from "../../../models/index.js";

/**
 * Crée la classe étudiée (cours de la fixture, groupe TD1) et rend les comptes, les groupes et
 * `base`, le préfixe des routes de la classe. À appeler après resetDatabase().
 */
export const creerClasseCours = async () => {
    const admin = await createUser("admin");
    const [prof, profTd2] = [await createUser("enseignant"), await createUser("enseignant")];
    const fixture = await createPlanningFixture({ admin });
    const commun = { niveau: "3A", effectif: 12, annee_scolaire: fixture.groupe.annee_scolaire, id_filiere: fixture.filiere.id_filiere };
    const td1 = await Groupe.create({ ...commun, nom_groupe: "TD1", id_groupe_parent: fixture.groupe.id_groupe, type_groupe: "td" });
    const td2 = await Groupe.create({ ...commun, nom_groupe: "TD2", id_groupe_parent: fixture.groupe.id_groupe, type_groupe: "td" });
    const tp1 = await Groupe.create({ ...commun, nom_groupe: "TP1", id_groupe_parent: td1.id_groupe, type_groupe: "tp" });
    const [etuTd1, etuTp1, etuTd2] = [await createUser("etudiant"), await createUser("etudiant"), await createUser("etudiant")];
    for (const [etu, groupe] of [[etuTd1, td1], [etuTp1, tp1], [etuTd2, td2]]) await Appartenir.create({ id_user_etudiant: etu.id_user, id_groupe: groupe.id_groupe });

    const composante = await CoursComposante.create({ id_cours: fixture.cours.id_cours, type: "TD", volume_heures: 21, niveau_groupe: "td" });
    for (const [groupe, enseignant] of [[td1, prof], [td2, profTd2]]) {
        const enseignement = await Enseignement.create({ id_composante: composante.id_composante, heures_prevues: 20 });
        await enseignement.setGroupes([groupe.id_groupe]);
        await EnseignementEnseignant.create({ id_enseignement: enseignement.id_enseignement, id_user: enseignant.id_user, role: "principal", statut_service: "accepte" });
    }
    return { admin, prof, profTd2, etuTd1, etuTp1, etuTd2, fixture, td1, td2, tp1, base: `/api/classes/${fixture.cours.id_cours}/${td1.id_groupe}` };
};
