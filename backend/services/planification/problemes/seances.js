/**
 * Problèmes tenus par les séances de la semaine (EDT-09 P2, plan § 4.2) : l'évaluateur unique
 * (`evaluerPose`, mêmes codes que `validerAffectation`) rejoué sur chaque séance à venir, puis les
 * violations regroupées par ressource. Module pur : il reçoit le jeu complet indexé et ne lit rien.
 */
import { CODES_CONFLIT, evaluerPose } from "../../../../shared/planning/verdict/index.js";

/** Statuts d'une séance qu'on peut encore corriger (une séance réalisée ou passée n'est pas un problème). */
const A_CORRIGER = ["planifie", "confirme", "reporte"];
const CHARGE = ["max_heures_enseignant", "max_heures_semaine"];
/** Non bloquants qui ne sont pas des problèmes : préférences et avertissements de la grille. */
const IGNORES = ["date_passee", "marge_capacite", "salle_distanciel", "voeu_eviter", "hors_equipe"];

/** Séances de la semaine à évaluer : à venir (date du jour comprise) et encore modifiables. */
export const seancesAEvaluer = (jeu, aujourdhui) =>
    (jeu.seances ?? []).filter((s) => A_CORRIGER.includes(s.statut) && s.date_seance >= aujourdhui);

/**
 * Ressource en cause d'un conflit : la salle, l'enseignant, ou le plus petit des groupes des deux
 * séances. Le même des deux côtés : un CM et son TD donnent un seul problème, pas deux.
 */
const ressourceDuConflit = (v, s) => {
    if (v.code === "conflit_salle") return { type: "salle", id: s.id_salle };
    if (v.code === "conflit_enseignant") return { type: "enseignant", id: v.id_user };
    return { type: "groupe", id: Math.min(s.id_groupe, ...(v.faits?.groupes ?? [])) };
};

/**
 * Clé et forme du problème d'une violation, ou null si elle n'en fait pas un.
 * @returns {{ cle: string, section: string, code: string, ressource: object|null, date?: string, sousGroupe: object } | null}
 */
export const classerViolation = (v, s) => {
    if (IGNORES.includes(v.code)) return null;
    if (CODES_CONFLIT.includes(v.code)) {
        const ressource = ressourceDuConflit(v, s);
        return {
            cle: `${v.code}:${ressource.type}:${ressource.id}:${s.date_seance}`, section: "seances_en_conflit", code: v.code, ressource,
            date: s.date_seance, sousGroupe: { cle: "groupe", id: s.id_groupe }, autre: v.id_affectation ?? null, occupation: v.faits?.occupation ? 1 : 0,
        };
    }
    if (v.code === "capacite") {
        return {
            cle: `capacite:salle:${s.id_salle}`, section: "salles_trop_petites", code: v.code, ressource: { type: "salle", id: s.id_salle },
            sousGroupe: { cle: "groupe", id: s.id_groupe, effectif: v.faits?.effectif ?? null, limite: v.faits?.limite ?? null },
        };
    }
    if (CHARGE.includes(v.code)) {
        const id = v.id_user ?? s.id_user_enseignant;
        return {
            cle: `charge:enseignant:${id}`, section: "charges_enseignants", code: v.code, ressource: { type: "enseignant", id },
            sousGroupe: { cle: "date", id: s.date_seance, code: v.code },
        };
    }
    if (v.code === "enseignant_indisponible") {
        return {
            cle: `indisponible:enseignant:${v.id_user}`, section: "enseignants_indisponibles", code: v.code,
            ressource: { type: "enseignant", id: v.id_user }, sousGroupe: { cle: "date", id: s.date_seance },
        };
    }
    if (!v.bloquant) return null;
    return { cle: `autre:${v.code}`, section: "autres_regles", code: v.code, ressource: null, sousGroupe: { cle: "groupe", id: s.id_groupe } };
};

/** Ajoute la séance à un sous-groupe (même clé et même identifiant), sans doublon. */
const ajouterSousGroupe = (probleme, { cle, id, ...faits }, idSeance) => {
    const cleSg = `${cle}:${id}:${faits.code ?? ""}`;
    let sg = probleme.sousGroupes.get(cleSg);
    if (!sg) {
        sg = { cle, id, ...faits, seances: new Set() };
        probleme.sousGroupes.set(cleSg, sg);
    }
    sg.seances.add(idSeance);
};

/**
 * Problèmes de la semaine, avant le rangement en sections (`sections.js`).
 * @param {object} index jeu complet indexé (`indexerJeu`)
 * @param {object} options aujourdhui (AAAA-MM-JJ, date de l'école), evaluer (pour les tests)
 * @returns {object[]} [{ id, section, code, ressource, date?, seances: [id], sous_groupes, occupations }]
 */
export const problemesDesSeances = (index, { aujourdhui, evaluer = evaluerPose }) => {
    const problemes = new Map();
    for (const s of seancesAEvaluer(index.jeu, aujourdhui)) {
        for (const v of evaluer(index, s).violations) {
            const c = classerViolation(v, s);
            if (!c) continue;
            let p = problemes.get(c.cle);
            if (!p) {
                p = { id: c.cle, section: c.section, code: c.code, ressource: c.ressource, date: c.date };
                Object.assign(p, { seances: new Set(), sousGroupes: new Map(), occupations: 0 });
                problemes.set(c.cle, p);
            }
            p.seances.add(s.id_affectation);
            if (c.autre) p.seances.add(c.autre);
            p.occupations = Math.max(p.occupations, c.occupation ?? 0);
            ajouterSousGroupe(p, c.sousGroupe, s.id_affectation);
        }
    }
    return [...problemes.values()].map(({ seances, sousGroupes, date, ...p }) => ({
        ...p,
        ...(date && { date }),
        seances: [...seances].sort((a, b) => a - b),
        sous_groupes: [...sousGroupes.values()].map((sg) => ({ ...sg, seances: [...sg.seances].sort((a, b) => a - b) })),
    }));
};
