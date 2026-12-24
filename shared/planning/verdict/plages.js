/**
 * Plages déclarées par l'école qui touchent une séance (MOT-13b) : la partie pure de
 * `plagesDeLaSeance` du serveur, que le studio exécute aussi dans le navigateur (EDT-09 E2).
 * Une plage touche la séance si son jour et ses heures la chevauchent, puis si elle la vise : par
 * la salle quand elle vise des salles, sinon par `concerne` (même règle que la génération).
 */
import { minutes } from "./jeu.js";

const PLAGES = ["plage_interdite", "plage_a_eviter"];

/**
 * La contrainte concerne-t-elle cette séance ? Entre cibles d'un même type : l'une ou l'autre ;
 * entre types : toutes à la fois (« Mathématiques » et « 6e A » : les mathématiques des 6e A).
 * Une contrainte qui ne vise que des salles ne concerne aucune séance.
 * @param {object} k contrainte ({ cibles: [{ type, id }] })
 * @param {object} lecon regime, coursId, feuilles [id], enseignants [id]
 * @param {object} ctx filiereDuCours (Map cours → filière), feuillesDuGroupe (Map groupe → Set de feuilles)
 */
export const concerne = (k, lecon, ctx) => {
    const parType = new Map();
    for (const x of k.cibles) parType.set(x.type, [...(parType.get(x.type) ?? []), x.id]);
    if (parType.has("salle")) return false;
    if (parType.has("ecole")) return true;
    const VOIT = {
        rythme: (id) => lecon.regime === id,
        filiere: (id) => ctx.filiereDuCours.get(lecon.coursId) === id,
        groupe: (id) => lecon.feuilles.some((f) => ctx.feuillesDuGroupe.get(id)?.has(f)),
        matiere: (id) => lecon.coursId === id,
        enseignant: (id) => lecon.enseignants.includes(id),
    };
    return [...parType].every(([type, ids]) => ids.some((id) => VOIT[type]?.(id)));
};

/** Plages de la liste dont le jour et les heures chevauchent la séance (`jour`, `creneau` du jour). */
export const plagesDuMoment = (enVigueur, { jour, creneau }) => {
    const debut = minutes(String(creneau.heure_debut).slice(0, 5));
    const fin = minutes(String(creneau.heure_fin).slice(0, 5));
    return enVigueur.filter(
        (k) => PLAGES.includes(k.gabarit) && k.parametres.jours.includes(jour) && debut < minutes(k.parametres.fin) && minutes(k.parametres.debut) < fin,
    );
};

/** Groupes visés par des plages : ceux dont il faut connaître les feuilles avant `plagesVisees`. */
export const groupesVises = (plages) => [...new Set(plages.flatMap((k) => k.cibles.filter((x) => x.type === "groupe").map((x) => x.id)))];

/**
 * Plages du moment qui visent la séance.
 * @param {object[]} touchees plages rendues par `plagesDuMoment`
 * @param {object} s regime, idCours, idFiliere (de la matière), feuilles, enseignants, idSalle
 * @param {Map} feuillesDuGroupe groupe visé → Set de ses feuilles
 */
export const plagesVisees = (touchees, s, feuillesDuGroupe) => {
    const contexte = { filiereDuCours: new Map([[s.idCours, s.idFiliere]]), feuillesDuGroupe };
    const lecon = { regime: s.regime, coursId: s.idCours, feuilles: s.feuilles, enseignants: s.enseignants };
    return touchees.filter((k) => {
        const salles = k.cibles.filter((x) => x.type === "salle").map((x) => x.id);
        return salles.length ? salles.includes(s.idSalle) : concerne(k, lecon, contexte);
    });
};
