/**
 * Calculs de l'écran d'attente d'une génération (EDT-11), sans React : l'étape en cours, l'état de
 * chaque étape, l'avancée de l'étape en cours et les durées. Lus par AttenteGeneration et ses parties.
 */

// Étapes d'une génération, dans l'ordre où le serveur les traverse (config.etape, R-4)
export const ETAPES = ['preparation', 'calcul', 'placement'];

/** Étape en cours : celle du serveur, sinon déduite de l'avancement (génération lancée avant R-4). */
export const etapeDe = (session) => {
    if (ETAPES.includes(session?.config?.etape)) return session.config.etape;
    const progres = session?.progress || 0;
    return progres < 10 ? 'preparation' : progres < 75 ? 'calcul' : 'placement';
};

/** « done », « current » ou « todo » pour chaque étape, dans l'ordre. */
export const etatsDesEtapes = (etape) => {
    const rang = ETAPES.indexOf(etape);
    return ETAPES.map((cle, i) => ({ cle, etat: i < rang ? 'done' : i === rang ? 'current' : 'todo' }));
};

const borner = (x) => Math.min(1, Math.max(0, x));

/**
 * Avancée de l'étape en cours, entre 0 et 1, ou null quand elle n'est pas connue.
 * Calcul : secondes écoulées sur la durée maximale (le calcul s'arrête au plus tard à cette limite).
 * Placement : le pourcentage du serveur, que `progress` porte de 75 à 98.
 */
export const avanceeEtape = (session, etape = etapeDe(session)) => {
    if (etape === 'calcul') {
        const { secondes, duree_max_s: max } = session?.config?.suivi ?? {};
        return Number.isFinite(secondes) && max > 0 ? borner(secondes / max) : null;
    }
    if (etape === 'placement') return borner(((session?.progress ?? 75) - 75) / 23);
    return null;
};

/** Secondes avant la fin au plus tard du calcul, jamais négatives ; null sans durée maximale. */
export const resteCalcul = (session) => {
    const { secondes, duree_max_s: max } = session?.config?.suivi ?? {};
    return Number.isFinite(secondes) && max > 0 ? Math.max(0, max - secondes) : null;
};

/** La meilleure solution courante { placees, a_placer }, ou null tant que le moteur n'en dit rien. */
export const solutionDe = (session) => {
    const suivi = session?.config?.suivi;
    return Number.isFinite(suivi?.placees) && suivi?.a_placer > 0 ? { placees: suivi.placees, total: suivi.a_placer } : null;
};

/** « 42 s », « 1 min 05 s » ; les unités viennent des textes de la langue (`t` de react-i18next). */
export const duree = (secondes, t) => {
    const s = Math.max(0, Math.floor(secondes));
    return s < 60
        ? t('attenteGeneration.seconds', { s })
        : t('attenteGeneration.minutes', { m: Math.floor(s / 60), s: String(s % 60).padStart(2, '0') });
};
