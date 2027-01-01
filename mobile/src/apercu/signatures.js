// Rôle : signature des premiers octets et mode d'affichage (avenant 4, M8). Aucune lecture disque.

const latin1 = (octets, debut, fin) => String.fromCharCode(...octets.subarray(debut, fin));

const commence = (octets, modele) => octets.length >= modele.length && modele.every((v, i) => octets[i] === v);

/** pdf, png, jpeg, webp, zip (Word et PowerPoint récents), ole (Word et PowerPoint anciens), ou null. */
export const natureDe = (octets) => {
  const b = octets instanceof Uint8Array ? octets : new Uint8Array(octets ?? []);
  if (b.length >= 4 && latin1(b, 0, 4) === '%PDF') return 'pdf';
  if (commence(b, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return 'png';
  if (commence(b, [0xff, 0xd8, 0xff])) return 'jpeg';
  if (b.length >= 12 && latin1(b, 0, 4) === 'RIFF' && latin1(b, 8, 12) === 'WEBP') return 'webp';
  if (commence(b, [0x50, 0x4b, 0x03, 0x04]) || commence(b, [0x50, 0x4b, 0x05, 0x06])) return 'zip';
  if (commence(b, [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1])) return 'ole';
  return null;
};

/** pdf et image se lisent dans l'application. Word et PowerPoint s'ouvrent ailleurs. */
export const modeDe = (nature) => {
  if (nature === 'pdf') return 'pdf';
  if (nature === 'png' || nature === 'jpeg' || nature === 'webp') return 'image';
  if (nature === 'zip' || nature === 'ole') return 'externe';
  return null;
};

/** Même choix à partir du type annoncé, avant d'avoir lu le fichier. Égalité stricte pour PDF et images. */
export const modeDuType = (mime) => {
  const m = String(mime ?? '').split(';')[0].trim().toLowerCase();
  if (m === 'application/pdf') return 'pdf';
  if (m === 'image/png' || m === 'image/jpeg' || m === 'image/jpg' || m === 'image/webp') return 'image';
  if (
    m === 'application/msword'
    || m === 'application/vnd.ms-powerpoint'
    || m === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    || m === 'application/vnd.openxmlformats-officedocument.presentationml.presentation'
  ) return 'externe';
  return 'externe';
};

export const TYPES_CV = ['pdf'];
export const TYPES_COPIE = ['pdf', 'png', 'jpeg', 'webp', 'zip', 'ole'];
/** Ce qu'un étudiant peut rendre : les anciens .doc et .ppt n'en font plus partie. */
export const TYPES_COPIE_RENDUE = TYPES_COPIE.filter((nature) => nature !== 'ole');

/** Poids affiché avant le téléchargement. Vide si la taille est inconnue. */
export const formaterPoids = (octets) => {
  const n = Number(octets);
  if (!Number.isFinite(n) || n <= 0) return '';
  return n >= 1048576 ? `${(n / 1048576).toFixed(1).replace('.', ',')} Mo` : `${Math.max(1, Math.round(n / 1024))} Ko`;
};

const natureAnnoncee = (mime, nom) => {
  const m = String(mime ?? '').split(';')[0].trim().toLowerCase();
  const n = String(nom ?? '').toLowerCase();
  if (m === 'application/pdf' || n.endsWith('.pdf')) return 'pdf';
  if (m === 'image/png' || n.endsWith('.png')) return 'png';
  if (m === 'image/jpeg' || m === 'image/jpg' || n.endsWith('.jpg') || n.endsWith('.jpeg')) return 'jpeg';
  if (m === 'image/webp' || n.endsWith('.webp')) return 'webp';
  if (m.includes('wordprocessingml') || m.includes('presentationml') || n.endsWith('.docx') || n.endsWith('.pptx')) return 'office';
  if (m === 'application/msword' || m === 'application/vnd.ms-powerpoint' || n.endsWith('.doc') || n.endsWith('.ppt')) return 'ole';
  return null;
};

const annonceTenue = (nature, attendue) => {
  if (!attendue) return TYPES_COPIE.includes(nature);
  if (attendue === 'office') return nature === 'zip';
  return attendue === nature;
};

/**
 * Refuse un faux type avant l'envoi. `attendus` est la liste fermée (CV : pdf ; copie : pdf, images, Word, PowerPoint).
 * @returns {{ ok: true, nature: string, mode: string } | { ok: false, raison: 'signature', nature: string | null }}
 */
export const controlerEnvoi = (octets, attendus, mime, nom) => {
  const nature = natureDe(octets);
  const annoncee = mime || nom ? natureAnnoncee(mime, nom) : null;
  if (!nature || !attendus.includes(nature) || (annoncee && !annonceTenue(nature, annoncee))) {
    return { ok: false, raison: 'signature', nature };
  }
  return { ok: true, nature, mode: modeDe(nature) };
};
