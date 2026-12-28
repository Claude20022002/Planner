import { ajouterJours } from "./dates.js";

/**
 * Vacataire disponible sur une partie de la période (étude des vœux, lot V1 bis). La semaine type se
 * répète : un créneau où il n'a pas assez de dates pour donner toutes les heures ferait sauter des séances
 * au déploiement. Ces créneaux sont fermés quand les autres suffisent ; sinon ils restent ouverts et le
 * manque est annoncé. Fonctions pures : aucune lecture de la base. Les jours fériés ne sont pas retirés.
 */

const heuresDuCreneau = (c) => (c.fin - c.debut) / 60;

/** Les dates d'un créneau, semaine par semaine comme au déploiement, et si l'enseignant y est libre. */
const datesDuCreneau = (creneau, declarations, { periode, debut }) => {
    const lundi = ajouterJours(periode.date_debut, -((new Date(`${periode.date_debut}T12:00:00Z`).getUTCDay() + 6) % 7));
    const siennes = declarations.filter((d) => d.id_creneau === creneau.id);
    const nombre = periode.nb_semaines || Math.ceil((new Date(periode.date_fin) - new Date(periode.date_debut)) / (7 * 864e5));
    const dates = [];
    for (let semaine = 1; semaine <= nombre; semaine += 1) {
        const date = ajouterJours(lundi, (semaine - 1) * 7 + creneau.jour - 1);
        if (date < debut || date > periode.date_fin) continue;
        const ceJour = siennes.filter((d) => d.date_debut <= date && d.date_fin >= date);
        dates.push({ semaine, libre: ceJour.some((d) => d.disponible) && ceJour.every((d) => d.disponible) });
    }
    return dates;
};

/** Assez de dates libres sur ces créneaux (un, ou deux qui se suivent) pour donner toutes les heures de la séance. */
const suffit = (seance, creneaux, dates) => {
    const heures = creneaux.reduce((t, c) => t + heuresDuCreneau(c), 0);
    const semaines = dates.get(creneaux[0].id).filter(({ semaine }) => semaine >= (seance.semaineDebut || 1) && semaine <= (seance.semaineFin || Infinity));
    const libres = semaines.filter(({ semaine }) => creneaux.every((c) => dates.get(c.id).some((d) => d.semaine === semaine && d.libre)));
    // Un cours trop long pour la période ne demande pas plus que toutes les dates possibles
    return libres.length >= Math.min(Math.ceil(seance.heures / (seance.parSemaine * heures) - 1e-6), semaines.length);
};

/** Une grille (un régime) : créneaux à fermer, et ce qui manque si les créneaux suffisants ne suffisent pas. */
const analyserGrille = ({ seances, creneaux, dates, occupes }) => {
    const parId = new Map(creneaux.map((c) => [c.id, c]));
    const ouvert = (c) => Boolean(c) && dates.get(c.id).some((d) => d.libre);
    const simples = seances.filter((s) => s.longueur === 1);
    const doubles = seances.filter((s) => s.longueur === 2);
    const suivant = (c) => parId.get(c.suivantId);
    const paireOuverte = (c) => ouvert(c) && ouvert(suivant(c));
    const paireBonne = (c) => paireOuverte(c) && doubles.every((s) => suffit(s, [c, suivant(c)], dates));
    const bon = (c) => {
        const paires = doubles.length ? [c, creneaux.find((x) => x.suivantId === c.id)].filter((x) => x && paireOuverte(x)) : [];
        return simples.every((s) => suffit(s, [c], dates)) && (!paires.length || paires.some(paireBonne));
    };
    const ouverts = creneaux.filter(ouvert);
    const bons = new Set(ouverts.filter(bon).map((c) => c.id));
    const libres = new Set([...bons].filter((id) => !occupes.has(id)));

    // Combien de séances tiennent sur les seuls bons créneaux : les doubles d'abord, sans se chevaucher
    const pris = new Set();
    let paires = 0;
    for (const c of [...creneaux].sort((a, b) => a.jour - b.jour || a.debut - b.debut)) {
        if (!paireBonne(c) || [c.id, c.suivantId].some((id) => pris.has(id) || !libres.has(id))) continue;
        pris.add(c.id).add(c.suivantId);
        paires += 1;
    }
    const enDouble = Math.min(paires, doubles.length);
    const places = enDouble + Math.min(simples.length, libres.size - 2 * enDouble);
    const insuffisants = ouverts.filter((c) => !bons.has(c.id));
    const assez = places >= seances.length;
    return { aFermer: assez ? insuffisants.map((c) => c.id) : [], manque: !assez && insuffisants.length > 0, places };
};

/**
 * @param {object} donnees
 * @param {{ regime, longueur, heures, parSemaine, semaineDebut, semaineFin }[]} donnees.seances ses séances de la semaine type
 * @param {object[]} donnees.creneaux grille envoyée au solveur
 * @param {object[]} donnees.declarations ses déclarations qui touchent la période
 * @param {Set<number>} [donnees.occupes] créneaux où une séance est déjà en place : jamais fermés
 * @param {object} donnees.periode date_debut, date_fin, nb_semaines
 * @param {string} donnees.debut première date où une séance peut être créée
 * @returns {{ aFermer: number[], manque: { seances: number, creneaux_libres: number } | null }}
 */
export const analyserVacataire = ({ seances, creneaux, declarations, occupes = new Set(), periode, debut }) => {
    const dates = new Map(creneaux.map((c) => [c.id, datesDuCreneau(c, declarations, { periode, debut })]));
    // Déclaré, mais sans aucune date utile : fermé dans tous les cas
    const aFermer = creneaux
        .filter((c) => declarations.some((d) => d.disponible && d.id_creneau === c.id) && dates.get(c.id).length && !dates.get(c.id).some((d) => d.libre))
        .map((c) => c.id);
    let places = 0;
    let manque = false;
    for (const regime of new Set(seances.map((s) => s.regime))) {
        const grille = analyserGrille({ seances: seances.filter((s) => s.regime === regime), creneaux: creneaux.filter((c) => c.regime === regime), dates, occupes });
        aFermer.push(...grille.aFermer);
        places += grille.places;
        manque ||= grille.manque;
    }
    return { aFermer: aFermer.filter((id) => !occupes.has(id)), manque: manque ? { seances: seances.length, creneaux_libres: places } : null };
};

/**
 * Applique la règle à tous les vacataires d'un problème : leurs créneaux trop courts deviennent
 * « indisponible » dans les vœux envoyés au solveur.
 * @returns {{ voeux: object[], partiels: Map<number, { seances, creneaux_libres }>, fermes: Map<number, number> }} `fermes` : nombre de créneaux fermés par enseignant
 */
export const fermerCreneauxTropCourts = ({ voeux, enseignants, lecons, index, occupations, creneaux, declarations, periode, debut }) => {
    const partiels = new Map();
    const parEnseignant = new Map();
    let retenus = voeux;
    for (const { id_user: id } of enseignants.filter((e) => e.statut === "vacataire")) {
        const seances = lecons.filter((l) => l.enseignants.includes(id)).map((l) => {
            const { heures_prevues, seances_par_semaine, semaine_debut, semaine_fin } = index[l.id];
            return { regime: l.regime, longueur: l.longueur, heures: Number(heures_prevues), parSemaine: seances_par_semaine, semaineDebut: semaine_debut, semaineFin: semaine_fin };
        });
        if (!seances.length) continue;
        const occupes = new Set(occupations.filter((o) => o.enseignants.includes(id)).map((o) => o.creneau.id));
        const { aFermer, manque } = analyserVacataire({ seances, creneaux, declarations: declarations.filter((d) => d.id_user_enseignant === id), occupes, periode, debut });
        if (manque) partiels.set(id, manque);
        if (!aFermer.length) continue;
        const fermes = new Set(aFermer);
        parEnseignant.set(id, fermes.size);
        retenus = [...retenus.filter((v) => v.enseignantId !== id || !fermes.has(v.creneauId)), ...[...fermes].map((creneauId) => ({ enseignantId: id, creneauId, type: "INDISPONIBLE" }))];
    }
    return { voeux: retenus, partiels, fermes: parEnseignant };
};

/**
 * Vacataires dont une séance n'a pas trouvé sa place alors que des créneaux leur ont été fermés : le groupe
 * ou la salle prenait peut-être les autres. À dire dans le rapport ; rien si tout est placé.
 * @param {object} donnees fermes (ci-dessus), probleme, index, leconsEnConflit (identifiants), enseignements (déploiement)
 * @returns {{ id_user, enseignant, creneaux, modules: string[] }[]}
 */
export const creneauxEcartes = ({ fermes = new Map(), probleme, index, leconsEnConflit = [], enseignements = [] }) => {
    const enConflit = new Set(leconsEnConflit);
    const sansPlace = new Set(enseignements.filter((e) => !e.complet && e.lecons_non_placees).map((e) => e.id_enseignement));
    const touchees = probleme.lecons.filter((l) => index[l.id] && (enConflit.has(l.id) || sansPlace.has(index[l.id].id_enseignement)));
    const noms = new Map(probleme.enseignants.map((e) => [Number(e.id), e.nom]));
    return [...fermes].flatMap(([id, creneaux]) => {
        const modules = [...new Set(touchees.filter((l) => l.enseignants.includes(id)).map((l) => index[l.id].module))];
        return modules.length ? [{ id_user: id, enseignant: noms.get(id) ?? `Enseignant ${id}`, creneaux, modules }] : [];
    });
};
