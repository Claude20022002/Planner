/** Classes fictives sans support pour la recette MySQL de COU-04. */
import { randomUUID } from "node:crypto";
import {
    AnneeUniversitaire, Appartenir, ConfigurationEtablissement, Cours, CoursComposante, Enseignement,
    EnseignementEnseignant, Filiere, Groupe, ResponsableFiliere,
} from "../../../models/index.js";
import { createUser } from "./testApp.js";

export const ACTIVER = { questions_classe_actives: true };
export const ELIGIBLE = { questions_classe_eligibles: true };
export const cheminQuestions = (cours, groupe) => `/api/questions-classe/classes/${cours.id_cours}/${groupe.id_groupe}`;
export const questionTest = (titre = "Pourquoi ce résultat ?") =>
    ({ titre, texte: "Le résultat est présenté en cours.", reference_demande: randomUUID() });

const dateDecalee = (jours) => new Date(Date.now() + jours * 86400000).toISOString().slice(0, 10);
const compte = (role, nom) => createUser(role, { nom, email: `${randomUUID()}@exemple.test` });

export const fabriquerClasseQuestions = async (nom) => {
    const annee = await AnneeUniversitaire.create({
        libelle: "2040-2041", date_debut: dateDecalee(-60), date_fin: dateDecalee(90), active: true,
    });
    const filiere = await Filiere.create({ code_filiere: "COU", nom_filiere: "Filière pédagogique" });
    const autreFiliere = await Filiere.create({ code_filiere: "AUTRE", nom_filiere: "Autre filière" });
    const commun = { id_filiere: filiere.id_filiere, niveau: "1A" };
    const groupe = (nom_groupe, type_groupe, parent) => Groupe.create({
        ...commun, nom_groupe, type_groupe, id_groupe_parent: parent?.id_groupe,
        annee_scolaire: annee.libelle, id_annee: annee.id_annee,
    });
    const promotion = await groupe("Promotion", "promotion");
    const td = await groupe("TD A", "td", promotion);
    const frere = await groupe("TD B", "td", promotion);
    const tp = await groupe("TP A", "tp", td);
    const coursDe = (code_cours) => Cours.create({
        ...commun, code_cours, nom_cours: "Cours de " + nom, type_cours: "CM", volume_horaire: 20, semestre: "S1",
    });
    const cours = await coursDe("COU");
    const fauxCours = await coursDe("FAUX");
    const eleve = await compte("etudiant", "Etudiant " + nom);
    const pair = await compte("etudiant", "Pair " + nom);
    const autreEleve = await compte("etudiant", "Autre groupe " + nom);
    const prof = await compte("enseignant", "Professeur " + nom);
    const binome = await compte("enseignant", "Binôme " + nom);
    const responsable = await compte("enseignant", "Responsable " + nom);
    const horsFiliere = await compte("enseignant", "Responsable hors filière");
    const admin = await compte("admin", "Administration " + nom);
    await ResponsableFiliere.create({ id_user: responsable.id_user, id_filiere: filiere.id_filiere });
    await ResponsableFiliere.create({ id_user: horsFiliere.id_user, id_filiere: autreFiliere.id_filiere });
    await Appartenir.bulkCreate([
        { id_user_etudiant: eleve.id_user, id_groupe: tp.id_groupe },
        { id_user_etudiant: pair.id_user, id_groupe: td.id_groupe },
        { id_user_etudiant: autreEleve.id_user, id_groupe: frere.id_groupe },
    ]);
    const composante = await CoursComposante.create({ id_cours: cours.id_cours, type: "CM", volume_heures: 20 });
    const enseignement = await Enseignement.create({ id_composante: composante.id_composante, heures_prevues: 20 });
    await enseignement.setGroupes([promotion.id_groupe]);
    for (const enseignant of [prof, binome]) {
        await EnseignementEnseignant.create({ id_enseignement: enseignement.id_enseignement, id_user: enseignant.id_user, statut_service: "accepte" });
    }
    return { annee, promotion, td, frere, tp, cours, fauxCours, eleve, pair, autreEleve, prof, binome, responsable, horsFiliere, admin, enseignement };
};

export const reglerQuestions = (actif) => ConfigurationEtablissement.update(
    { questions_classe_actives: actif }, { where: { id: 1 } },
);
export const rendreEligibles = () => Groupe.update(ELIGIBLE, { where: {} });
