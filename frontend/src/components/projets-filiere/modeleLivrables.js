// Contrat des livrables et validation des saisies du site.
export const MODES = ['', 'individuel', 'groupe'];
export const TYPES = ['', 'fichier', 'presentation', 'lien'];
export const ETATS = ['', 'rendu', 'en_retard', 'a_rendre', 'sans_equipe'];
export const MOTIFS = ['correction_composition', 'etudiant_sorti', 'changement_responsable'];
export const MAX_RENDU = 20 * 1024 * 1024;

const MIME = {
  pdf: 'application/pdf',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp',
};
const EXTENSIONS = { fichier: ['pdf', 'docx', 'png', 'jpg', 'jpeg', 'webp'], presentation: ['pdf', 'pptx'] };

export const cible = { minBlockSize: 44, minInlineSize: 44, overflowWrap: 'anywhere' };
export const choixLivrables = (t, valeurs, prefixe) => valeurs.map((id) => ({ id, nom: t(`projetsFiliere.${prefixe}_${id || 'aucun'}`) }));
export const jalonsAvecLivrable = (jalons) => jalons.filter((j) => j.type_livrable);
export const acceptes = (type) => EXTENSIONS[type].map((extension) => `.${extension}`).join(',');
export const mimeRendu = (fichier, type) => {
  const extensions = EXTENSIONS[type] ?? [];
  if (extensions.some((extension) => MIME[extension] === fichier.type)) return fichier.type;
  const extension = fichier.name.split('.').at(-1).toLowerCase();
  return extensions.includes(extension) ? MIME[extension] : null;
};

export const lienHttps = (texte) => {
  if (typeof texte !== 'string' || texte.length > 2048 || !/^https:\/\//i.test(texte) || /[\s\\]/u.test(texte)) return null;
  try {
    const url = new URL(texte);
    return url.username || url.password ? null : url.href;
  } catch {
    return null;
  }
};

export const corpsConfiguration = (mode, attentes) => ({
  mode_livrable: mode || null,
  jalons: Object.entries(attentes).map(([id, type]) => ({ id_jalon: Number(id), type_livrable: mode && type ? type : null })),
});

export const conditionDepot = ({ rendu, etag }) => rendu
  ? (etag ? { 'If-Match': etag } : null)
  : { 'If-None-Match': '*' };

export const resoudreDepot = async (avant, apres, envoi) => {
  const rendu = apres.rendu;
  if (!rendu || rendu.version === avant.rendu?.version || rendu.canal !== 'numerique') return false;
  if (envoi.lien) return envoi.lien === rendu.lien;
  if (!envoi.fichier || !rendu.fichier || rendu.fichier.taille !== envoi.fichier.size || !globalThis.crypto?.subtle) return false;
  try {
    const empreinte = await globalThis.crypto.subtle.digest('SHA-256', await envoi.fichier.arrayBuffer());
    return Array.from(new Uint8Array(empreinte), (octet) => octet.toString(16).padStart(2, '0')).join('') === rendu.fichier.empreinte;
  } catch {
    return false;
  }
};

export const erreurLivrable = (erreur, operation) => {
  const statut = erreur.status ?? erreur.response?.status;
  const refuse = { 401: 'sessionRenduExpiree', 403: 'actionLivrableInterdite', 404: 'livrableAbsent' };
  const saisie = {
    configuration: { 400: 'modeEncadrant', 409: 'configurationProtegee' },
    reglages: { 400: 'reglagesInvalides', 409: 'reglagesFiges' },
    equipe: { 400: 'compositionRefusee', 409: 'equipeConflit' },
    papier: { 400: 'datePapierInvalide', 409: 'papierConflit' },
    depot: { 409: 'depotClos', 413: 'renduTropGros', 408: 'delaiRendu', 503: 'depotOccupe' },
  };
  return refuse[statut] ?? saisie[operation]?.[statut] ?? 'reessayerErreur';
};
