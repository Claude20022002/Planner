/**
 * Brouillon de la page « Configuration » (ADM-02b) : les changements tenus par l'écran jusqu'à
 * « Appliquer », jamais gardés dans le navigateur ni envoyés au serveur avant l'aperçu.
 * `tour` change quand les champs doivent reprendre leur valeur (tout effacer, retirer, revenir au départ).
 * L'onglet « Règles de génération » (ADM-02c) remplit `regles` (choix des règles réglables), `contraintes`
 * (ajouts, chacun avec une clé locale `cle`, jamais envoyée) et `retirer` (numéros des contraintes en vigueur).
 * Fonctions pures.
 */

export const BROUILLON_VIDE = { reglages: {}, regles: {}, contraintes: [], retirer: [], suivante: 1, tour: 0 };

/** Pose une valeur (unité stockée) ; une valeur égale à celle en vigueur sort du brouillon. */
export const poserReglage = (b, id, valeur, enVigueur) => {
    const { [id]: _ancienne, ...reste } = b.reglages;
    return { ...b, reglages: valeur === enVigueur ? reste : { ...reste, [id]: { valeur } } };
};

/** Revenir à la valeur de départ : la ligne de l'école est retirée, le profil s'applique de nouveau. */
export const revenirAuDepart = (b, id) => ({ ...b, reglages: { ...b.reglages, [id]: { retiree: true } }, tour: b.tour + 1 });

/** Retire un réglage du brouillon ; `remettre` rend au champ la valeur en vigueur. */
export const retirerReglage = (b, id, { remettre = false } = {}) => {
    const { [id]: _retire, ...reste } = b.reglages;
    return { ...b, reglages: reste, tour: remettre ? b.tour + 1 : b.tour };
};

/** Choisit l'importance d'une règle ; le choix en vigueur la retire du brouillon. */
export const choisirRegle = (b, id, choix, enVigueur) => {
    const { [id]: _ancien, ...reste } = b.regles;
    return { ...b, regles: choix === enVigueur ? reste : { ...reste, [id]: choix } };
};

/** Ajoute une contrainte, avec sa clé locale. */
export const ajouterContrainte = (b, contrainte) => ({ ...b, contraintes: [...b.contraintes, { ...contrainte, cle: b.suivante }], suivante: b.suivante + 1 });

/** Enlève du brouillon une contrainte ajoutée. */
export const enleverContrainte = (b, cle) => ({ ...b, contraintes: b.contraintes.filter((c) => c.cle !== cle) });

/** Retire une contrainte en vigueur (une seule fois). */
export const retirerEnVigueur = (b, id) => (b.retirer.includes(id) ? b : { ...b, retirer: [...b.retirer, id] });

/** Garde une contrainte en vigueur qu'on allait retirer. */
export const garderEnVigueur = (b, id) => ({ ...b, retirer: b.retirer.filter((x) => x !== id) });

/** La case de confirmation de la marge : elle part avec l'aperçu et l'application, elle n'est pas une valeur. */
export const confirmerMarge = (b, confirmationMarge) => ({ ...b, confirmationMarge: confirmationMarge === true });

/** Vide le brouillon. */
export const viderBrouillon = (b) => ({ ...BROUILLON_VIDE, tour: b.tour + 1 });

/** Nombre de changements. */
export const compter = (b) => Object.keys(b.reglages).length + Object.keys(b.regles).length + b.contraintes.length + b.retirer.length;

/** Corps envoyé à l'aperçu et à « Appliquer » (POST /api/moteur/versions/apercu et /versions). */
export const corpsDe = (b, { date_effet, base, libelle, id_periode }) => ({
    ...(libelle?.trim() ? { libelle: libelle.trim() } : {}),
    date_effet,
    base,
    lignes: Object.entries(b.reglages).map(([cle, c]) => (c.retiree ? { cle, retiree: true } : { cle, valeur: c.valeur })),
    regles: Object.entries(b.regles).map(([id, choix]) => ({ id, choix })),
    contraintes: b.contraintes.map(({ cle: _cle, ...c }) => c),
    retirer: b.retirer,
    // Le contrôle de place de l'aperçu (réponse 14) : seulement si une période est choisie
    ...(id_periode ? { id_periode } : {}),
    ...(b.confirmationMarge ? { confirmation_marge: true } : {}),
});

/** Réducteur de useBrouillon. */
export const reduireBrouillon = (b, action) => {
    switch (action.type) {
        case 'poser':
            return poserReglage(b, action.id, action.valeur, action.enVigueur);
        case 'revenir':
            return revenirAuDepart(b, action.id);
        case 'retirer':
            return retirerReglage(b, action.id, { remettre: action.remettre });
        case 'vider':
            return viderBrouillon(b);
        case 'choisir':
            return choisirRegle(b, action.id, action.choix, action.enVigueur);
        case 'ajouterContrainte':
            return ajouterContrainte(b, action.contrainte);
        case 'enleverContrainte':
            return enleverContrainte(b, action.cle);
        case 'retirerEnVigueur':
            return retirerEnVigueur(b, action.id);
        case 'garderEnVigueur':
            return garderEnVigueur(b, action.id);
        case 'confirmerMarge':
            return confirmerMarge(b, action.confirmation);
        default:
            return b;
    }
};
