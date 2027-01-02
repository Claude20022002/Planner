/**
 * Rangement des problèmes du studio (EDT-09 P2, plan § 3 q. 5 et § 4.2) : portée du compte, ordre
 * fixe des sections (bloquantes d'abord), tri par séances touchées, comptes, gravité et corrections
 * typées. Module pur : les corrections disent où aller, jamais quoi écrire.
 */

/** Ordre fixe des sections ; les six premières bloquent. */
export const ORDRE_SECTIONS = [
    "seances_en_conflit", "seances_sans_place", "salles_trop_petites", "charges_enseignants", "enseignants_indisponibles",
    "autres_regles", "enseignements_sans_enseignant", "disponibilites_manquantes", "demandes_report", "enseignements_en_retard",
];
const BLOQUANTES = new Set(ORDRE_SECTIONS.slice(0, 6));
const REGROUPER = { salle: "salle", enseignant: "enseignant", groupe: "groupe" };

const tableau = (date, ressource) => {
    if (!date || !REGROUPER[ressource?.type]) return [];
    return [{ action: "ouvrir_tableau", cible: { date, regrouper: REGROUPER[ressource.type], id: ressource.id } }];
};
const reajuster = (p) => (p.seances[0] ? [{ action: "reajuster", cible: { id_affectation: p.seances[0] } }] : []);
const enseignement = (p) => (p.ressource?.type === "enseignement" ? { id_enseignement: p.ressource.id } : null);

/** Corrections d'un problème, de la plus directe à la plus large. `date` : première date de ses séances. */
export const correctionsDe = (p, date) => {
    switch (p.section) {
        case "seances_en_conflit": return [...tableau(p.date, p.ressource), ...reajuster(p)];
        case "seances_sans_place":
            if (p.code === "a_reprogrammer") return [{ action: "voir_creneaux", cible: { id_affectation: p.seances[0] } }];
            return [
                { action: "voir_creneaux", cible: enseignement(p) },
                ...(p.sans_enseignant ? [{ action: "choisir_enseignant", cible: enseignement(p) }] : []),
            ];
        case "salles_trop_petites":
            return [...tableau(date, p.ressource), ...p.sous_groupes.filter((sg) => sg.cle === "groupe").slice(0, 1)
                .map((sg) => ({ action: "dedoubler_groupe", cible: { id_groupe: sg.id } }))];
        case "charges_enseignants": return [...tableau(date, p.ressource), ...reajuster(p)];
        case "enseignants_indisponibles": return [...tableau(date, p.ressource), { action: "ouvrir_preparation", cible: { id_user: p.ressource.id } }];
        case "autres_regles": return tableau(date, p.sous_groupes[0] ? { type: "groupe", id: p.sous_groupes[0].id } : null);
        case "enseignements_sans_enseignant": return [{ action: "choisir_enseignant", cible: enseignement(p) }];
        case "disponibilites_manquantes": return [{ action: "ouvrir_preparation", cible: { id_user: p.ressource.id } }];
        case "demandes_report": return [{ action: "ouvrir_demande", cible: { id_demande: p.id_demande } }];
        case "enseignements_en_retard": return [{ action: "voir_creneaux", cible: enseignement(p) }];
        default: return [];
    }
};

/** Gravité d'un problème : celle de sa section, sauf un plafond de la semaine seul, qui n'est qu'à savoir. */
export const graviteDe = (p) => {
    if (!BLOQUANTES.has(p.section)) return "a_savoir";
    if (p.section === "charges_enseignants" && !p.sous_groupes.some((sg) => sg.code === "max_heures_enseignant")) return "a_savoir";
    return "bloquant";
};

/**
 * Ne garde d'un problème que ce que la portée du compte laisse voir. Un problème reste s'il touche
 * au moins un groupe de la portée ; les séances hors portée sont comptées, jamais nommées.
 * @param {object} lire seanceDe(id) → { id_groupe, date_seance } ou undefined ; groupeVisible(id) → booléen
 */
export const filtrerParPortee = (p, { seanceDe, groupeVisible }) => {
    const groupes = [...new Set([...(p.groupes ?? []), ...p.seances.map((id) => seanceDe(id)?.id_groupe).filter(Boolean)])];
    if (!groupes.some(groupeVisible)) return null;
    const visible = (id) => groupeVisible(seanceDe(id)?.id_groupe);
    const seances = p.seances.filter((id) => !seanceDe(id) || visible(id));
    const sousGroupes = p.sous_groupes
        .filter((sg) => sg.cle !== "groupe" || groupeVisible(sg.id))
        .map((sg) => (sg.seances ? { ...sg, seances: sg.seances.filter(visible) } : sg))
        .filter((sg) => !sg.seances || sg.seances.length);
    return { ...p, groupes: groupes.filter(groupeVisible), seances, hors_portee: p.seances.length - seances.length, sous_groupes: sousGroupes };
};

const seancesTouchees = (p) => p.seances.length + (p.hors_portee ?? 0);
const comparer = (a, b) => seancesTouchees(b) - seancesTouchees(a) || (b.heures ?? 0) - (a.heures ?? 0) || a.id.localeCompare(b.id);

/**
 * Sections du résultat, dans l'ordre fixe ; une section vide est absente.
 * @param {object[]} problemes ceux de `seances.js`, `volumes.js` et `donnees.js`
 * @param {object} lire seanceDe, groupeVisible (voir `filtrerParPortee`)
 */
export const rangerEnSections = (problemes, lire) => {
    const visibles = problemes.map((p) => filtrerParPortee(p, lire)).filter(Boolean).map((p) => {
        const date = p.date ?? p.seances.map((id) => lire.seanceDe(id)?.date_seance).filter(Boolean).sort()[0] ?? null;
        return { ...p, gravite: graviteDe(p), corrections: correctionsDe(p, date).filter((c) => c.cible) };
    });
    const sections = ORDRE_SECTIONS.map((cle) => {
        const liste = visibles.filter((p) => p.section === cle).sort(comparer);
        const heures = Math.round(liste.reduce((t, p) => t + (p.heures ?? 0), 0) * 10) / 10;
        const seances = liste.reduce((t, p) => t + seancesTouchees(p), 0);
        return {
            cle,
            gravite: BLOQUANTES.has(cle) ? "bloquant" : "a_savoir",
            compte: { problemes: liste.length, seances, ...(heures && { heures }) },
            problemes: liste,
        };
    }).filter((s) => s.problemes.length);
    return {
        sections,
        total: visibles.length,
        bloquants: visibles.filter((p) => p.gravite === "bloquant").length,
    };
};
