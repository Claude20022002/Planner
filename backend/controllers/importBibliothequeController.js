import { importerArchive } from "../services/bibliotheque/import/importer.js";
import { planification } from "../utils/erreursPlanning.js";

/** « 1 200 documents », « 42 documents » — l'accord du message rendu par l'import. */
const accorder = (nombre, singulier, pluriel) => `${nombre} ${nombre > 1 ? pluriel : singulier}`;

/** Le message de la réponse (§ 6.1) : « Import terminé : 42 documents ajoutés, 3 déjà présents, 5 refusés ». */
export const messageImport = ({ crees, deja_presents: dejaPresents, refus }) =>
    `Import terminé : ${accorder(crees, "document ajouté", "documents ajoutés")}, ` +
    `${accorder(dejaPresents, "déjà présent", "déjà présents")}, ${accorder(refus.length, "refusé", "refusés")}`;

/**
 * POST /api/bibliotheque/import — la réponse et ses messages, rien de plus : l'archive a déjà été
 * lue en corps brut par la route, et le service d'import fait le reste.
 */
export const importerBibliotheque = planification(async (req, res) => {
    const resultat = await importerArchive(req.body, { type: req.query.type, annee: req.query.annee }, req.user);
    res.json({ message: messageImport(resultat), ...resultat });
});
