// Rôle : dossier des copies de l'aperçu, isolé par école et par compte (avenant 6, lot 13i) ; vidé à la déconnexion.
import { Directory, Paths } from 'expo-file-system';
import { ecrireCache, lireCache } from '../cache';
import { origine } from '../config';
import { lireTitulaire, poserTitulaire } from '../titulaire';

/**
 * `cache/apercu/<école>/<compte>/` : l'école est l'empreinte de l'adresse du serveur (`/auth/me` ne porte pas
 * d'identifiant d'école, question 5), le compte est `id_user`. Sans titulaire, rien ne s'écrit ni ne se relit.
 * Le titulaire est gardé dans le cache de l'application (`planner.cache.*`, vidé à la déconnexion) : hors
 * réseau au démarrage, `/auth/me` ne répond pas, et les copies doivent rester lisibles.
 */
const CLE_TITULAIRE = 'titulaire';

/** FNV-1a sur 32 bits, en hexadécimal : un nom de dossier court et stable pour une adresse. */
export const empreinte = (texte) => {
  let h = 0x811c9dc5;
  for (const c of String(texte ?? '')) {
    h ^= c.codePointAt(0);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
};

const valide = (id) => (id === null || id === undefined || String(id).trim() === '' ? null : String(id).replace(/[^\w-]/g, ''));

/** Compte accueilli (ou null à la déconnexion) ; gardé pour un démarrage hors réseau. */
export const definirTitulaire = (idUser) => {
  const titulaire = valide(idUser) || null;
  poserTitulaire(titulaire);
  if (titulaire) ecrireCache(CLE_TITULAIRE, titulaire);
};

/** Démarrage hors réseau : le dernier compte accueilli, s'il n'a pas été déconnecté depuis. */
export const restaurerTitulaire = async () => {
  const garde = await lireCache(CLE_TITULAIRE);
  if (!lireTitulaire()) poserTitulaire(valide(garde?.donnees) || null);
  return lireTitulaire();
};

export const titulaireCourant = () => lireTitulaire() ?? null;

/** Le dossier du compte courant ; refusé hors session. */
export const dossierApercu = () => {
  const titulaire = lireTitulaire();
  if (!titulaire) throw new Error('hors session');
  const dossier = new Directory(Paths.cache, 'apercu', empreinte(origine()), titulaire);
  if (!dossier.exists) dossier.create({ intermediates: true });
  return dossier;
};

/** Efface toutes les copies de l'aperçu, de tous les comptes, anciennes copies à plat comprises. */
export const viderApercu = () => {
  try {
    const racine = new Directory(Paths.cache, 'apercu');
    if (racine.exists) racine.delete();
  } catch {
    // rien à effacer
  }
};
