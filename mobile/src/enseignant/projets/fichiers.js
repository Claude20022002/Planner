// Rôle : livrable d'un étudiant lu par l'encadrant (MOB-23, lot 4) : jamais dans le navigateur ; téléchargé avec la session par le moteur de reprise (plages servies) dans le dossier isolé de l'aperçu, puis lu dans l'aperçu commun, source « projet-rendu ».
import { entetesAuthentifies, renouvelerJetons } from '../../api/client';
import { dossierApercu } from '../../apercu/dossier';
import { apiPlanner } from '../../config';
import { dejaTelecharge, telecharger } from '../../documents/fichiers';

export const SOURCE_RENDU = 'projet-rendu';

const adresse = (id, jalon, rendu) => `${apiPlanner()}/projets-filiere/${encodeURIComponent(id)}/jalons/${encodeURIComponent(jalon)}/rendus/${encodeURIComponent(rendu)}/fichier`;

const docRendu = (id, jalon, rendu, taille, mime) => ({
  id: `projet-${id}-jalon-${jalon}-rendu-${rendu}`,
  file_size: Number(taille) || null,
  mime_type: mime || null,
  dossier: dossierApercu,
});

/** La copie déjà gardée, ou null. */
export const renduGarde = (id, jalon, rendu, taille, mime) => dejaTelecharge(docRendu(id, jalon, rendu, taille, mime));

/** Téléchargement par morceaux avec la session, comme les pièces d'un projet. */
export const telechargerRendu = (id, jalon, rendu, taille, mime, surProgression) =>
  telecharger(docRendu(id, jalon, rendu, taille, mime), async () => adresse(id, jalon, rendu), surProgression, {
    entetes: entetesAuthentifies,
    siPlage: true,
    renouveler: renouvelerJetons,
  });

/** L'aperçu commun, avec le nom et le poids montrés avant le téléchargement. */
export const routeApercuRendu = (id, jalon, r) => ({
  pathname: '/apercu',
  params: {
    source: SOURCE_RENDU,
    id: String(id),
    jalon: String(jalon),
    rendu: String(r.id),
    titre: r.fichier?.nom ?? '',
    nom: r.fichier?.nom ?? '',
    mime: r.fichier?.type_mime ?? '',
    taille: String(r.fichier?.taille ?? ''),
  },
});
