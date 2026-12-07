import { DocumentBibliotheque } from "../../models/index.js";
import { createPaginationResponse } from "../../utils/paginationHelper.js";
import { lienTelechargement, supprimerDocument } from "./documents.js";
import { conditions, filiere, ordre, pages } from "./filtres.js";
import { documentLisible, inclusions, introuvable, mesNotes, presenter, vueDe } from "./visibilite.js";

/**
 * Lecture de la Bibliothèque (BIB-06, contrat docs/api/bibliotheque.md, § 5, 6, 8, 9 et 12) : la
 * liste filtrée, le détail, ses propres dépôts, le lien de téléchargement et le retrait. Seuls les
 * documents publiés de l'école sont listés ; un document en attente ne se lit que par son auteur ou
 * un modérateur, et se retire par son auteur ou l'administration.
 */

/** La liste de l'école : documents publiés seulement, filtres et tri du contrat. */
export const listerDocuments = async (user, filtres = {}) => {
    const { page, limit, offset } = pages(filtres);
    const idFiliere = filiere(filtres);
    const { rows, count } = await DocumentBibliotheque.findAndCountAll({
        // Le statut est imposé : `?statut=` ne doit pas ouvrir les dépôts en attente
        where: { ...conditions(filtres), statut: "publie" },
        include: inclusions({ id_filiere: idFiliere }),
        order: ordre(filtres.tri),
        limit,
        offset,
        subQuery: false,
        distinct: true,
    });
    const notes = await mesNotes(user, rows);
    return createPaginationResponse(rows.map((document) => presenter(document, user, notes.get(document.id_document) ?? null)), count, page, limit);
};

/** Ses propres dépôts, tous statuts, du plus récent au plus ancien. */
export const mesDepots = async (user, filtres = {}) => {
    const { page, limit, offset } = pages(filtres);
    const idFiliere = filiere(filtres);
    const { rows, count } = await DocumentBibliotheque.findAndCountAll({
        where: { ...conditions(filtres), id_user_auteur: user.id_user },
        include: inclusions({ id_filiere: idFiliere }),
        order: ordre(filtres.tri),
        limit,
        offset,
        subQuery: false,
        distinct: true,
    });
    const notes = await mesNotes(user, rows);
    return createPaginationResponse(rows.map((document) => presenter(document, user, notes.get(document.id_document) ?? null)), count, page, limit);
};

export const detailDocument = async (user, uid) => vueDe(await documentLisible(user, uid), user);

/**
 * Lien signé du fichier (5 minutes) avec le poids et l'empreinte : l'écran affiche le poids avant,
 * et vérifie l'empreinte après une reprise (contrat § 12).
 */
export const lienDeTelechargement = async (user, uid) => {
    const document = await documentLisible(user, uid);
    const lien = await lienTelechargement(document, user);
    return { ...lien, empreinte_sha256: document.empreinte_sha256 };
};

/** Retrait définitif : l'auteur, ou l'administration ; pour tout autre compte, 404. */
export const retirerDocument = async (user, uid) => {
    const document = await documentLisible(user, uid);
    if (user.role !== "admin" && document.id_user_auteur !== user.id_user) throw introuvable();
    await supprimerDocument(document);
};
