/** La clé AES de chaque préparation vit exclusivement en mémoire pendant la session. */
const encodeur = new TextEncoder();
const decodeur = new TextDecoder();
const contexte = (ligne, iv) => ({
  name: 'AES-GCM', iv, additionalData: encodeur.encode(`${ligne.cleLocale}\n${ligne.repere}\n${ligne.etat}`),
});

export const importerCleAppel = (base64url) => crypto.subtle.importKey(
  'raw', Uint8Array.from(atob(base64url.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)),
  { name: 'AES-GCM' }, false, ['encrypt', 'decrypt'],
);

export const chiffrerAppel = async (cle, ligne, donnees) => {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const chiffre = await crypto.subtle.encrypt(contexte(ligne, iv), cle, encodeur.encode(JSON.stringify(donnees)));
  return { iv, chiffre };
};

export const dechiffrerAppel = async (cle, ligne) => JSON.parse(decodeur.decode(await crypto.subtle.decrypt(
  contexte(ligne, ligne.iv), cle, ligne.chiffre,
)));

export const creerHorloge = (serveur, ancre, session, echeance, mur = Date.now(), monotone = performance.now()) => ({
  serveur, ancre, fin: Math.min(session, echeance), mur, monotone,
});

export const cleEncoreValide = (horloge, mur = Date.now(), monotone = performance.now()) =>
  mur >= horloge.mur && horloge.serveur + Math.max(mur - horloge.mur, monotone - horloge.monotone) < horloge.fin;

export const mesurerSaisie = (horloge, jour, fuseau, declare = Date.now(), monotone = performance.now()) => {
  if (!cleEncoreValide(horloge, declare, monotone)) return null;
  const estime = horloge.serveur + Math.floor(monotone - horloge.monotone);
  const dateEcole = new Intl.DateTimeFormat('en-CA', { timeZone: fuseau, year: 'numeric', month: '2-digit', day: '2-digit' });
  if (dateEcole.format(declare) !== jour || dateEcole.format(estime) !== jour) return null;
  if (Math.abs(estime - declare) > 600_000 || estime < horloge.ancre || declare < horloge.ancre) return null;
  return { declare, ecoule: estime - horloge.ancre };
};
