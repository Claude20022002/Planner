import { Cours, DocumentBibliotheque, Filiere, NoteDocument, Users } from "../../models/index.js";
import { FORME_UID } from "../../models/bibliotheque.js";
import { ErreurMetier } from "../planning/enseignements.js";

/**
 * Qui voit quoi dans la Bibliothèque (BIB-06, contrat docs/api/bibliotheque.md, § 2 et § 4) : les
 * droits de lecture, l'erreur unique d'un document introuvable, les inclusions et la vue que toutes
 * les routes rendent. Un document que le compte ne peut pas lire répond 404, comme celui d'une autre
 * école : un 403 dirait qu'il existe. Seule la portée « ecole » entre ici ; celle d'une classe passe
 * par l'espace de cours (BIB-07).
 */

export const estModerateur = (user) => user?.role === "admin" || user?.role === "enseignant";

export const introuvable = () => new ErreurMetier("Document introuvable", 404);

/** Le cours, sa filière et l'auteur ; `id_filiere` ajoute le filtre de la liste. */
export const inclusions = ({ id_filiere: idFiliere = null } = {}) => [
    {
        model: Cours,
        as: "cours",
        attributes: ["id_cours", "code_cours", "nom_cours", "id_filiere"],
        required: idFiliere !== null,
        where: idFiliere === null ? undefined : { id_filiere: idFiliere },
        include: [{ model: Filiere, as: "filiere", attributes: ["nom_filiere"] }],
    },
    { model: Users, as: "auteur", attributes: ["id_user", "nom", "prenom"] },
];

/** Vrai si le compte peut lire le document : publié, ou le sien, ou modérateur. */
export const lisible = (user, document) =>
    document.portee === "ecole" && (document.statut === "publie" || estModerateur(user) || document.id_user_auteur === user?.id_user);

/** Le document de l'école courante ; null si l'uid est mal formé ou inconnu d'elle. */
export const documentParUid = (uid, filtre = {}) =>
    typeof uid === "string" && FORME_UID.test(uid) ? DocumentBibliotheque.findOne({ where: { uid }, include: inclusions(filtre) }) : Promise.resolve(null);

/** Le document lisible par ce compte, ou l'erreur 404 commune. */
export const documentLisible = async (user, uid) => {
    const document = await documentParUid(uid);
    if (!document || !lisible(user, document)) throw introuvable();
    return document;
};

/** Les notes du compte sur ces documents, par `id_document` : une seule requête pour une page. */
export const mesNotes = async (user, documents) => {
    const ids = documents.map((document) => document.id_document);
    if (!user?.id_user || !ids.length) return new Map();
    const notes = await NoteDocument.findAll({ where: { id_user: user.id_user, id_document: ids }, attributes: ["id_document", "note"], raw: true });
    return new Map(notes.map((ligne) => [ligne.id_document, ligne.note]));
};

/** La vue du contrat (§ 4), la même sur toutes les routes. */
export const presenter = (document, user, maNote = null) => ({
    uid: document.uid,
    titre: document.titre,
    description: document.description,
    type: document.type,
    annee_concernee: document.annee_concernee,
    statut: document.statut,
    portee: document.portee,
    cours: document.cours
        ? {
              id_cours: document.cours.id_cours,
              code_cours: document.cours.code_cours,
              nom_cours: document.cours.nom_cours,
              id_filiere: document.cours.id_filiere,
              nom_filiere: document.cours.filiere?.nom_filiere ?? null,
          }
        : null,
    auteur: document.auteur ? { id_user: document.auteur.id_user, nom: document.auteur.nom, prenom: document.auteur.prenom } : null,
    fichier: { nom: document.nom_fichier, type_mime: document.type_mime, taille: document.taille, empreinte_sha256: document.empreinte_sha256 },
    note: { moyenne: Number(document.note_moyenne ?? 0), nombre: document.nombre_notes ?? 0, ma_note: maNote ?? null },
    telechargements: document.telechargements ?? 0,
    mine: Boolean(user && document.id_user_auteur === user.id_user),
    depose_le: document.createdAt,
    modifie_le: document.updatedAt,
    modere_le: document.modere_le ?? null,
    motif_refus: document.motif_refus ?? null,
});

/** La vue d'un document, la note du compte comprise. */
export const vueDe = async (document, user) => presenter(document, user, (await mesNotes(user, [document])).get(document.id_document) ?? null);
