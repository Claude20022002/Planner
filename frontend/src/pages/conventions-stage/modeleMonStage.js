// Règles d’écran de Mon stage : formats, préconditions, poids, reprise après coupure.
export const MAX_REMISE = 20 * 1024 * 1024;
export const TYPES_REMISE = ['rapport', 'presentation'];
export const ETATS_REMISE = ['a_rendre', 'rendu', 'en_retard'];

const MIME = {
    rapport: 'application/pdf',
    presentation: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
};
const EXTENSION = { rapport: 'pdf', presentation: 'pptx' };

export const cible = { minBlockSize: 44, minInlineSize: 44, overflowWrap: 'anywhere' };
export const acceptes = (type) => `.${EXTENSION[type]}`;

export const mimeRemise = (fichier, type) => {
    if (!fichier || !MIME[type]) return null;
    if (fichier.type === MIME[type]) return fichier.type;
    const extension = fichier.name.split('.').at(-1)?.toLowerCase();
    return extension === EXTENSION[type] ? MIME[type] : null;
};

export const conditionDepot = (remise) => (remise?.version > 0
    ? { 'If-Match': `"${remise.version}"` }
    : { 'If-None-Match': '*' });

export const poidsLisible = (taille, langue, t) => {
    const mio = taille >= 1024 * 1024;
    const valeur = new Intl.NumberFormat(langue, { maximumFractionDigits: 1 }).format(taille / (mio ? 1024 * 1024 : 1024));
    return t(mio ? 'monStage.mio' : 'monStage.kio', { poids: valeur });
};

export const cleClient = () => {
    const brut = globalThis.crypto?.randomUUID?.() ?? `msg-${Date.now()}-${Math.random().toString(16).slice(2)}`;
    return brut.replace(/[^A-Za-z0-9._-]/g, '').slice(0, 64).padEnd(8, '0');
};

export const empreinteFichier = async (fichier) => {
    if (!fichier || !globalThis.crypto?.subtle) return null;
    const octets = await globalThis.crypto.subtle.digest('SHA-256', await fichier.arrayBuffer());
    return Array.from(new Uint8Array(octets), (octet) => octet.toString(16).padStart(2, '0')).join('');
};

export const resoudreDepot = async (avant, apres, fichier) => {
    if (!apres || apres.canal !== 'numerique' || !apres.fichier || !fichier) return false;
    if (apres.version === (avant?.version ?? 0)) return false;
    if (apres.fichier.taille !== fichier.size) return false;
    const empreinte = await empreinteFichier(fichier);
    return Boolean(empreinte && empreinte === apres.fichier.empreinte);
};

export const erreurMonStage = (erreur, operation) => {
    const statut = erreur.status ?? erreur.response?.status;
    const code = erreur.code ?? erreur.response?.data?.code;
    const codes = {
        REMISES_CLOSES: 'remisesCloses', CONVENTION_NON_SIGNEE: 'suiviFerme', REMISE_PAPIER_FIGEE: 'papierFige',
        REMISE_DEJA_CONFIRMEE: 'papierFige', ECHANGES_CLOS: 'echangesClos',
    };
    if (codes[code]) return codes[code];
    const refuse = { 401: 'sessionExpiree', 403: 'actionInterdite', 404: 'ficheAbsente' };
    const saisie = {
        depot: { 409: 'remisesCloses', 412: 'versionPerimee', 413: 'fichierTropGros', 428: 'versionAbsente', 408: 'delaiDepasse', 503: 'depotOccupe' },
        papier: { 400: 'datePapierInvalide', 409: 'papierFige' },
        echeance: { 400: 'echeanceInvalide', 409: 'remisesCloses' },
        message: { 400: 'messageInvalide', 409: 'echangesClos' },
    };
    return refuse[statut] ?? saisie[operation]?.[statut] ?? 'actionEchouee';
};
