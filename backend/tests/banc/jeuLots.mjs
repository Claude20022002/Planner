/**
 * Jeu du banc des lots du studio (--filtre=lots) : une séance par enseignant, chacune avec sa
 * filière, ses deux groupes, sa salle, son créneau et son cours, comme createPlanningFixture.
 * Les codes uniques portent un préfixe tiré à chaque passage : le compteur de testApp.js repart
 * à 1 dans chaque processus, et la contrainte d'unicité de code_filiere refusait le deuxième
 * passage du banc (IIA1 déjà pris).
 */
import { anneeScolaire } from "../integration/helpers/calendrierEssai.js";

/** Crée le jeu d'une séance ; `prefixe` est propre au passage, `i` au jeu. */
export const creerJeuDuLot = async (modeles, { admin, enseignant, campus, date, prefixe, i }) => {
    const { Filiere, Groupe, Salle, Creneau, Cours, Affectation } = modeles;
    const code = `${prefixe}-${i}`;
    const annee = anneeScolaire(date);
    const filiere = await Filiere.create({ code_filiere: `BANC-${code}`, nom_filiere: "Banc du studio" });
    const groupeDe = (suffixe) => Groupe.create({
        nom_groupe: `BANC-${suffixe}-${code}`, niveau: "3A", effectif: 25, annee_scolaire: annee, id_filiere: filiere.id_filiere,
    });
    const groupe = await groupeDe("A");
    const autreGroupe = await groupeDe("B");
    const salle = await Salle.create({ nom_salle: `BANC-${code}`, type_salle: "Salle de cours", capacite: 40, id_campus: campus.id_campus });
    const creneau = await Creneau.create({ jour_semaine: "lundi", heure_debut: "09:00:00", heure_fin: "10:45:00", duree_minutes: 105 });
    const cours = await Cours.create({
        code_cours: `BANC-${code}`, nom_cours: "Algorithmique", niveau: "3A", volume_horaire: 30, type_cours: "CM", semestre: "S1",
        id_filiere: filiere.id_filiere,
    });
    const affectation = await Affectation.create({
        date_seance: date, statut: "planifie", id_cours: cours.id_cours, id_groupe: groupe.id_groupe,
        id_user_enseignant: enseignant.id_user, id_salle: salle.id_salle, id_creneau: creneau.id_creneau, id_user_admin: admin.id_user,
    });
    await affectation.reload();
    return { filiere, groupe, autreGroupe, salle, creneau, cours, affectation };
};
