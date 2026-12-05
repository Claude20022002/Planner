import { admet, comptagesAvantGeneration, decouper, famillesDe, heures, manquesDeSalles, minutesDe, parCle, placements, prisPar, taille } from "./comptages.js";

/**
 * Comptages plus fins (MOT-14), sur les seules ressources que comptages.js n'a pas signalées : les
 * salles aux heures où les enseignants sont libres, le plafond d'heures de la journée, et les séances
 * de deux créneaux que la grille ne peut pas loger. Toujours certains dans la semaine type, et sans
 * rien bloquer. Les trajets et les conflits croisés entre plusieurs ressources ne sont pas vus.
 * Fonctions pures.
 */

const jourDe = (atome) => Math.floor(atome / 1440);

/** Minutes que des séances peuvent prendre à une personne ou à un groupe : jour par jour, sous le plafond. */
const offreParJour = (seances, pris, plafond, duree) => {
    const ouverts = new Set(seances.flatMap((s) => s.placements.flatMap((p) => p.atomes)).filter((a) => !pris.has(a)));
    const total = (atomes, jour) => minutesDe([...atomes].filter((a) => jourDe(a) === jour), duree);
    return [...new Set([...ouverts].map(jourDe))].reduce((t, jour) => t + Math.max(0, Math.min(total(ouverts, jour), plafond - total(pris, jour))), 0);
};

const besoinDe = (seances) => seances.reduce((t, s) => t + Math.min(...s.placements.map((p) => p.minutes)), 0);

/** Plus grand nombre de placements disjoints d'une même ressource (ordonnancement d'intervalles, exact). */
const disjoints = (seances, pris) => {
    const libres = seances.flatMap((s) => s.placements).filter((p) => !p.atomes.some((a) => pris.has(a)));
    let nombre = 0;
    let fin = -1;
    for (const p of libres.sort((a, b) => a.jour - b.jour || a.debut + a.minutes - (b.debut + b.minutes))) {
        const debut = p.jour * 1440 + p.debut;
        if (debut < fin) continue;
        nombre += 1;
        fin = debut + p.minutes;
    }
    return nombre;
};

const enDouble = (seances) => seances.filter((s) => s.lecon.longueur === 2);

/** Surcharges et séances doubles d'un enseignant ou d'un groupe. */
const manquesDesPersonnes = ({ seances, cles, occupes, plafond, duree, deja, dire }) => {
    const resultat = [];
    const vus = new Set();
    for (const [id, siennes] of parCle(seances, cles)) {
        if (deja.has(id)) continue;
        const pris = occupes.get(id) ?? new Set();
        const besoin = besoinDe(siennes);
        const offre = offreParJour(siennes, pris, plafond, duree);
        const doubles = enDouble(siennes);
        const places = disjoints(doubles, pris);
        const manque = besoin > offre
            ? { type: "surcharge", seances: siennes.length, heures_besoin: heures(besoin), heures_offertes: heures(offre) }
            : doubles.length > places ? { type: "doubles", seances: doubles.length, places } : null;
        // Des sous-groupes qui suivent exactement les mêmes séances ne sont dits qu'une fois
        const signature = siennes.map((s) => s.lecon.id).join("|");
        if (!manque || vus.has(signature)) continue;
        vus.add(signature);
        resultat.push(dire(id, manque));
    }
    return resultat;
};

/** Familles de salles qui ne peuvent pas loger leurs séances doubles ; la plus petite seulement. */
const doublesDesSalles = (seances, salles, prisParSalle) => {
    const trouvees = [];
    for (const masque of famillesDe(seances).sort((a, b) => taille(a) - taille(b))) {
        if (trouvees.some((t) => (t.masque & masque) === t.masque)) continue;
        const reservees = enDouble(seances).filter((s) => s.masque && (s.masque & masque) === s.masque);
        const dedans = salles.filter((_, i) => masque & (1n << BigInt(i)));
        const places = dedans.reduce((t, salle) => t + disjoints(reservees, prisParSalle.get(salle.id) ?? new Set()), 0);
        if (reservees.length > places) {
            trouvees.push({ masque, avertissement: { type: "doubles_insuffisantes", qui: "salles", salles: dedans.length, types: [...new Set(dedans.map((s) => s.type))].sort(), seances: reservees.length, places } });
        }
    }
    return trouvees.map((t) => t.avertissement);
};

const famille = (a) => `${a.salles}|${(a.types ?? []).join("|")}`;

/** Les comptages fins, sans redire ce que `faits` (comptages.js et avertissements.js) signale déjà. */
const comptagesFins = ({ lecons, occupations, creneaux, salles, voeux, enseignants, plafonds, faits }) => {
    const grille = decouper(creneaux);
    const bloques = new Set(voeux.filter((v) => v.type === "INDISPONIBLE").map((v) => `${v.enseignantId}|${v.creneauId}`));
    const libre = (l) => (p) => !l.enseignants.some((e) => p.creneaux.some((c) => bloques.has(`${e}|${c}`)));
    // Une séance sans placement est déjà signalée (comptages.js) : elle ne compte pas ici
    const seances = lecons
        .map((lecon) => ({ lecon, placements: placements(lecon, creneaux, grille).filter(libre(lecon)), masque: lecon.distanciel ? 0n : salles.reduce((m, s, i) => (admet(s, lecon) ? m | (1n << BigInt(i)) : m), 0n) }))
        .filter((s) => s.placements.length);
    const { duree } = grille;
    const prisParSalle = prisPar(occupations, (o) => (o.salle ? [o.salle.id] : []), grille);
    const noms = new Map(enseignants.map((e) => [e.id_user, e.nom]));
    const dits = new Set(faits.filter((a) => a.type === "salles_insuffisantes").map(famille));
    const parSalles = manquesDeSalles(seances, salles, prisParSalle, duree).filter((a) => !dits.has(famille(a))).map((a) => ({ ...a, par_disponibilites: true }));
    for (const a of parSalles) dits.add(famille(a));
    const ids = (type, cle) => new Set(faits.filter((a) => a.type === type).map((a) => a[cle]));
    return [
        ...parSalles,
        ...doublesDesSalles(seances, salles, prisParSalle).filter((a) => !dits.has(famille(a))),
        ...manquesDesPersonnes({
            seances, duree, plafond: plafonds.enseignant, cles: (s) => s.lecon.enseignants, occupes: prisPar(occupations, (o) => o.enseignants ?? [], grille),
            deja: new Set([...ids("enseignant_surcharge", "id_user"), ...ids("disponibilites_insuffisantes", "id_user")]),
            dire: (id, { type, ...m }) => ({ ...(type === "doubles" ? { type: "doubles_insuffisantes", qui: "enseignant" } : { type: "enseignant_surcharge", plafond: true }), id_user: id, enseignant: noms.get(id) ?? `Enseignant ${id}`, ...m }),
        }),
        ...manquesDesPersonnes({
            seances, duree, plafond: plafonds.groupe, cles: (s) => s.lecon.feuilles, occupes: prisPar(occupations, (o) => o.feuilles ?? [], grille), deja: ids("groupe_surcharge", "id_groupe"),
            dire: (id, { type, ...m }) => ({ ...(type === "doubles" ? { type: "doubles_insuffisantes", qui: "groupe" } : { type: "groupe_surcharge", plafond: true }), id_groupe: id, ...m }),
        }),
    ];
};

/**
 * Tous les comptages : ceux de comptages.js, puis les plus fins.
 * @param {object} donnees comme comptagesAvantGeneration, plus `plafonds` { groupe, enseignant } en minutes par jour
 */
export const tousLesComptages = ({ plafonds = { groupe: Infinity, enseignant: Infinity }, ...donnees }) => {
    const base = comptagesAvantGeneration(donnees);
    const faits = [...(donnees.avertissements ?? []), ...base];
    return [...base, ...comptagesFins({ occupations: [], ...donnees, plafonds, faits })];
};
