// Rôle : phrase avec un nombre (« 1 question », « 3 questions ») sans les règles de pluriel d'Intl, absentes de certains moteurs.

/** `cle` sans suffixe : lit `<cle>Un` pour 1, `<cle>Plus` sinon, avec {{n}}. */
export const compte = (t, cle, n, autres = {}) => t(`${cle}${Number(n) === 1 ? 'Un' : 'Plus'}`, { n, ...autres });
