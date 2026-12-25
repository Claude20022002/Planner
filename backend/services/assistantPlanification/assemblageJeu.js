/**
 * Assemblage du jeu complet de la semaine à partir des valeurs des sources (IAG-02 étape 3, avenant
 * § 4, point 6) : `construireJeu` et `completerJeu` du studio, réutilisés tels quels, et la mise en
 * forme des règles et des personnes, faite comme `semaineRegles.js` et `semainePersonnes.js`.
 * Ne lit rien : refait à chaque usage, il recalcule aussi `aujourdhui` (qui change à minuit sans écriture).
 * Le test de cohérence le compare à `jeuCompletDeLaSemaine`.
 */
import { contraintesEnVigueur } from "../moteur/contraintes/enVigueur.js";
import { aujourdhui } from "../planning/affectationRules.js";
import { completerJeu } from "../planning/studio/jeuComplet.js";
import { construireJeu, datesDeLaSemaine } from "../planning/studio/semaine.js";
import { lireToutesLesSources } from "./sourcesJeu.js";
import { PLAGES } from "./sourcesReferentiel.js";

const hhmm = (heure) => (heure == null ? null : String(heure).slice(0, 5));

/** Les règles de la semaine, de la forme que rend `lireReglesDeLaSemaine`. */
const reglesDe = (dates, l) => ({
    aujourdhui: aujourdhui(),
    salles: l.salles.map((s) => ({
        id_salle: s.id_salle,
        id_campus: s.id_campus,
        disponible: s.disponible,
        capacite: s.capacite,
        capacite_max: s.capacite_max ?? null,
        marge_places: s.marge_places ?? null,
        type_salle: s.type_salle,
        equipements: s.equipements ?? [],
    })),
    trajets: {
        paires: Object.fromEntries(l.trajets.map((t) => [[t.id_campus_a, t.id_campus_b].sort((a, b) => a - b).join("|"), t.minutes])),
        defaut: l.parametres.defaut,
    },
    maxHeures: { groupe: l.parametres.groupe, enseignant: l.parametres.enseignant },
    evenements: l.evenements.map((e) => ({
        id_evenement: e.id_evenement,
        date_debut: e.date_debut,
        date_fin: e.date_fin,
        heure_debut: hhmm(e.heure_debut),
        heure_fin: hhmm(e.heure_fin),
        portee: e.portee,
        id_cible: e.id_cible ?? null,
        niveau: e.niveau ?? null,
    })),
    // Les lignes de plage sont déjà réduites à la lecture (`sourcesReferentiel.js`)
    plages: Object.fromEntries(
        dates.map((date) => [
            date,
            contraintesEnVigueur(l.plages, date)
                .filter((k) => PLAGES.includes(k.gabarit))
                .map((k) => ({ id_contrainte: k.id_contrainte, gabarit: k.gabarit, cibles: k.cibles, parametres: k.parametres })),
        ]),
    ),
    marges: Object.fromEntries(dates.map((date, i) => [date, l.marges[i]])),
});

/** Les personnes de la semaine, de la forme que rend `lirePersonnesDeLaSemaine`. */
const personnesDe = (l) => ({
    enseignants: l.enseignants.map((e) => ({ id_user: e.id_user, statut: e.statut, plafond: e.max_heures_semaine ?? null })),
    declarations: l.declarations.map((d) => ({
        id_user: d.id_user_enseignant,
        id_creneau: d.id_creneau,
        date_debut: d.date_debut,
        date_fin: d.date_fin,
        disponible: d.disponible,
        preference: d.preference,
    })),
});

/**
 * @param {string[]} dates les sept dates de la semaine
 * @param {object} l la valeur de chaque source, par nom (`lireToutesLesSources`, ou l'entrée du cache)
 */
export const assemblerJeu = (dates, l) => {
    const jeu = construireJeu({
        dates,
        seances: l.seances,
        creneaux: l.creneaux,
        groupes: l.groupes.d1,
        enseignements: l.enseignements.d1,
        occupations: l.occupations,
        horaireDe: l.ramadan,
    });
    return completerJeu(jeu, {
        groupes: l.groupes.complement,
        enseignements: l.enseignements.complement,
        cours: l.cours,
        regles: reglesDe(dates, l),
        personnes: personnesDe(l),
    });
};

/** Le jeu complet d'une semaine lu source par source, sans cache (test de cohérence, mesure). */
export const jeuParLesSources = async (date) => {
    const dates = datesDeLaSemaine(date);
    const { lus, lignesLues } = await lireToutesLesSources(dates);
    return { jeu: assemblerJeu(dates, lus), lus, lignesLues };
};
