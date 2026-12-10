import { Asset } from 'expo-asset';
import { File } from 'expo-file-system';

/**
 * pdf.js (lecteur de PDF sur Android), embarqué dans l'application : rien n'est téléchargé.
 * Les deux fichiers (assets/pdfjs/, copiés par `npm run pdfjs`) sont lus une fois, au premier
 * PDF, puis gardés en mémoire. Après un échec, la lecture suivante réessaie.
 */

const BIBLIOTHEQUE = require('../../assets/pdfjs/pdf.min.pdfjs');
const TRAVAILLEUR = require('../../assets/pdfjs/pdf.worker.min.pdfjs');

let chargement = null;

const lire = async (module) => {
    const [ressource] = await Asset.loadAsync(module);
    if (!ressource.localUri) throw new Error('pdf.js indisponible');
    return new File(ressource.localUri).text();
};

/** Rend { bibliotheque, travailleur } : le texte des deux fichiers de pdf.js. */
export const chargerPdfJs = () => {
    if (!chargement) {
        chargement = Promise.all([lire(BIBLIOTHEQUE), lire(TRAVAILLEUR)])
            .then(([bibliotheque, travailleur]) => ({ bibliotheque, travailleur }))
            .catch((erreur) => {
                chargement = null;
                throw erreur;
            });
    }
    return chargement;
};
