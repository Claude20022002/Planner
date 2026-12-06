/**
 * Règles pures des documents vérifiables (DOC-01, docs/conception/documents/doc-01-certificats.md, § 4 ;
 * DOC-02, docs/conception/documents/doc-02-diplomes.md, § 4.4).
 * Importées par les trois étages — serveur, site, application — pour qu'un code de vérification, un
 * type ou un statut soient reconnus au même endroit, et que le contenu figé d'un document soit lu
 * exactement de la même façon partout.
 *
 * Rien ici ne touche à la base ni au hasard : le code de vérification est tiré par le serveur
 * (services/documents/numerotation.js) et le sceau du contenu par services/documents/empreinte.js.
 */

/** Les types délivrés : certificats de DOC-01, puis le diplôme (DOC-02, Q2). */
export const TYPES_DOCUMENT = ["certificat_scolarite", "attestation", "releve", "diplome"];

/**
 * États d'un document délivré. `remplace` : un document corrigé a pris sa suite ; l'ancien reste.
 * `revoque` : l'école l'a retiré (DOC-02, Q4) ; irréversible, la correction passe par un remplacement.
 * Le statut ne fait pas partie du sceau : il change après la délivrance (DOC-02, Q18).
 */
export const STATUTS_DOCUMENT = ["delivre", "remplace", "revoque"];

/** Réponses de la vérification, dans l'ordre où le serveur les évalue (plan § 4.4, DOC-02 Q7). */
export const STATUTS_VERIFICATION = ["invalide", "altéré", "revoque", "remplace", "expire", "valide"];

/** Le code est imprimé en clair sous le QR (EP-18) : trois groupes de quatre, sans I, O, 0 ni 1. */
export const ALPHABET_CODE = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export const CODE_GROUPE = 4;
export const CODE_GROUPES = 3;
export const CODE_CARACTERES = CODE_GROUPE * CODE_GROUPES;
const FORME_CODE = /^[A-Z0-9]{4}(-[A-Z0-9]{4}){2}$/;

/** Variables qu'un modèle peut utiliser dans son corps ({{nom}}, {{niveau}}…). */
export const VARIABLES_MODELE = ["nom", "prenom", "numero_etudiant", "niveau", "filiere", "mention", "annee", "date_delivrance", "ecole", "titre"];

/** Bornes des modèles et des champs saisis à la délivrance. */
export const LIMITES_DOCUMENT = {
    titreMin: 3,
    titreMax: 150,
    corpsMin: 20,
    corpsMax: 8000,
    validiteJoursMax: 3650,
    motifMin: 5,
    motifMax: 500,
    mentionMax: 100,
    filiereMax: 150,
};

/** Met un code saisi (QR, papier, guichet) sous sa forme canonique, ou rend null s'il est illisible. */
export const normaliserCode = (valeur) => {
    const lettres = String(valeur ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (lettres.length !== CODE_CARACTERES) return null;
    const groupes = [];
    for (let debut = 0; debut < lettres.length; debut += CODE_GROUPE) groupes.push(lettres.slice(debut, debut + CODE_GROUPE));
    return groupes.join("-");
};

/** Vrai si le code est déjà sous sa forme imprimée. */
export const codeValide = (valeur) => typeof valeur === "string" && FORME_CODE.test(valeur);

/** Année scolaire d'une date (2026/2027 à partir de septembre), telle qu'elle s'imprime sur un document. */
export const anneeScolaire = (date = new Date()) => {
    const jour = new Date(date);
    const annee = jour.getFullYear();
    return jour.getMonth() >= 8 ? `${annee}/${annee + 1}` : `${annee - 1}/${annee}`;
};

/**
 * Remplit un corps de modèle : chaque {{variable}} connue est remplacée, une variable inconnue ou
 * vide ne laisse rien (jamais de « {{nom}} » sur le papier).
 */
export const rendre = (corps, valeurs = {}) =>
    String(corps ?? "").replace(/\{\{\s*([a-z_]+)\s*\}\}/g, (tout, cle) => {
        if (!VARIABLES_MODELE.includes(cle)) return "";
        const valeur = valeurs[cle];
        return valeur === null || valeur === undefined ? "" : String(valeur);
    });

/** Sérialisation canonique : clés ordonnées, tableaux dans l'ordre, UTF-8 (plan § 4.4). */
const canonique = (valeur) => {
    if (Array.isArray(valeur)) return valeur.map(canonique);
    if (valeur && typeof valeur === "object") {
        return Object.fromEntries(Object.keys(valeur).sort().map((cle) => [cle, canonique(valeur[cle])]));
    }
    return valeur;
};

export const serialiserCanonique = (valeur) => JSON.stringify(canonique(valeur));

/** Statut de vérification d'un document au sceau valide : révoqué, remplacé, expiré, ou valide. */
export const statutDeVerification = ({ statut, expire_le: expireLe = null }, maintenant = new Date()) => {
    if (statut === "revoque") return "revoque";
    if (statut === "remplace") return "remplace";
    if (expireLe && String(expireLe).slice(0, 10) < String(maintenant.toISOString()).slice(0, 10)) return "expire";
    return "valide";
};

/**
 * Clés qu'une vérification peut publier (plan DOC-01 § 4.4, DOC-02 Q6). Rien d'autre : ni identifiant
 * interne, ni motif de révocation, ni donnée que le papier ne montre pas.
 */
export const CLES_PUBLIQUES = [
    "type",
    "titre",
    "ecole.nom",
    "personne.nom",
    "personne.prenom",
    "personne.numero_etudiant",
    "personne.niveau",
    "filiere",
    "mention",
    "annee",
    "delivre_le",
    "code",
    "texte",
];

/** Variables du corps qui s'impriment aussi sous une clé publiable. */
const VARIABLES_IMPRIMEES = {
    numero_etudiant: "personne.numero_etudiant",
    niveau: "personne.niveau",
    filiere: "filiere",
    mention: "mention",
    annee: "annee",
};

/**
 * Clés que le papier d'un modèle montre (plan DOC-02 Q6, « dérivées du rendu ») : le titre, l'école,
 * la personne, la date, le code et le texte, toujours ; puis les variables réellement écrites dans le
 * corps. Une variable absente du corps ne s'imprime pas, donc ne se publie pas.
 */
export const champsImprimes = ({ corps } = {}) => {
    const champs = ["type", "titre", "ecole.nom", "personne.nom", "personne.prenom", "delivre_le", "code", "texte"];
    const ecrites = new Set([...String(corps ?? "").matchAll(/\{\{\s*([a-z_]+)\s*\}\}/g)].map((trouve) => trouve[1]));
    for (const [variable, cle] of Object.entries(VARIABLES_IMPRIMEES)) {
        if (ecrites.has(variable)) champs.push(cle);
    }
    return champs;
};

const valeurDeCle = (contenu, cle) =>
    cle.split(".").reduce((valeur, partie) => (valeur === null || valeur === undefined ? null : valeur[partie] ?? null), contenu);

/**
 * Champs publiés par la vérification : l'intersection de la liste autorisée (celle du modèle, DOC-02)
 * ou, à défaut, des clés imprimées, avec ce que le papier montre. La page ne peut jamais révéler
 * davantage que le document lui-même, même si la liste du modèle est mal remplie.
 */
export const champsPublies = (contenu, autorisees = null) => {
    const imprimees = Array.isArray(contenu?.champs) ? contenu.champs : [];
    const voulues = Array.isArray(autorisees) ? autorisees : imprimees;
    const champs = {};
    for (const cle of voulues) {
        if (!imprimees.includes(cle) || !CLES_PUBLIQUES.includes(cle)) continue;
        const valeur = valeurDeCle(contenu, cle);
        if (valeur === null || valeur === undefined || valeur === "") continue;
        champs[cle] = valeur;
    }
    return champs;
};

/**
 * Liste blanche des champs publics d'un modèle (DOC-02, Q6) : tableau de clés connues, sans doublon,
 * dans l'ordre où l'école veut les montrer. Absente (null), le modèle retombe sur ses clés imprimées ;
 * vide ([]), l'école ne publie aucun champ et la page ne montre que le statut.
 * Rend la clé du premier défaut, ou null.
 */
export const verifierChampsPublics = (valeur) => {
    if (valeur === null || valeur === undefined) return null;
    if (!Array.isArray(valeur) || valeur.length > CLES_PUBLIQUES.length) return "champs";
    const vues = new Set();
    for (const cle of valeur) {
        if (typeof cle !== "string" || !CLES_PUBLIQUES.includes(cle) || vues.has(cle)) return "champs";
        vues.add(cle);
    }
    return null;
};

/** Valide un modèle avant écriture ; rend la clé du premier manque, ou null. */
export const verifierModele = ({ code_type: codeType, titre, corps_modele: corps, validite_jours: validite, champs_publics: champsPublics } = {}) => {
    const titrePropre = String(titre ?? "").trim();
    const corpsPropre = String(corps ?? "").trim();
    if (!TYPES_DOCUMENT.includes(codeType)) return "type";
    if (titrePropre.length < LIMITES_DOCUMENT.titreMin || titrePropre.length > LIMITES_DOCUMENT.titreMax) return "titre";
    if (corpsPropre.length < LIMITES_DOCUMENT.corpsMin || corpsPropre.length > LIMITES_DOCUMENT.corpsMax) return "corps";
    if (validite !== null && validite !== undefined && validite !== "") {
        const jours = Number(validite);
        if (!Number.isInteger(jours) || jours < 1 || jours > LIMITES_DOCUMENT.validiteJoursMax) return "validite";
    }
    return verifierChampsPublics(champsPublics);
};
