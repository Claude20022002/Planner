// Rôle : décrit un fichier distant (poids avant téléchargement) et le rapatrie. Une coupure garde le morceau des liens signés ; une pièce jointe d’annonce repart de zéro (le serveur ne sert pas les plages). L’affiche d’une annonce se lit depuis sa copie (lot 13k).
import { entetesAuthentifies, planner, renouvelerJetons } from '../api/client';
import { dossierApercu } from './dossier';
import { apiPlanner } from '../config';
import { lienSupport } from '../api/donnees';
import { telechargerAutorise } from '../bibliotheque/lire';
import { lienBibliotheque, chargerDocumentBibliotheque } from '../documents/bibliothequePlanner';
import { dejaTelecharge, octetsGardes, telecharger } from '../documents/fichiers';

const identifiant = (source, id) => (source === 'support' ? `classe-${id}` : `${source}-${id}`);

const documentDe = (source, id, mime, taille) => ({
  id: identifiant(source, id),
  mime_type: mime || null,
  file_size: Number(taille) || null,
});

/** Copie déjà complète sur le téléphone, ou null. */
export const dejaLa = (source, id, mime, taille) => dejaTelecharge(documentDe(source, id, mime, taille));

/** Octets déjà gardés d'un téléchargement coupé, pour les liens signés. */
export const dejaGardes = (source, id, mime, taille) => octetsGardes(documentDe(source, id, mime, taille));

/** Lien signé, nom, type et poids. Le fichier lui-même ne part pas. */
export const decrireLien = async (source, id) => {
  if (source === 'devoir-enonce') return planner(`/devoirs/${encodeURIComponent(id)}/enonce`);
  if (source === 'devoir-copie') return planner(`/devoirs/${encodeURIComponent(id)}/copie`);
  if (source === 'bibliotheque') {
    const fiche = await chargerDocumentBibliotheque(id);
    return { nom: fiche.title, type_mime: fiche.mime_type, taille: fiche.file_size };
  }
  return null;
};

/** Téléchargement avec reprise (Range) pour un support ou un devoir. */
export const lancerLien = (source, id, mime, taille) => {
  if (!telechargerAutorise(source, taille)) {
    const promesse = Promise.reject(new Error('poids'));
    promesse.catch(() => {});
    return { promesse, annuler() {}, interrompre() {} };
  }
  const doc = documentDe(source, id, mime, taille);
  const obtenirUrl = async () => {
    const url = source === 'bibliotheque'
      ? await lienBibliotheque(id)
      : source === 'support'
        ? await lienSupport(id)
        : (await decrireLien(source, id))?.url;
    if (typeof url !== 'string' || !url.startsWith('https://')) throw new Error('lien');
    return url;
  };
  return telecharger(doc, obtenirUrl);
};

/** La pièce d'une annonce vue par le moteur de reprise, dans le dossier isolé de l'aperçu (avenant 6, lot 13i). */
const docAnnonce = (id, taille, mime) => ({
  id: `annonce-${id}`,
  file_size: Number(taille) || null,
  mime_type: mime || null,
  dossier: dossierApercu,
});

/** La copie gardée (`annonce-<id>-<taille>.<ext>`), ou null : une pièce remplacée n'ouvre plus l'ancienne copie. */
export const copieAnnonce = (id, taille, mime) => dejaTelecharge(docAnnonce(id, taille, mime));

/**
 * Pièce jointe d'annonce, avec la session. Le serveur ne sert pas les plages : il répond `200` avec le
 * fichier entier, que le moteur écrit depuis zéro ; une reprise recommence donc du début.
 */
export const telechargerAnnonce = (id, taille, mime, surProgression) =>
  telecharger(docAnnonce(id, taille, mime), async () => `${apiPlanner()}/annonces/${encodeURIComponent(id)}/piece-jointe`, surProgression, {
    entetes: entetesAuthentifies,
    renouveler: renouvelerJetons,
  });

/**
 * L'affiche d'une annonce (avenant 6, lot 13k), comme celle de l'événement : la copie gardée, sinon un
 * téléchargement par `telechargerAnnonce` si `autorisee`, sinon un refus `appui`. `<Image headers>` partait sans
 * le jeton sur Android (401) : l'image ne se lit donc que depuis le fichier local.
 */
export const obtenirAfficheAnnonce = async (id, piece, autorisee = true) => {
  const copie = copieAnnonce(id, piece.taille, piece.type);
  if (copie) return copie;
  if (!autorisee) throw new Error('appui');
  return telechargerAnnonce(id, piece.taille, piece.type).promesse;
};
