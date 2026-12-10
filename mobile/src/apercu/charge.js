// Rôle : décrit un fichier distant (poids avant téléchargement) et le rapatrie. Une coupure garde le morceau des liens signés ; une pièce jointe d'annonce repart de zéro.
import { Directory, File, Paths } from 'expo-file-system';
import { entetesAuthentifies, planner } from '../api/client';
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

const dossierApercu = () => {
  const dossier = new Directory(Paths.cache, 'apercu');
  if (!dossier.exists) dossier.create({ intermediates: true });
  return dossier;
};

/** Pièce jointe d'annonce : le serveur envoie le fichier entier. Une coupure efface le morceau, la copie complète reste. */
export const fichierAnnonce = (id) => new File(dossierApercu(), `annonce-${id}`);

export const telechargerAnnonce = async (id) => {
  const final = fichierAnnonce(id);
  const morceau = new File(dossierApercu(), `annonce-${id}.part`);
  let reponse;
  try {
    reponse = await fetch(`${apiPlanner()}/annonces/${encodeURIComponent(id)}/piece-jointe`, { headers: entetesAuthentifies() });
  } catch {
    if (morceau.exists) morceau.delete();
    throw new Error('coupe');
  }
  if (!reponse.ok) throw new Error('statut');
  const octets = new Uint8Array(await reponse.arrayBuffer());
  if (!octets.length) throw new Error('vide');
  if (morceau.exists) morceau.delete();
  await morceau.write(octets);
  if (final.exists) final.delete();
  morceau.moveSync(final);
  return final;
};
