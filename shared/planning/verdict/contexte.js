/**
 * Contexte des règles d'une pose, construit sur le jeu complet de la semaine (EDT-09 E2) : ce que
 * `chargerContexte` (serveur) lit en base, lu ici dans le jeu indexé. Avec lui, le navigateur
 * exécute `evaluerRegles`, le même évaluateur que `validerAffectation` : mêmes codes, même ordre.
 * La parité est vérifiée par `backend/tests/studio-planification/parite-navigateur.test.js`.
 */
import { jourDe } from "./jeu.js";
import { verdictDe } from "./conflits.js";
import { pairesDeTrajet } from "./charges.js";
import { evaluerCapaciteSalle } from "./capacite.js";
import { groupesVises, plagesDuMoment, plagesVisees } from "./plages.js";
import { referentielDe } from "./referentiel.js";
import { evaluerRegles } from "./regles.js";

/** Références de la pose absentes du jeu (comme les `manquants` du serveur). */
const manquantsDe = (r, pose) =>
    [
        !r.creneaux.has(pose.id_creneau) && { type: "creneau", id: pose.id_creneau },
        !r.groupes.has(pose.id_groupe) && { type: "groupe", id: pose.id_groupe },
        pose.id_salle && !r.salles.has(pose.id_salle) && { type: "salle", id: pose.id_salle },
        !r.cours.has(pose.id_cours) && { type: "cours", id: pose.id_cours },
        pose.id_enseignement && !r.enseignements.has(pose.id_enseignement) && { type: "enseignement", id: pose.id_enseignement },
    ].filter(Boolean);

/** Plages déclarées qui visent la pose, sous la forme que lit `reglesPlages`. */
const plagesDeLaPose = (r, { date, creneau, regime, cours, lignees, enseignants, salle }) => {
    const touchees = plagesDuMoment(r.plagesDu(date), { jour: jourDe(date), creneau });
    if (!touchees.length) return [];
    const feuillesDuGroupe = new Map(groupesVises(touchees).map((g) => [g, new Set(r.lignees(g).map((l) => l.feuille))]));
    const seance = {
        regime,
        idCours: cours.id_cours,
        idFiliere: cours.id_filiere,
        feuilles: lignees.map((l) => l.feuille),
        enseignants,
        idSalle: salle?.id_salle ?? null,
    };
    return plagesVisees(touchees, seance, feuillesDuGroupe).map((k) => ({ code: k.gabarit, id_contrainte: k.id_contrainte }));
};

/**
 * @param {object} index jeu complet indexé (`indexerJeu`)
 * @param {object} pose date_seance, id_creneau, id_salle, id_groupe, id_user_enseignant, id_cours,
 *   id_enseignement facultatif, id_affectation si la séance existe (elle ne se gêne pas)
 * @returns {object} le contexte de `evaluerRegles`
 */
export const contexteDePose = (index, pose) => {
    const r = referentielDe(index);
    const manquants = manquantsDe(r, pose);
    if (manquants.length) return { manquants };

    const date = pose.date_seance;
    const horaire = index.horaire(pose.id_creneau, date);
    // Pendant le Ramadan, le créneau garde son identifiant et sa grille ; seules ses heures changent
    const creneau = { ...r.creneaux.get(pose.id_creneau), heure_debut: horaire.heure_debut, heure_fin: horaire.heure_fin };
    const enseignement = pose.id_enseignement ? r.enseignements.get(pose.id_enseignement) : null;
    const groupe = r.groupes.get(pose.id_groupe);
    const salle = pose.id_salle ? r.salles.get(pose.id_salle) : null;
    const cours = r.cours.get(pose.id_cours);
    const soi = pose.id_affectation == null ? null : Number(pose.id_affectation);
    const enseignants = index.enseignantsDe(pose);
    const idsGroupes = index.groupesDe(pose);
    const lignees = idsGroupes.flatMap((id) => r.lignees(id));
    const regime = groupe.regime ?? "initiale";
    const effectif = enseignement ? enseignement.groupes.reduce((t, id) => t + (r.groupes.get(id)?.effectif || 0), 0) : groupe.effectif || 0;

    const c = {
        manquants: [],
        date,
        aujourdhui: index.jeu.aujourdhui,
        regime,
        creneau,
        plages: plagesDeLaPose(r, { date, creneau, regime, cours, lignees, enseignants, salle }),
        salle,
        capacite: salle ? evaluerCapaciteSalle(salle, effectif, r.margeDu(date)) : null,
        effectif,
        composante: enseignement?.composante ?? null,
        groupe,
        groupesOccupes: new Set(idsGroupes.flatMap((id) => index.groupesLies(id))),
        lignees,
        autres: index
            .seancesDuJour(date)
            .filter((a) => a.id_affectation !== soi)
            .map((a) => ({
                id_affectation: a.id_affectation,
                heure_debut: a.heure_debut,
                heure_fin: a.heure_fin,
                id_salle: a.id_salle,
                salle: r.salles.has(a.id_salle) ? { id_campus: r.salles.get(a.id_salle).id_campus } : null,
                enseignants: index.enseignantsDe(a),
                groupes: index.groupesDe(a),
            })),
        occupations: index.occupationsDuJour(date),
        enseignants,
        titulaire: pose.id_user_enseignant,
        equipe: enseignement ? enseignement.equipe ?? [] : null,
        maxHeures: index.jeu.maxHeures,
        evenements: r.evenementsDu(date),
    };
    c.trajets = Object.fromEntries(pairesDeTrajet(c).map(([depart, arrivee]) => [`${depart}|${arrivee}`, r.trajet(depart, arrivee)]));
    c.personnes = enseignants.map((idUser) => {
        const { disponible, preference } = r.disponibilite(idUser, date, creneau.id_creneau);
        const plafond = r.enseignants.get(idUser)?.plafond || null;
        return { id_user: idUser, disponible, preference, plafond, minutesSemaine: plafond ? r.minutesSemaine(idUser, soi) : 0 };
    });
    return c;
};

/**
 * Verdict complet d'une pose sur le jeu indexé : toutes les règles de `validerAffectation`.
 * Se passe à `evaluerGrille` (option `evaluerPose`) pour la grille du studio.
 * @returns {{ verdict: string, violations: object[] }}
 */
export const evaluerPose = (index, pose) => {
    const violations = evaluerRegles(contexteDePose(index, pose));
    return { verdict: verdictDe(violations), violations };
};
