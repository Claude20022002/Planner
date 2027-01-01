// Rôle : les copies que les sélecteurs de fichiers et de photos laissent dans le cache de l'application : effacées dès qu'elles ne servent plus, et toutes à la déconnexion.
import { useEffect, useState } from 'react';
import { Directory, File, Paths } from 'expo-file-system';

/** Dossiers où les modules d'Expo posent leurs copies : document choisi, photo choisie ou prise, photo réduite. */
export const DOSSIERS_SELECTEURS = ['DocumentPicker', 'ImagePicker', 'ImageManipulator'];

/** Efface une copie du cache. Jamais un fichier hors du cache de l'application (la photothèque de la personne est intacte). */
export const effacerCopie = (uri) => {
  try {
    if (typeof uri !== 'string' || !uri.startsWith(Paths.cache.uri)) return;
    const fichier = new File(uri);
    if (fichier.exists) fichier.delete();
  } catch {
    // Le cache est vidé par le système : rien de plus à faire
  }
};

/** Déconnexion : tout ce que les sélecteurs ont laissé, quel que soit l'écran. */
export const viderSelecteurs = () => {
  for (const fermer of gardesLots) fermer();
  if (lecturesLots.size) return Promise.allSettled([...lecturesLots]).then(viderSelecteurs);
  for (const nom of DOSSIERS_SELECTEURS) {
    try {
      const dossier = new Directory(Paths.cache, nom);
      if (dossier.exists) dossier.delete();
    } catch {
      // déjà absent
    }
  }
};

/** Une copie à la fois. Pendant un envoi, rien ne s'efface : ce qui ne sert plus attend sa fin, réussie ou non. */
const creerGarde = () => {
  let gardee = null;
  let envois = 0;
  const enAttente = new Set();
  return {
    /** Le fichier que l'écran garde maintenant ; null : aucun. */
    garder: (uri) => {
      const avant = gardee;
      gardee = uri ?? null;
      if (!avant || avant === gardee) return;
      if (envois) enAttente.add(avant);
      else effacerCopie(avant);
    },
    /** Entoure l'envoi entier, de la création à la dernière lecture du fichier ; rend ce que rend `envoi`. */
    pendant: async (envoi) => {
      envois += 1;
      try {
        return await envoi();
      } finally {
        envois -= 1;
        if (!envois) {
          enAttente.forEach(effacerCopie);
          enAttente.clear();
        }
      }
    },
  };
};

/** La garde propre à un écran : `{ garder(uri), pendant(envoi) }`. Fermer l'écran lâche sa copie, et seulement la sienne. */
export const useGardeCopie = () => {
  const [garde] = useState(creerGarde);
  useEffect(() => () => garde.garder(null), [garde]);
  return garde;
};

/**
 * Le fichier choisi par un écran : sa copie part quand il est remplacé ou retiré, et quand l'écran se ferme.
 * Rend `pendant(envoi)`, à poser autour de l'envoi : fermer l'écran pendant ce temps n'efface la copie qu'à la fin.
 */
export const useCopieTemporaire = (uri) => {
  const garde = useGardeCopie();
  useEffect(() => { garde.garder(uri); }, [garde, uri]);
  return garde.pendant;
};

const gardesLots = new Set();
const lecturesLots = new Set();

const effacerCopieLot = (uri) => {
  if (uri?.startsWith('blob:')) URL.revokeObjectURL?.(uri);
  else effacerCopie(uri);
};

/** Un lot libère chaque copie séparément. Le vidage des sélecteurs attend les lectures actives. */
export const creerGardeLotCopies = (arreter) => {
  const gardees = new Set();
  const lectures = new Map();
  let ferme = false;

  const retirer = (uri) => {
    gardees.delete(uri);
    if (!lectures.has(uri)) effacerCopieLot(uri);
  };

  const fermer = () => {
    if (ferme) return;
    ferme = true;
    gardesLots.delete(fermer);
    arreter();
    gardees.forEach(retirer);
  };

  gardesLots.add(fermer);
  return {
    get ferme() { return ferme; },
    garder: (uri) => {
      if (ferme) retirer(uri);
      else gardees.add(uri);
    },
    retirer,
    fermer,
    pendant: async (uri, envoi) => {
      const lecture = Promise.resolve().then(envoi);
      lectures.set(uri, lecture);
      lecturesLots.add(lecture);
      try {
        return await lecture;
      } finally {
        lectures.delete(uri);
        lecturesLots.delete(lecture);
        if (!gardees.has(uri)) effacerCopieLot(uri);
      }
    },
  };
};
