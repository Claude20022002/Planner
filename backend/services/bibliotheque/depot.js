import { TYPES_DOCUMENT } from "../../models/bibliotheque.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { enregistrerDocument } from "./documents.js";
import { documentParUid, vueDe } from "./visibilite.js";

/**
 * Dépôt d'un document dans la Bibliothèque (BIB-06, contrat docs/api/bibliotheque.md, § 7) : les
 * champs reçus en chaîne de requête sont contrôlés ici pour que l'appelant reçoive un 400 lisible,
 * puis documents.js vérifie le fichier, le dépose et écrit la ligne. La portée est toujours
 * « ecole » : un dépôt de classe passe par l'espace de cours (BIB-07).
 */

const TITRE_MAX = 200;
const DESCRIPTION_MAX = 2000;
const ANNEE_MIN = 2000;
const ANNEE_MAX = 2100;

const texte = (valeur) => (typeof valeur === "string" ? valeur.trim() : "");

const entierFacultatif = (valeur, message) => {
    if (valeur === undefined || valeur === null || valeur === "") return null;
    const nombre = Number(valeur);
    if (!Number.isInteger(nombre)) throw new ErreurMetier(message, 400);
    return nombre;
};

/** Champs du dépôt vérifiés, tels que documents.js les attend. */
const champsVerifies = ({ titre, type, id_cours: idCours, description, annee_concernee: annee }) => {
    const titreSur = texte(titre);
    if (!titreSur) throw new ErreurMetier("Le titre est obligatoire", 400);
    if (titreSur.length > TITRE_MAX) throw new ErreurMetier(`Le titre fait ${TITRE_MAX} caractères au plus`, 400);
    if (!TYPES_DOCUMENT.includes(type)) throw new ErreurMetier(`Type de document : ${TYPES_DOCUMENT.join(", ")}`, 400);
    const cours = entierFacultatif(idCours, "Le cours : un numéro de cours de l'école");
    if (!cours || cours < 1) throw new ErreurMetier("Choisissez un cours de l'école", 400);
    const descriptionSur = texte(description);
    if (descriptionSur.length > DESCRIPTION_MAX) throw new ErreurMetier(`La description fait ${DESCRIPTION_MAX} caractères au plus`, 400);
    const anneeSur = entierFacultatif(annee, `L'année concernée : un entier de ${ANNEE_MIN} à ${ANNEE_MAX}`);
    if (anneeSur !== null && (anneeSur < ANNEE_MIN || anneeSur > ANNEE_MAX)) throw new ErreurMetier(`L'année concernée : un entier de ${ANNEE_MIN} à ${ANNEE_MAX}`, 400);
    return { id_cours: cours, type, titre: titreSur, description: descriptionSur || null, annee_concernee: anneeSur };
};

/**
 * Dépose un document et rend sa vue : 201 côté route. `type_mime` vient de l'en-tête Content-Type,
 * `nom` du nom d'origine, `champs` de la chaîne de requête.
 */
export const deposerDocument = async (auteur, { contenu, type_mime: typeMime, nom, champs = {} }) => {
    const donnees = champsVerifies(champs);
    const document = await enregistrerDocument(auteur, { contenu, type: typeMime, nom }, donnees);
    return vueDe(await documentParUid(document.uid), auteur);
};
