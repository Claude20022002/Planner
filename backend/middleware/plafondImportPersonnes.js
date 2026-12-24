// Contrôle le lot d'import avant de transmettre ses lignes au contrôleur.
import { repondreErreur } from "../utils/erreurs.js";

const LIMITE = 1000;

export const plafondImportPersonnes = (champ) => (req, res, next) => {
    const lignes = req.body?.[champ];
    if (!Array.isArray(lignes) || lignes.length === 0) {
        return repondreErreur(res, 400, "Données invalides", {
            donnees: { error: `Un tableau d'${champ} est requis` },
        });
    }
    if (lignes.length > LIMITE) {
        return repondreErreur(res, 400, "Vous pouvez importer jusqu'à 1 000 lignes à la fois. Divisez le fichier, puis importez chaque partie séparément.", {
            code: "IMPORT_TROP_DE_LIGNES",
            donnees: { limite: LIMITE },
        });
    }
    return next();
};
