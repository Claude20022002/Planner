/** Fabriques des tests de QJE-14c : une classe d'étudiants connectés, un questionnaire, une passation. */
import { Appartenir, ConfigurationEtablissement } from "../../../models/index.js";
import { ajouterJours } from "../../../../shared/quiz/studio/datesQuestionnaire.js";
import { aujourdhui } from "../../../services/planning/affectationRules.js";
import { createPlanningFixture, createUser, loginAs } from "./testApp.js";

export const reglerInterrupteur = (allume) => ConfigurationEtablissement.update({ questionnaires_actifs: allume }, { where: { id: 1 } });

export const dansJours = (n) => ajouterJours(aujourdhui(), n);

export const creerClasse = async (nombre) => {
    const [admin, prof] = [await createUser("admin"), await createUser("enseignant")];
    const fixture = await createPlanningFixture({ admin, enseignant: prof });
    const etudiants = [];
    for (let i = 0; i < nombre; i += 1) {
        const etudiant = await createUser("etudiant");
        await Appartenir.create({ id_user_etudiant: etudiant.id_user, id_groupe: fixture.groupe.id_groupe });
        etudiants.push(await loginAs(etudiant));
    }
    return { admin, prof, fixture, p: await loginAs(prof), etudiants };
};

const exiger = (reponse, statut) => {
    if (reponse.status !== statut) throw new Error(`${statut} attendu, ${reponse.status} reçu : ${JSON.stringify(reponse.body)}`);
    return reponse.body;
};

export const CHOIX = { type: "choix_unique", enonce: "La salle convient-elle ?", obligatoire: true, donnees: { options: [{ id: "o1", texte: "Oui" }, { id: "o2", texte: "Non" }] } };
export const ECHELLE = { type: "echelle_lineaire", enonce: "Le rythme ?", donnees: { minimum: 1, maximum: 5 } };

/** Questionnaire sans section ; rend son identifiant et ses questions dans l'ordre. */
export const creerQuestionnaire = async (p, { anonyme = false, questions = [CHOIX, ECHELLE], titre = "Avis sur un atelier" } = {}) => {
    const { id_questionnaire: id } = exiger(await p.send("post", "/api/studio-quiz/questionnaires", { titre, nature: "questionnaire", anonyme }), 201);
    const creees = [];
    for (const q of questions) creees.push(exiger(await p.send("post", `/api/studio-quiz/questionnaires/${id}/questions`, q), 201));
    return { id, questions: creees };
};

export const demanderOuverture = (p, id, corps) => p.send("post", `/api/studio-quiz/questionnaires/${id}/sessions`, corps);

export const ouvrirAvis = async ({ p, fixture }, id, corps = {}) =>
    exiger(await demanderOuverture(p, id, { id_groupe: fixture.groupe.id_groupe, close_le: dansJours(14), prevenir: false, ...corps }), 201);

export const envoyer = (client, session, reponses, methode = "post") => client.send(methode, `/api/questionnaires/${session.id_session}/reponses`, { reponses });
