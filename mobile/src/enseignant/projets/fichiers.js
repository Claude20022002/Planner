// Rôle : livrable d'un étudiant lu par l'encadrant (MOB-23, lot 4) : jamais dans le navigateur ; téléchargé avec la session par le moteur de reprise (plages servies) dans le dossier isolé de l'aperçu, puis lu dans l'aperçu commun, source « projet-rendu ».
import { File } from 'expo-file-system';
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

/** Le morceau `.part` et sa fiche de reprise : rien d'un tiers ne reste à moitié sur le téléphone. */
const effacerMorceaux = (doc) => {
  for (const nom of [`${doc.id}.part`, `${doc.id}.reprise.json`]) {
    try {
      const f = new File(doc.dossier(), nom);
      if (f.exists) f.delete();
    } catch {
      // hors session ou déjà effacé
    }
  }
};

/** Téléchargement par morceaux avec la session ; le morceau et sa fiche sont effacés à la fin, réussite ou non. */
export const telechargerRendu = (id, jalon, rendu, taille, mime, surProgression) => {
  const doc = docRendu(id, jalon, rendu, taille, mime);
  const cours = telecharger(doc, async () => adresse(id, jalon, rendu), surProgression, {
    entetes: entetesAuthentifies,
    siPlage: true,
    renouveler: renouvelerJetons,
  });
  return { ...cours, promesse: cours.promesse.finally(() => effacerMorceaux(doc)) };
};

/** Un rendu de type lien s'ouvre dans le navigateur seulement pour une adresse https, même en développement. */
export const lienOuvrable = (url) => typeof url === 'string' && /^https:\/\/[^\s/]+/i.test(url.trim());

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
