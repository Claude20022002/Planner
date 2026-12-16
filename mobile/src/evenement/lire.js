// Rôle : lit la description d'un événement (lieu, programme, lien d'inscription, date limite) tant que le serveur n'a pas ces colonnes ; sans écran, donc testé seul.

/*
 * Convention d'écriture de la description (une indication par ligne, le reste est du texte libre) :
 *   Lieu : campus Nord, rez-de-chaussée
 *   Programme :
 *   - premier point
 *   - second point
 *   Inscription : https://…
 *   Date limite : 2026-12-01 17:00
 */

const LIEU = /^lieu\s*:\s*(.+)$/i;
const PROGRAMME = /^(au\s+)?programme\s*:?\s*$/i;
const POINT = /^[-•*]\s*(.+)$/;
const INSCRIPTION = /^(inscription|s['’]inscrire|lien)\s*:\s*(\S+)\s*$/i;
const LIMITE = /^date\s+limite\s*:\s*(\d{4}-\d{2}-\d{2})(?:[ T](\d{2}):(\d{2}))?\s*$/i;

/** Seul un lien https s'ouvre : ni javascript:, ni http en clair, ni adresse mal formée */
export const lienSur = (texte) => {
  if (typeof texte !== 'string' || !/^https:\/\/[^\s/]+\.[^\s]+$/i.test(texte)) return null;
  return texte;
};

/**
 * Découpe la description : { texte: paragraphes libres, lieu, programme: [points], lien, dateLimite }.
 * dateLimite vaut { date: 'AAAA-MM-JJ', heure: 'HH:MM' | null } ou null.
 */
export const lireDescription = (description) => {
  const lu = { texte: [], lieu: null, programme: [], lien: null, dateLimite: null };
  let dansProgramme = false;
  for (const brute of String(description ?? '').split(/\r?\n/)) {
    const ligne = brute.trim();
    if (!ligne) {
      continue;
    }
    let m;
    if ((m = ligne.match(LIEU))) {
      lu.lieu = m[1].trim();
      dansProgramme = false;
    } else if (PROGRAMME.test(ligne)) {
      dansProgramme = true;
    } else if ((m = ligne.match(POINT)) && dansProgramme) {
      lu.programme.push(m[1].trim());
    } else if ((m = ligne.match(INSCRIPTION))) {
      lu.lien = lienSur(m[2]) ?? lu.lien;
      dansProgramme = false;
    } else if ((m = ligne.match(LIMITE))) {
      lu.dateLimite = { date: m[1], heure: m[2] ? `${m[2]}:${m[3]}` : null };
      dansProgramme = false;
    } else {
      lu.texte.push(ligne);
      dansProgramme = false;
    }
  }
  return lu;
};

/** Instant de la date limite (heure locale ; fin de journée sans heure) */
const instantLimite = ({ date, heure }) => {
  const [a, m, j] = date.split('-').map(Number);
  const [h, mi] = heure ? heure.split(':').map(Number) : [23, 59];
  return new Date(a, m - 1, j, h, mi);
};

/** 'ouverte' tant que la date limite n'est pas passée, 'close' après, null sans date limite ni lien */
export const etatInscription = ({ lien, dateLimite }, maintenant = new Date()) => {
  if (dateLimite) return maintenant <= instantLimite(dateLimite) ? 'ouverte' : 'close';
  return lien ? 'ouverte' : null;
};

/** Un événement « autre » qui a une description ou ne bloque pas les cours est une invitation, pas un jour sans cours */
export const estInvitation = (e) => (e?.type_evenement ?? e?.type ?? 'autre') === 'autre' && (Boolean(e?.description) || e?.bloque_affectations === false);
