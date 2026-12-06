/** Affichage du barème de marge (MOT-14). Rien n'est écrit : le brouillon part à l'application. */

export const CLE_ACTIVE = 'SAL.CAPACITE.MARGE_ACTIVE';
export const CLE_PCT = 'SAL.CAPACITE.MARGE_PCT';
export const CLE_PLACES = 'SAL.CAPACITE.MARGE_PLACES';

const COURS = new Set(['Salle de cours', 'Salle TD']);

/** Pourcentage proposé tant que l'école n'a rien posé. Un type inconnu vaut 0. */
export const defautPct = (type) => (COURS.has(type) || type === 'Amphithéâtre' ? 10 : 0);

/** Places proposées. L'amphithéâtre reste vide : le pourcentage agit seul. */
export const defautPlaces = (type) => (type === 'Amphithéâtre' ? null : COURS.has(type) ? 5 : 0);

const objet = (valeur) => (valeur && typeof valeur === 'object' && !Array.isArray(valeur) ? valeur : {});

/** Valeur montrée pour chaque type : brouillon, sinon valeur en vigueur, sinon le défaut si rien n'a été posé. */
export const carteAffichee = (cle, types, brouillon, enVigueur, defaut) => {
    const entree = brouillon?.reglages?.[cle];
    const source = entree && !entree.retiree ? objet(entree.valeur) : objet(enVigueur);
    const jamaisPose = !(entree && !entree.retiree) && Object.keys(objet(enVigueur)).length === 0;
    return Object.fromEntries(types.map((type) => [type, Object.hasOwn(source, type) ? source[type] : jamaisPose ? defaut(type) : 0]));
};

export const activeAffichee = (brouillon, enVigueur) => {
    const entree = brouillon?.reglages?.[CLE_ACTIVE];
    if (entree?.retiree) return false;
    if (entree) return entree.valeur === true;
    return enVigueur === true;
};

/** La case n'est demandée qu'au passage de inactif à actif. */
export const caseRequise = (active, enVigueur) => active === true && enVigueur !== true;

export const lirePourcentage = (texte) => {
    if (!/^\d+$/.test(texte) || Number(texte) > 100) return { erreur: true };
    return { valeur: Number(texte) };
};

export const lirePlaces = (texte) => {
    if (texte === '') return { valeur: null };
    if (!/^\d+$/.test(texte)) return { erreur: true };
    return { valeur: Number(texte) };
};

/** Phrase de succès d'une séance : les avertissements du serveur, pas seulement leur nombre. */
export const succesSeance = (base, violations = []) => {
    const phrases = violations.filter((v) => !v.bloquant).map((v) => v.message).filter(Boolean);
    return phrases.length ? `${base} · ${phrases.join(' · ')}` : base;
};
