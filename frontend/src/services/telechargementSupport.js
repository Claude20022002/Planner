/**
 * Téléchargement d'un document de cours par la page (BIB-07a, plan § 9 bis) : le fichier est lu par
 * fetch ; après une coupure ou un lien expiré (403 du stockage), la page redemande un lien et reprend
 * par plages (`Range`), trois liens neufs au plus. Le fichier n'est rendu que complet, à la taille
 * annoncée. Si le tout premier essai échoue avant le premier octet (CORS fermé, ancien navigateur),
 * l'appelant passe l'adresse au navigateur, comme avant.
 */

export const RENOUVELLEMENTS_MAX = 3;
// Délai avant de libérer l'adresse du Blob : le navigateur doit d'abord avoir commencé l'enregistrement
export const DELAI_LIBERATION_MS = 30_000;

const EXTENSIONS = {
  'application/pdf': '.pdf',
  'application/msword': '.doc',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
  'application/vnd.ms-powerpoint': '.ppt',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': '.pptx',
};

/** Erreur du téléchargement : `code` vaut « interrompu », « incomplet » ou « repli » (avec `url`). */
export class ErreurTelechargement extends Error {
  constructor(code, url = null) {
    super(code);
    this.code = code;
    this.url = url;
  }
}

/** Nom du fichier d'après `Content-Disposition` (forme `filename*=UTF-8''…` ou `filename="…"`), ou null. */
export const nomDepuisEntete = (disposition) => {
  const etendu = /filename\*=UTF-8''([^;]+)/i.exec(disposition ?? '')?.[1];
  if (etendu) {
    try {
      return decodeURIComponent(etendu.trim());
    } catch {
      return null;
    }
  }
  return /filename="([^"]+)"/i.exec(disposition ?? '')?.[1] ?? null;
};

/** Nom de secours : le titre du support, sans caractère interdit, et l'extension de son type. */
export const nomDeSecours = ({ titre, type_mime: typeMime } = {}) => {
  // eslint-disable-next-line no-control-regex -- les caractères de contrôle sont justement ce qu'on retire
  const base = String(titre ?? '').replace(/[\\/:*?"<>|\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 150) || 'document';
  const extension = EXTENSIONS[typeMime] ?? '';
  return base.toLowerCase().endsWith(extension) ? base : `${base}${extension}`;
};

/** Total annoncé par la réponse : la fin de `Content-Range` (206) ou `Content-Length` (200). */
const totalDe = (reponse) => {
  if (reponse.status === 206) {
    const total = /\/(\d+)$/.exec(reponse.headers.get('content-range') ?? '')?.[1];
    return total ? Number(total) : null;
  }
  const longueur = reponse.headers.get('content-length');
  return longueur ? Number(longueur) : null;
};

/** Début de la plage servie (0 pour une réponse 200). */
const debutDe = (reponse) => (reponse.status === 206 ? Number(/^bytes (\d+)-/.exec(reponse.headers.get('content-range') ?? '')?.[1] ?? -1) : 0);

/**
 * Télécharge le document. `demanderLien()` rend une adresse neuve (GET /ouvrir) ; `lire` est fetch.
 * Rend { blob, nom } (nom null si l'en-tête n'est pas lisible) ; lève ErreurTelechargement.
 */
export async function telechargerDocument({ demanderLien, lire = fetch, tailleAttendue = null, renouvellementsMax = RENOUVELLEMENTS_MAX }) {
  let url = await demanderLien();
  const morceaux = [];
  let recus = 0;
  let total = null;
  let disposition = null;
  let type = null;
  let renouvellements = 0;

  for (;;) {
    let reponse = null;
    try {
      reponse = await lire(url, { credentials: 'omit', headers: recus ? { Range: `bytes=${recus}-` } : {} });
    } catch {
      if (renouvellements === 0 && recus === 0) throw new ErreurTelechargement('repli', url);
    }
    if (reponse && (reponse.status === 200 || reponse.status === 206)) {
      if (debutDe(reponse) !== recus) {
        // Le stockage a ignoré la plage : on repart du début de sa réponse
        if (reponse.status !== 200) throw new ErreurTelechargement('incomplet');
        morceaux.length = 0;
        recus = 0;
      }
      total ??= totalDe(reponse);
      disposition ??= reponse.headers.get('content-disposition');
      type ??= reponse.headers.get('content-type');
      let fini = false;
      try {
        const lecteur = reponse.body.getReader();
        for (;;) {
          const { done, value } = await lecteur.read();
          if (done) break;
          morceaux.push(value);
          recus += value.length;
        }
        fini = true;
      } catch {
        // Coupure en cours de lecture : on garde les octets reçus et on reprend
      }
      if ((total !== null && recus >= total) || (total === null && fini)) break;
    }
    if (renouvellements >= renouvellementsMax) throw new ErreurTelechargement('interrompu');
    renouvellements += 1;
    url = await demanderLien();
  }

  if ((total !== null && recus !== total) || (tailleAttendue !== null && tailleAttendue !== undefined && recus !== tailleAttendue)) {
    throw new ErreurTelechargement('incomplet');
  }
  return { blob: new Blob(morceaux, { type: type ?? 'application/octet-stream' }), nom: nomDepuisEntete(disposition) };
}

/**
 * Enregistre le fichier sous son nom par un lien local, puis libère l'adresse du Blob après le délai.
 * `doc`, `urls` et `attendre` sont remplaçables dans les tests.
 */
export const enregistrerFichier = (blob, nom, { doc = document, urls = URL, attendre = (fn) => setTimeout(fn, DELAI_LIBERATION_MS) } = {}) => {
  const adresse = urls.createObjectURL(blob);
  const lien = doc.createElement('a');
  lien.href = adresse;
  lien.download = nom;
  lien.rel = 'noopener';
  doc.body.appendChild(lien);
  lien.click();
  lien.remove();
  attendre(() => urls.revokeObjectURL(adresse));
};
