/**
 * La période du contrôle de place (ADM-02c, réponse 14 et question 6 du plan court) : parmi les années
 * actives, celle qui contient le jour de l'école, sinon celle qui commence le plus tôt après ; aucune,
 * pas de contrôle. Le jour vient de GET /api/moteur/reglages, jamais du navigateur. Fonctions pures.
 */

/** Les périodes des années actives, chacune avec le libellé de son année. `annees` : GET /calendrier/annees. */
export const periodesActives = (annees = []) =>
    annees.filter((a) => a.active).flatMap((a) => (a.periodes ?? []).map((p) => ({ ...p, libelle_annee: a.libelle })));

/** La période proposée, ou null. */
export const periodeProposee = (annees, aujourdhui) => {
    if (!aujourdhui) return null;
    const periodes = periodesActives(annees);
    const enCours = periodes.find((p) => p.date_debut <= aujourdhui && aujourdhui <= p.date_fin);
    if (enCours) return enCours;
    const suivantes = periodes.filter((p) => p.date_debut > aujourdhui).sort((a, b) => a.date_debut.localeCompare(b.date_debut));
    return suivantes[0] ?? null;
};

/** Nom d'une période : « S2 · 2026-2027 ». */
export const nomDePeriode = (p) => (p ? [p.libelle || p.code, p.libelle_annee].filter(Boolean).join(' · ') : '');
