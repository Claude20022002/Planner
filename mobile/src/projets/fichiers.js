// Rôle : pièces jointes d'un projet de filière (lot 13m) : adresse d'un rang, copie gardée dans le dossier isolé de l'aperçu (école, compte), téléchargement par le moteur de reprise (Range, If-Range, jeton renouvelé), route de l'aperçu.
import { entetesAuthentifies, renouvelerJetons } from '../api/client';
import { dossierApercu } from '../apercu/dossier';
import { apiPlanner } from '../config';
import { dejaTelecharge, telecharger } from '../documents/fichiers';

export const adresseFichierProjet = (id, rang) => `${apiPlanner()}/projets-filiere/${encodeURIComponent(id)}/fichiers/${rang}`;

/** La pièce vue par le moteur de reprise : la copie va dans `cache/apercu/<école>/<compte>/`, effacée à la déconnexion. */
const docProjet = (id, rang, taille, mime) => ({
  id: `projet-${id}-${rang}`,
  file_size: Number(taille) || null,
  mime_type: mime || null,
  dossier: dossierApercu,
});

/** La copie gardée (`projet-<id>-<rang>-<taille>.<ext>`), ou null : une pièce remplacée n'ouvre pas l'ancienne copie. */
export const copieFichierProjet = (id, rang, taille, mime) => dejaTelecharge(docProjet(id, rang, taille, mime));

/** Téléchargement par morceaux avec la session ; le serveur sert les plages (`envoyerPieceJointe`). */
export const telechargerFichierProjet = (id, rang, taille, mime, surProgression) =>
  telecharger(docProjet(id, rang, taille, mime), async () => adresseFichierProjet(id, rang), surProgression, {
    entetes: entetesAuthentifies,
    siPlage: true,
    renouveler: renouvelerJetons,
  });

/** L'aperçu commun, source `projet`. */
export const routeApercuProjet = (id, piece) => ({
  pathname: '/apercu',
  params: {
    source: 'projet',
    id: String(id),
    rang: String(piece.rang),
    titre: piece.nom,
    nom: piece.nom,
    mime: piece.type ?? '',
    taille: String(piece.taille ?? ''),
  },
});
