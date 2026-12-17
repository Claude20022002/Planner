// Pièces VSC-15 : même portée que la fiche et remplacement atomique sous le verrou du projet.
import { FichierProjetFiliere } from "../../models/index.js";
import { metadonneesPieceJointe, preparerPieceJointe } from "../../utils/piecesJointesPrivees.js";
import { avecProjetGere, avecProjetVisible, consignerProjet } from "./projetsFiliere.js";
import { projetAbsent } from "./reglesProjetsFiliere.js";

export const lireFichierProjet = (user, id_projet, rang) => avecProjetVisible(user, id_projet, async (_projet, _gerable, transaction) => {
    const fichier = await FichierProjetFiliere.findOne({ where: { id_projet, rang }, transaction });
    if (!fichier) throw projetAbsent();
    return fichier;
});

export const deposerFichierProjet = (user, id_projet, rang, depot, contexte) => avecProjetGere(user, id_projet, async (_projet, transaction) => {
    const fichier = preparerPieceJointe(depot);
    await FichierProjetFiliere.upsert({ id_projet, rang, ...fichier }, { transaction });
    await consignerProjet(contexte, "projet_filiere_fichier_depose", user, id_projet, transaction, { rang });
    return metadonneesPieceJointe({ rang, ...fichier });
});

export const retirerFichierProjet = (user, id_projet, rang, contexte) => avecProjetGere(user, id_projet, async (_projet, transaction) => {
    const retire = await FichierProjetFiliere.destroy({ where: { id_projet, rang }, transaction });
    if (retire) await consignerProjet(contexte, "projet_filiere_fichier_retire", user, id_projet, transaction, { rang });
});
