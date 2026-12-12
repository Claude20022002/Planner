import { ErreurApi } from '../api/client';

/**
 * Lecture d'un fichier du téléphone avant son envoi (recette VSC-03a, D-1). `fetch` sur une adresse `file://`
 * ne lève pas d'erreur quand le fichier est introuvable : il rend un 404 dont le corps est le texte « File
 * not found ». Sous Expo Go, le dossier de cache contient des « % » que l'adresse encode une seconde fois, et
 * la lecture échoue ainsi. Ce corps de 14 octets partait comme un justificatif.
 *
 * Le fichier n'est rendu que si la réponse est en succès ET que sa taille est celle du fichier choisi. Une
 * première lecture en échec est reprise une fois avec l'adresse décodée. Sinon : erreur `LECTURE`, avant tout envoi.
 */
export const lireFichierLocal = async (uri, octets) => {
  const adresses = [uri];
  try {
    const decodee = decodeURI(uri);
    if (decodee !== uri) adresses.push(decodee);
  } catch {
    // Adresse mal encodée : seule la première lecture est tentée
  }
  for (const adresse of adresses) {
    try {
      const reponse = await fetch(adresse);
      if (!reponse.ok) continue;
      const contenu = await reponse.blob();
      if (contenu.size > 0 && contenu.size === octets) return contenu;
    } catch {
      // Lecture impossible : on passe à l'adresse suivante
    }
  }
  throw new ErreurApi(0, 'Fichier illisible', 'LECTURE');
};
