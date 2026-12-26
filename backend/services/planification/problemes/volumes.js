/**
 * Problèmes de volume de la période (EDT-09 P2, plan § 4.2) : heures sans place, séances « à
 * reprogrammer », enseignements en retard ; et, pour les heures sans place, pourquoi la semaine
 * ouverte n'a pas de créneau (l'évaluateur unique sur chaque créneau, refus comptés par code).
 * Même règle que `suiviModules` (heures prévues moins planifiées, rythme attendu). Module pur.
 */
import { STATUTS_ACTIFS, evaluerPose, jourDe } from "../../../../shared/planning/verdict/index.js";

const SEMAINE_MS = 7 * 24 * 3600 * 1000;
const arrondi = (n) => Math.round(n * 10) / 10;
/** Enseignements dont le « pourquoi » est calculé, les plus en manque d'abord (mesure du plan, q. 13). */
export const ANALYSES_MAX = 40;

/** Part du volume attendue à la date du jour (formule de `suiviModules`). */
export const partAttendue = (periode, aujourdhui) => {
    if (aujourdhui < periode.date_debut) return 0;
    const semaines = periode.nb_semaines || 16;
    const ecoulees = Math.floor((Date.parse(`${aujourdhui}T12:00:00Z`) - Date.parse(`${periode.date_debut}T12:00:00Z`)) / SEMAINE_MS);
    return Math.max(0, Math.min(semaines, ecoulees)) / semaines;
};

/**
 * Bilan d'heures de chaque enseignement.
 * @param {object} lu enseignements [{ id_enseignement, id_periode, heures_prevues }], seances [{ id_enseignement,
 *   statut, heures, ecartee }], periodes [{ id_periode, date_debut, nb_semaines }], aujourdhui, tolerance (heures)
 */
export const bilansDesVolumes = ({ enseignements, seances, periodes, aujourdhui, tolerance }) => {
    const totaux = new Map();
    for (const s of seances) {
        if (!STATUTS_ACTIFS.includes(s.statut)) continue;
        const t = totaux.get(s.id_enseignement) ?? { planifiees: 0, realisees: 0 };
        t.planifiees += s.heures;
        if (s.statut === "realise" && !s.ecartee) t.realisees += s.heures;
        totaux.set(s.id_enseignement, t);
    }
    const periodeDe = new Map(periodes.map((p) => [p.id_periode, p]));
    return enseignements.map((e) => {
        const { planifiees, realisees } = totaux.get(e.id_enseignement) ?? { planifiees: 0, realisees: 0 };
        const periode = periodeDe.get(e.id_periode);
        const attendues = periode ? e.heures_prevues * partAttendue(periode, aujourdhui) : 0;
        return {
            id_enseignement: e.id_enseignement,
            heures_prevues: e.heures_prevues,
            heures_planifiees: arrondi(planifiees),
            heures_realisees: arrondi(realisees),
            heures_attendues: arrondi(attendues),
            non_planifie: arrondi(Math.max(0, e.heures_prevues - planifiees)),
            en_retard: attendues - realisees > tolerance,
        };
    });
};

/** Une pose de l'enseignement sur un créneau, sans salle (la salle se cherche ensuite). */
const poseDe = (e, date, idCreneau, idSalle = null) => ({
    date_seance: date, id_creneau: idCreneau, id_salle: idSalle, id_groupe: e.groupes[0],
    id_user_enseignant: e.principal, id_cours: e.id_cours, id_enseignement: e.id_enseignement,
});
const bloquants = (index, pose, evaluer) => evaluer(index, pose).violations.filter((v) => v.bloquant && v.code !== "salle_requise");

/**
 * Pourquoi l'enseignement n'a pas de place dans la semaine : pour chaque créneau à venir, les refus
 * du groupe et de l'enseignant ; s'il n'y en a pas, la première salle qui convient, ou « aucune salle ».
 * @returns {{ creneaux: number, libres: number, causes: [{ code, creneaux }] } | null} null sans groupe ni enseignant
 */
export const pourquoiSansPlace = (index, e, { dates, aujourdhui, evaluer = evaluerPose }) => {
    if (!e.groupes?.length || !e.principal || !e.id_cours) return null;
    const salles = [...(index.jeu.salles ?? [])].sort((a, b) => (a.capacite_max ?? 0) - (b.capacite_max ?? 0));
    // Seulement les créneaux de la grille du groupe : ceux d'une autre grille ne lui ont jamais été ouverts
    const regime = (index.jeu.groupes ?? []).find((g) => g.id_groupe === e.groupes[0])?.regime ?? "initiale";
    const causes = new Map();
    let creneaux = 0;
    let libres = 0;
    for (const date of dates.filter((d) => d >= aujourdhui)) {
        for (const c of (index.jeu.creneaux ?? []).filter((x) => x.jour_semaine === jourDe(date) && (x.regime ?? "initiale") === regime)) {
            creneaux += 1;
            const refus = bloquants(index, poseDe(e, date, c.id_creneau), evaluer);
            const codes = refus.length ? [...new Set(refus.map((v) => v.code))] : null;
            if (codes) {
                for (const code of codes) causes.set(code, (causes.get(code) ?? 0) + 1);
            } else if (salles.some((s) => !bloquants(index, poseDe(e, date, c.id_creneau, s.id_salle), evaluer).length)) {
                libres += 1;
            } else {
                causes.set("aucune_salle", (causes.get("aucune_salle") ?? 0) + 1);
            }
        }
    }
    return {
        creneaux,
        libres,
        causes: [...causes].map(([code, n]) => ({ code, creneaux: n })).sort((a, b) => b.creneaux - a.creneaux || a.code.localeCompare(b.code)),
    };
};

/**
 * Problèmes de volume, avant le rangement en sections.
 * @param {object} lu enseignements (avec groupes, principal, id_cours), bilans (`bilansDesVolumes`),
 *   aReprogrammer [{ id_affectation, id_enseignement, id_groupe }], index, dates (de la semaine), aujourdhui
 */
export const problemesDeVolume = ({ enseignements, bilans, aReprogrammer, index, dates, aujourdhui, evaluer }) => {
    const parId = new Map(enseignements.map((e) => [e.id_enseignement, e]));
    const manques = bilans.filter((b) => b.non_planifie > 0).sort((a, b) => b.non_planifie - a.non_planifie || a.id_enseignement - b.id_enseignement);
    const sansPlace = manques.map((b, rang) => {
        const e = parId.get(b.id_enseignement);
        const pourquoi = rang < ANALYSES_MAX ? pourquoiSansPlace(index, e, { dates, aujourdhui, evaluer }) : null;
        return {
            id: `heures_sans_place:enseignement:${b.id_enseignement}`, section: "seances_sans_place", code: "heures_sans_place",
            ressource: { type: "enseignement", id: b.id_enseignement }, seances: [], groupes: e.groupes,
            heures: b.non_planifie, heures_prevues: b.heures_prevues, sans_enseignant: !e.principal,
            sous_groupes: pourquoi ? pourquoi.causes.map((c) => ({ cle: "cause", ...c })) : [],
            creneaux: pourquoi ? { total: pourquoi.creneaux, libres: pourquoi.libres } : null,
        };
    });
    const reprogrammer = new Map();
    for (const s of aReprogrammer) {
        const cle = s.id_enseignement ?? `seance-${s.id_affectation}`;
        if (!reprogrammer.has(cle)) reprogrammer.set(cle, { enseignement: s.id_enseignement ?? null, seances: [], groupes: new Set() });
        reprogrammer.get(cle).seances.push(s.id_affectation);
        reprogrammer.get(cle).groupes.add(s.id_groupe);
    }
    const reportees = [...reprogrammer.values()].map((r) => ({
        id: r.enseignement ? `a_reprogrammer:enseignement:${r.enseignement}` : `a_reprogrammer:seance:${r.seances[0]}`,
        section: "seances_sans_place", code: "a_reprogrammer",
        ressource: r.enseignement ? { type: "enseignement", id: r.enseignement } : { type: "seance", id: r.seances[0] },
        seances: r.seances.sort((a, b) => a - b), groupes: [...r.groupes], sous_groupes: [...r.groupes].map((id) => ({ cle: "groupe", id })),
    }));
    const retards = bilans.filter((b) => b.en_retard).map((b) => ({
        id: `en_retard:enseignement:${b.id_enseignement}`, section: "enseignements_en_retard", code: "en_retard",
        ressource: { type: "enseignement", id: b.id_enseignement }, seances: [], groupes: parId.get(b.id_enseignement)?.groupes ?? [],
        heures_realisees: b.heures_realisees, heures_attendues: b.heures_attendues, sous_groupes: [],
    }));
    return [...sansPlace, ...reportees, ...retards];
};
