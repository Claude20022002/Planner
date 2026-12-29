/**
 * Contrôle de forme d'une réponse, en direct (QJE-19, lot 2) ou dans un quiz fait seul, avant toute
 * écriture. Fonctions pures. La règle part de la question telle que l'étudiant l'a reçue
 * (`montrerQuestion`) : on ne répond qu'avec ce qui a été montré. Juger si la réponse est juste revient à correction.js.
 */

/** Longueur d'un texte saisi : celle des champs du site et de l'application. */
export const TEXTE_MAX = 300;
/** Réponse rédigée d'une question sans longueur réglée. */
const REDIGEE_MAX = 5000;

const estObjet = (v) => Boolean(v) && typeof v === "object" && !Array.isArray(v);
const estTexte = (v) => typeof v === "string" && v.length <= TEXTE_MAX;
const ids = (liste) => new Set(liste.map((e) => e.id));
const sansDouble = (liste) => new Set(liste).size === liste.length;
const pourcentage = (v) => typeof v === "number" && v >= 0 && v <= 100;

const FORMES = {
    choix_unique: (q, r) => ids(q.options).has(r),
    choix_multiple: (q, r) => Array.isArray(r) && sansDouble(r) && r.every((id) => ids(q.options).has(id)),
    vrai_faux: (_, r) => typeof r === "boolean",
    // L'application et le site envoient le texte saisi ; un texte qui n'est pas un nombre est jugé faux
    numerique: (_, r) => estTexte(r) || Number.isFinite(r),
    reponse_courte: (_, r) => estTexte(r),
    ordre: (q, r) => Array.isArray(r) && r.length === q.elements.length && sansDouble(r) && r.every((id) => ids(q.elements).has(id)),
    association: (q, r) => {
        if (!estObjet(r)) return false;
        const places = Object.values(r);
        return Object.keys(r).every((id) => ids(q.gauches).has(id)) && sansDouble(places) && places.every((id) => ids(q.droites).has(id));
    },
    texte_trous: (q, r) => {
        if (!estObjet(r)) return false;
        const trous = new Map(q.trous.map((t) => [t.id, t]));
        return Object.entries(r).every(([id, texte]) => trous.has(id) && estTexte(texte) && (!trous.get(id).options || trous.get(id).options.includes(texte)));
    },
    zone_image: (_, r) => estObjet(r) && Object.keys(r).length === 2 && pourcentage(r.x) && pourcentage(r.y),
};

/** Réponse rédigée, quiz fait seul seulement : la longueur est celle que le prof a réglée. */
const redigeeValide = (question, reponse) => typeof reponse === "string" && reponse.length <= (question.longueur_max ?? REDIGEE_MAX);

/** Rien de rempli : ni texte, ni choix, ni élément placé, ni trou complété. */
export const reponseVide = (reponse) => {
    if (reponse === undefined || reponse === null || reponse === "") return true;
    if (typeof reponse !== "object") return false;
    return Object.values(reponse).every((v) => typeof v === "string" && !v.trim());
};

/**
 * La réponse a-t-elle la forme attendue pour cette question ? Faux pour un type qui ne se joue pas en direct.
 * @param {object} question question montrée à l'étudiant, avec ses repères
 */
export const formeValide = (question, reponse) => Object.hasOwn(FORMES, question.type) && FORMES[question.type](question, reponse);

/** La même règle pour un quiz fait seul, réponse rédigée comprise. */
export const formeValideSeul = (question, reponse) => (question.type === "reponse_libre" ? redigeeValide(question, reponse) : formeValide(question, reponse));
