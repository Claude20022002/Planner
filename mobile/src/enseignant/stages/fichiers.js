// Rôle : rapport ou présentation d'un étudiant lu par son référent (MOB-23, lot 3), source « stage-remise » de l'aperçu commun : téléchargé avec la session par le moteur de reprise dans le dossier isolé (école, compte), jamais ouvert dans le navigateur.
import { File } from 'expo-file-system';
import { entetesAuthentifies, renouvelerJetons } from '../../api/client';
import { dossierApercu } from '../../apercu/dossier';
import { apiPlanner } from '../../config';
import { dejaTelecharge, telecharger } from '../../documents/fichiers';

export const SOURCE_REMISE = 'stage-remise';

/** Le rang de l'aperçu porte le type et la version : un rapport remplacé n'ouvre pas l'ancien. */
const RANG = /^(rapport|presentation)-(\d+)$/;

/** Toutes les copies d'une convention commencent ainsi ; le tiret final sépare la 4 de la 42. */
const prefixe = (id) => `stage-${id}-`;

const docRemise = (id, rang, taille, mime) => ({
  id: `${prefixe(id)}${rang}`,
  file_size: Number(taille) || null,
  mime_type: mime || null,
  dossier: dossierApercu,
});

const adresse = (id, rang) => {
  const type = RANG.exec(rang)?.[1];
  if (!type) throw new Error('rang');
  return `${apiPlanner()}/conventions-stage/${encodeURIComponent(id)}/remises/${type}/fichier`;
};

const effacer = (fichier) => {
  try {
    if (fichier.exists) fichier.delete();
  } catch {
    // hors session ou déjà effacé
  }
};

/** La copie déjà gardée, ou null. */
export const remiseGardee = (id, rang, taille, mime) => (RANG.test(rang) ? dejaTelecharge(docRemise(id, rang, taille, mime)) : null);

/** Téléchargement par plages avec la session ; le morceau et sa fiche sont effacés à la fin, réussite ou non. */
export const telechargerRemise = (id, rang, taille, mime, surProgression) => {
  const doc = docRemise(id, rang, taille, mime);
  const cours = telecharger(doc, async () => adresse(id, rang), surProgression, {
    entetes: entetesAuthentifies,
    siPlage: true,
    renouveler: renouvelerJetons,
  });
  const nettoyer = () => {
    try {
      for (const suffixe of ['.part', '.reprise.json']) effacer(new File(doc.dossier(), `${doc.id}${suffixe}`));
    } catch {
      // hors session : la déconnexion a déjà vidé le dossier
    }
  };
  return { ...cours, promesse: cours.promesse.finally(nettoyer) };
};

/** Le stage n'est plus confié, ou ses documents ne sont plus conservés : ses copies partent, et les siennes seulement. */
export const effacerCopiesStage = (id) => {
  try {
    for (const fichier of dossierApercu().list()) {
      if (fichier.name.startsWith(prefixe(id))) effacer(fichier);
    }
  } catch {
    // hors session : rien à effacer
  }
};

/** L'aperçu commun, avec le nom et le poids montrés avant le téléchargement. */
export const routeApercuRemise = (id, remise) => ({
  pathname: '/apercu',
  params: {
    source: SOURCE_REMISE,
    id: String(id),
    rang: `${remise.type}-${remise.version}`,
    titre: remise.fichier.nom,
    nom: remise.fichier.nom,
    mime: remise.fichier.type_mime,
    taille: String(remise.fichier.taille),
  },
});
