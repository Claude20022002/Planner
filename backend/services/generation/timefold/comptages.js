/**
 * Comptages avant la génération (MOT-14) : ce qu'aucun calcul ne peut placer dans la semaine type,
 * vu sans calculer. Chaque demande (séances, au plus court) est comparée à ce qu'offrent une famille
 * de salles, un enseignant ou un groupe (au plus large) : un manque signalé est certain dans la
 * semaine type. Rien n'est bloqué ici.
 * Le temps est compté par intervalles élémentaires : un jour est découpé aux bornes de tous ses
 * créneaux, deux grilles qui se chevauchent ne comptent donc pas deux fois. Les occupations déjà en
 * place retirent leur intervalle une seule fois, même doublées (semaines alternées).
 * Fonctions pures : elles ne lisent que le problème construit par probleme.js.
 */

/** Intervalles élémentaires de la grille : pour chaque créneau, ceux qu'il couvre, seul ou avec son suivant. */
export const decouper = (creneaux) => {
    const bornes = new Map();
    for (const c of creneaux) {
        if (!bornes.has(c.jour)) bornes.set(c.jour, new Set());
        for (const b of [c.debut, c.fin, c.finAvecSuivant]) if (b !== null && b !== undefined) bornes.get(c.jour).add(b);
    }
    const tri = new Map([...bornes].map(([jour, b]) => [jour, [...b].sort((x, y) => x - y)]));
    const duree = new Map();
    const couvre = (c, fin) => {
        const heures = tri.get(c.jour);
        return heures.filter((h) => h >= c.debut && h < fin).map((h) => {
            const id = c.jour * 1440 + h;
            duree.set(id, heures[heures.indexOf(h) + 1] - h);
            return id;
        });
    };
    const seul = new Map(creneaux.map((c) => [c.id, couvre(c, c.fin)]));
    const avecSuivant = new Map(creneaux.map((c) => [c.id, c.finAvecSuivant ? couvre(c, c.finAvecSuivant) : couvre(c, c.fin)]));
    return { duree, seul, avecSuivant };
};

/** Placements possibles d'une séance : intervalles, minutes et créneaux occupés, sans regarder les disponibilités. */
export const placements = (lecon, creneaux, grille) =>
    creneaux
        .filter((c) => (!lecon.regime || c.regime === lecon.regime) && (lecon.longueur === 1 || c.suivantId))
        .map((c) => {
            const deux = lecon.longueur === 2 && c.finAvecSuivant;
            return { jour: c.jour, debut: c.debut, atomes: deux ? grille.avecSuivant.get(c.id) : grille.seul.get(c.id), minutes: (deux ? c.finAvecSuivant : c.fin) - c.debut, creneaux: lecon.longueur === 2 ? [c.id, c.suivantId] : [c.id] };
        });

/** L'effectif est comparé à la limite (marge et plafond). Sans limite, la capacité nominale reste la borne. */
export const admet = (salle, lecon) =>
    (!lecon.typeSalleRequis || salle.type === lecon.typeSalleRequis) && (salle.limite ?? salle.capacite) >= lecon.effectif && (lecon.equipementsRequis ?? []).every((e) => (salle.equipements ?? []).includes(e));

export const minutesDe = (atomes, duree) => [...atomes].reduce((t, a) => t + duree.get(a), 0);
export const heures = (minutes) => Math.round(minutes / 6) / 10;

/** Demande et offre de séances qui ne peuvent pas se chevaucher ; `pris` : intervalles déjà occupés. */
const compter = (seances, duree, pris, garder = () => true) => {
    const atomes = new Set();
    let besoin = 0;
    for (const s of seances) {
        const possibles = s.placements.filter(garder);
        if (!possibles.length) continue;
        besoin += Math.min(...possibles.map((p) => p.minutes));
        for (const p of possibles) for (const a of p.atomes) if (!pris.has(a)) atomes.add(a);
    }
    return { besoin, atomes, offre: minutesDe(atomes, duree) };
};

/** Familles de salles demandées (masques), et leurs unions deux à deux quand elles se croisent sans s'inclure. */
export const famillesDe = (seances) => {
    const demandees = [...new Set(seances.map((s) => s.masque))].filter(Boolean);
    const toutes = new Set(demandees);
    for (const a of demandees) for (const b of demandees) if (a & b && (a | b) !== a && (a | b) !== b) toutes.add(a | b);
    return [...toutes];
};

export const taille = (masque) => masque.toString(2).replaceAll("0", "").length;

/** Salles : les plus petites familles dont les séances réservées dépassent les minutes ouvertes. */
export const manquesDeSalles = (seances, salles, prisParSalle, duree) => {
    const trouvees = [];
    for (const masque of famillesDe(seances).sort((a, b) => taille(a) - taille(b))) {
        if (trouvees.some((t) => (t.masque & masque) === t.masque)) continue;
        const reservees = seances.filter((s) => s.masque && (s.masque & masque) === s.masque);
        const { besoin, atomes } = compter(reservees, duree, new Set());
        const dedans = salles.filter((_, i) => masque & (1n << BigInt(i)));
        const offre = dedans.reduce((t, salle) => t + minutesDe([...atomes].filter((a) => !prisParSalle.get(salle.id)?.has(a)), duree), 0);
        if (besoin <= offre) continue;
        const types = [...new Set(dedans.map((s) => s.type))].sort();
        trouvees.push({ masque, avertissement: { type: "salles_insuffisantes", salles: dedans.length, types, seances: reservees.length, heures_besoin: heures(besoin), heures_offertes: heures(offre) } });
    }
    return trouvees.map((t) => t.avertissement);
};

export const parCle = (lecons, cles) => {
    const groupes = new Map();
    for (const l of lecons) for (const k of cles(l)) groupes.set(k, [...(groupes.get(k) ?? []), l]);
    return groupes;
};

/** Intervalles déjà pris par les occupations en place, pour chaque enseignant, groupe ou salle. */
export const prisPar = (occupations, cles, grille) => {
    const pris = new Map();
    for (const o of occupations) {
        const atomes = (o.longueur === 2 ? grille.avecSuivant : grille.seul).get(o.creneau?.id) ?? [];
        for (const k of cles(o)) {
            if (!pris.has(k)) pris.set(k, new Set());
            for (const a of atomes) pris.get(k).add(a);
        }
    }
    return pris;
};

const manquesDesEnseignants = ({ seances, enseignants, occupes, bloques, duree, dejaSignales }) => {
    const noms = new Map(enseignants.map((e) => [e.id_user, e.nom]));
    const resultat = [];
    for (const [id, siennes] of parCle(seances, (s) => s.lecon.enseignants)) {
        if (dejaSignales.has(id)) continue;
        const pris = occupes.get(id) ?? new Set();
        const libre = (p) => !p.creneaux.some((c) => bloques.has(`${id}|${c}`));
        for (const garder of [undefined, libre]) {
            const { besoin, offre } = compter(siennes, duree, pris, garder);
            if (besoin <= offre) continue;
            resultat.push({ type: "enseignant_surcharge", id_user: id, enseignant: noms.get(id) ?? `Enseignant ${id}`, seances: siennes.length, heures_besoin: heures(besoin), heures_offertes: heures(offre), par_indisponibilites: Boolean(garder) });
            break;
        }
    }
    return resultat;
};

const manquesDesGroupes = ({ seances, occupes, duree }) => {
    const vus = new Set();
    const resultat = [];
    for (const [id, siennes] of parCle(seances, (s) => s.lecon.feuilles)) {
        const { besoin, offre } = compter(siennes, duree, occupes.get(id) ?? new Set());
        // Les sous-groupes qui suivent exactement les mêmes séances ne sont dits qu'une fois
        const signature = siennes.map((s) => s.lecon.id).join("|");
        if (besoin <= offre || vus.has(signature)) continue;
        vus.add(signature);
        resultat.push({ type: "groupe_surcharge", id_groupe: id, seances: siennes.length, heures_besoin: heures(besoin), heures_offertes: heures(offre) });
    }
    return resultat;
};

/** Séances sans salle ou sans créneau, une fois par enseignement. */
const seancesImpossibles = ({ seances, salles, bloques, dejaSignales, index }) => {
    const resultat = new Map();
    const ajouter = (type, l, plus) => {
        const cle = `${type}|${l.enseignementId}`;
        const e = index[l.id] ?? {};
        if (!resultat.has(cle)) resultat.set(cle, { type, id_enseignement: l.enseignementId, module: e.module ?? `Enseignement ${l.enseignementId}`, type_seance: l.type, ...plus });
    };
    for (const s of seances) {
        const l = s.lecon;
        if (!l.distanciel && !s.masque) {
            ajouter("aucune_salle", l, { type_salle: l.typeSalleRequis ?? null, effectif: l.effectif, equipements: (l.equipementsRequis ?? []).length > 0, salles: salles.length });
        }
        const possible = s.placements.some((p) => !l.enseignants.some((e) => p.creneaux.some((c) => bloques.has(`${e}|${c}`))));
        if (!possible && !l.enseignants.some((e) => dejaSignales.has(e))) ajouter("aucun_creneau", l, {});
    }
    return [...resultat.values()];
};

/**
 * @param {object} donnees
 * @param {object[]} donnees.lecons leçons à placer
 * @param {object[]} donnees.occupations leçons épinglées, déjà en place
 * @param {object[]} donnees.creneaux grille envoyée au solveur
 * @param {object[]} donnees.salles salles envoyées au solveur
 * @param {object[]} donnees.voeux vœux envoyés au solveur
 * @param {object[]} donnees.enseignants { id_user, nom }
 * @param {object} donnees.index module de chaque leçon
 * @param {object[]} [donnees.avertissements] ceux d'avertissements.js : leurs enseignants ne sont pas redits
 * @returns {object[]} les manques certains de la semaine type
 */
export const comptagesAvantGeneration = ({ lecons, occupations = [], creneaux, salles, voeux, enseignants, index = {}, avertissements = [] }) => {
    const grille = decouper(creneaux);
    const bloques = new Set(voeux.filter((v) => v.type === "INDISPONIBLE").map((v) => `${v.enseignantId}|${v.creneauId}`));
    const dejaSignales = new Set(avertissements.filter((a) => a.type === "disponibilites_insuffisantes").map((a) => a.id_user));
    const seances = lecons.map((lecon) => ({
        lecon,
        placements: placements(lecon, creneaux, grille),
        masque: lecon.distanciel ? 0n : salles.reduce((m, s, i) => (admet(s, lecon) ? m | (1n << BigInt(i)) : m), 0n),
    }));
    const { duree } = grille;
    return [
        ...seancesImpossibles({ seances, salles, bloques, dejaSignales, index }),
        ...manquesDeSalles(seances, salles, prisPar(occupations, (o) => (o.salle ? [o.salle.id] : []), grille), duree),
        ...manquesDesEnseignants({ seances, enseignants, occupes: prisPar(occupations, (o) => o.enseignants ?? [], grille), bloques, duree, dejaSignales }),
        ...manquesDesGroupes({ seances, occupes: prisPar(occupations, (o) => o.feuilles ?? [], grille), duree }),
    ];
};
