/**
 * Règles de charge et de personnes d'une séance (EDT-09) : trajet entre campus, maximum d'heures
 * par jour (groupe et enseignants), disponibilité et vœux des enseignants, plafond hebdomadaire,
 * équipe pédagogique. Fonctions pures.
 */
import { duree, minutes, seChevauchent } from "./jeu.js";

/**
 * Séances du jour qui imposent un trajet : sur un autre campus, sans chevaucher la séance, et qui
 * partagent un enseignant ou un groupe avec elle.
 */
const concerneesParLeTrajet = ({ salle, creneau, autres, enseignants, groupesOccupes }) =>
    salle
        ? autres.filter(
              (o) =>
                  o.salle &&
                  o.salle.id_campus !== salle.id_campus &&
                  !seChevauchent(creneau, o) &&
                  (o.enseignants.some((id) => enseignants.includes(id)) || o.groupes.some((id) => groupesOccupes.has(id))),
          )
        : [];

/** Paires de campus [départ, arrivée] dont le trajet doit être lu avant d'évaluer (`trajets` du contexte). */
export const pairesDeTrajet = (c) => concerneesParLeTrajet(c).map((o) => [o.salle.id_campus, c.salle.id_campus]);

/** Trajet entre campus trop court avant ou après une séance qui se suit. */
export const reglesTrajet = (c) => {
    const { salle, creneau, enseignants, groupesOccupes, trajets = {} } = c;
    const violations = [];
    for (const o of concerneesParLeTrajet(c)) {
        const avant = minutes(o.heure_fin) <= minutes(creneau.heure_debut);
        const ecart = avant ? minutes(creneau.heure_debut) - minutes(o.heure_fin) : minutes(o.heure_debut) - minutes(creneau.heure_fin);
        const necessaire = trajets[`${o.salle.id_campus}|${salle.id_campus}`];
        if (!(ecart < necessaire)) continue;
        violations.push({
            code: "trajet_campus",
            bloquant: true,
            id_affectation: o.id_affectation,
            faits: {
                seance: o,
                avant,
                ecart,
                necessaire,
                campus: [salle.id_campus, o.salle.id_campus],
                cibles: [
                    ...o.enseignants.filter((id) => enseignants.includes(id)).map((id) => ({ type: "enseignant", id })),
                    ...o.groupes.filter((id) => groupesOccupes.has(id)).map((id) => ({ type: "groupe", id })),
                ],
            },
        });
    }
    return violations;
};

/**
 * Maximum d'heures par jour : la journée la plus chargée parmi les étudiants concernés (chaque
 * lignée, du groupe le plus fin à ses ancêtres), puis chaque enseignant.
 */
export const reglesHeuresParJour = ({ creneau, autres, lignees, enseignants, maxHeures }) => {
    const violations = [];
    const dureeSeance = duree(creneau);
    const total = (liste) => liste.reduce((t, o) => t + duree(o), 0);
    const maxGroupe = maxHeures.groupe * 60;
    const minutesGroupe = Math.max(0, ...lignees.map(({ lignee }) => total(autres.filter((o) => o.groupes.some((id) => lignee.includes(id))))));
    if (minutesGroupe + dureeSeance > maxGroupe) {
        violations.push({ code: "max_heures_groupe", bloquant: true, faits: { minutes: minutesGroupe + dureeSeance, limiteMinutes: maxGroupe } });
    }
    const maxEnseignant = maxHeures.enseignant * 60;
    for (const idUser of enseignants) {
        const minutesProf = total(autres.filter((o) => o.enseignants.includes(idUser)));
        if (minutesProf + dureeSeance > maxEnseignant) {
            violations.push({
                code: "max_heures_enseignant",
                bloquant: true,
                id_user: idUser,
                faits: { minutes: minutesProf + dureeSeance, limiteMinutes: maxEnseignant },
            });
        }
    }
    return violations;
};

/**
 * Enseignants, dans l'ordre de la séance : indisponible (bloquant) ou vœu « à éviter », puis
 * plafond hebdomadaire. `personnes` : [{ id_user, disponible, preference, plafond (heures ou rien),
 * minutesSemaine (déjà posées cette semaine, la séance exclue) }].
 */
export const reglesEnseignants = ({ creneau, personnes = [] }) => {
    const violations = [];
    const dureeSeance = duree(creneau);
    for (const p of personnes) {
        if (!p.disponible) violations.push({ code: "enseignant_indisponible", bloquant: true, id_user: p.id_user });
        else if (p.preference === "eviter") violations.push({ code: "voeu_eviter", bloquant: false, id_user: p.id_user });
        if (!p.plafond) continue;
        const totalSemaine = p.minutesSemaine + dureeSeance;
        if (totalSemaine > p.plafond * 60) {
            violations.push({ code: "max_heures_semaine", bloquant: false, id_user: p.id_user, faits: { minutes: totalSemaine, plafond: p.plafond } });
        }
    }
    return violations;
};

/** Enseignant hors de l'équipe pédagogique de l'enseignement (avertissement). `equipe` : null sans enseignement. */
export const reglesEquipe = ({ equipe, titulaire }) =>
    equipe && !equipe.includes(titulaire) ? [{ code: "hors_equipe", bloquant: false, id_user: titulaire }] : [];
