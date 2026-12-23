// Questions de classe : appels privés liés au couple cours–groupe.
import { request } from '../../services/api';

const racineQuestions = '/questions-classe';
const cheminClasseQuestions = (cours, groupe) =>
    `${racineQuestions}/classes/${encodeURIComponent(cours)}/${encodeURIComponent(groupe)}`;
const cheminFilQuestions = (classe, fil) => `${classe}/fils/${encodeURIComponent(fil)}`;

const lireQuestions = (chemin, parametres, signal) => {
    const recherche = new URLSearchParams(Object.entries(parametres).filter(([, valeur]) => valeur != null));
    return request(recherche.size ? `${chemin}?${recherche}` : chemin, { signal });
};

const ecrireQuestions = (chemin, method, donnees, signal) =>
    request(chemin, { method, body: JSON.stringify(donnees), signal });

const cheminSignalement = (cible) => {
    const classe = cheminClasseQuestions(cible.id_cours, cible.id_groupe);
    return `${cheminFilQuestions(classe, cible.id_question)}/signalements/${encodeURIComponent(cible.id_signalement)}`;
};

export const questionsClasseAPI = {
    classe(cours, groupe) {
        const classe = cheminClasseQuestions(cours, groupe);
        const fil = (id) => cheminFilQuestions(classe, id);
        return {
            capacites: (signal) => request(classe, { signal }),
            fils: (parametres, signal) => lireQuestions(`${classe}/fils`, parametres, signal),
            fil: (id, signal) => request(fil(id), { signal }),
            recu: (id, reference, signal) => request(`${id == null ? classe : fil(id)}/demande`, {
                headers: { 'X-Reference-Demande': reference }, signal,
            }),
            publier: (donnees, signal) => ecrireQuestions(`${classe}/fils`, 'POST', donnees, signal),
            repondre: (id, donnees, signal) => ecrireQuestions(`${fil(id)}/reponse`, 'POST', donnees, signal),
            signaler: (id, donnees, signal) => ecrireQuestions(`${fil(id)}/signalements`, 'POST', donnees, signal),
            retirer: (id, cible, signal) => ecrireQuestions(cible === 'reponse' ? `${fil(id)}/reponse` : fil(id), 'DELETE', undefined, signal),
        };
    },
    moderation: (parametres, signal) => lireQuestions(`${racineQuestions}/moderation`, parametres, signal),
    signalement: (cible, signal) => request(cheminSignalement(cible), { signal }),
    moderer: (cible, donnees, signal) => ecrireQuestions(cheminSignalement(cible), 'PATCH', donnees, signal),
};
