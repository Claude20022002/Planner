/** Supports de cours sur la Bibliothèque interne : chemin natif de BIB-07a. */
import { DocumentBibliotheque, Cours, Groupe, SectionCours, SupportCours } from "../../models/index.js";
import { enTransaction } from "../../models/acces.js";
import { FORME_UID } from "../../models/bibliotheque.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { enregistrerDocument } from "../bibliotheque/documents.js";
import { conditions } from "../bibliotheque/filtres.js";
import { lienSigne, supprimerObjet } from "../bibliotheque/stockage.js";
import { TITRE_GENERAL } from "./sections.js";

/**
 * Chemin natif des supports de cours (plan docs/conception/bibliotheque/bib-07-cours-service-interne.md,
 * § 4) : le fichier d'une classe est un document de la Bibliothèque de portée « classe », rangé sous
 * le préfixe de l'école ; le support garde son `uid`. Tout se lit dans la base de l'école du contexte
 * (D-01) et rien ne part vers StudyLib. Les droits de la classe sont vérifiés par l'appelant
 * (supports.js) ; ici, les règles propres au document et les transactions.
 */

const CHEMINS = { "": "studylib", studylib: "studylib", bibliotheque: "bibliotheque" };

/**
 * Chemin de stockage des supports, réglé pour l'installation (SUPPORTS_COURS_STOCKAGE) : StudyLib
 * par défaut. Une valeur inconnue répond 503 : mieux vaut refuser que deviner où sont les fichiers.
 */
export const cheminStockageCours = () => {
    const chemin = CHEMINS[String(process.env.SUPPORTS_COURS_STOCKAGE ?? "").trim()];
    if (!chemin) throw new ErreurMetier("Le stockage des supports de cours est mal réglé sur ce serveur", 503);
    return chemin;
};

export const stockageNatif = () => cheminStockageCours() === "bibliotheque";

const introuvable = () => new ErreurMetier("Document introuvable", 404);

/** Le document de l'école qui porte cet uid, verrouillé jusqu'à la fin de la transaction. */
const documentVerrouille = (uid, transaction) =>
    typeof uid === "string" && FORME_UID.test(uid)
        ? DocumentBibliotheque.findOne({ where: { uid }, transaction, lock: transaction.LOCK.UPDATE })
        : Promise.resolve(null);

/**
 * Section qui reçoit le support : celle choisie, ou la première de la classe, « Général » créée au
 * besoin. Le groupe est verrouillé d'abord : deux premiers dépôts simultanés ne créent qu'une section.
 */
const sectionDuSupport = async (user, { section, cours, groupe }, transaction) => {
    if (section) return section;
    await Groupe.findByPk(groupe.id_groupe, { attributes: ["id_groupe"], transaction, lock: transaction.LOCK.UPDATE });
    const where = { id_cours: cours.id_cours, id_groupe: groupe.id_groupe };
    const premiere = await SectionCours.findOne({ where, order: [["ordre", "ASC"]], transaction, lock: transaction.LOCK.UPDATE });
    return premiere ?? SectionCours.create({ ...where, titre: TITRE_GENERAL, ordre: 0, id_user_auteur: user.id_user }, { transaction });
};

const creerSupport = async (user, section, champs, transaction) => {
    const ordre = ((await SupportCours.max("ordre", { where: { id_section: section.id_section }, transaction })) ?? -1) + 1;
    return SupportCours.create({ ...champs, type: "document", id_section: section.id_section, ordre, id_user_auteur: user.id_user }, { transaction });
};

/**
 * Dépôt d'un fichier de classe : le fichier est vérifié et écrit (enregistrerDocument), puis le
 * document et son support sont créés dans une seule transaction. Le cours du document est celui de
 * la classe, jamais une donnée du client.
 */
export const deposerNatif = async (user, cible, { titre, fichier }) => {
    let support;
    await enregistrerDocument(user, fichier, { id_cours: cible.cours.id_cours, type: "cours", titre, portee: "classe" }, {
        ensuite: async (document, transaction) => {
            const section = await sectionDuSupport(user, cible, transaction);
            support = await creerSupport(user, section, {
                titre, id_document: document.uid, type_mime: document.type_mime, taille: document.taille, visible: cible.visible,
            }, transaction);
        },
    });
    return support;
};

/**
 * Le document d'un support et son lien signé de 5 minutes. Un document de classe doit être du cours
 * et la modération ne doit pas l'avoir refusé. Un document de la Bibliothèque doit être encore publié.
 * Le service répond 404 avant de signer si ces conditions échouent. L'appelant suit les ouvertures.
 */
export const lienNatif = async (support) => {
    const document = typeof support.id_document === "string" && FORME_UID.test(support.id_document)
        ? await DocumentBibliotheque.findOne({ where: { uid: support.id_document } })
        : null;
    const valable = document && document.statut !== "refuse" && (
        document.portee === "classe" ? document.id_cours === support.section.id_cours : document.statut === "publie"
    );
    if (!valable) throw introuvable();
    return { url: await lienSigne(document.cle_fichier, { nom: document.nom_fichier, type_mime: document.type_mime }), taille: document.taille };
};

/** Recherche à épingler : 20 documents publiés de la Bibliothèque de l'école au plus, vue du site. */
export const chercherNatif = async (texte) => {
    const documents = await DocumentBibliotheque.findAll({
        where: { ...conditions({ q: texte }), statut: "publie" },
        include: [{ model: Cours, as: "cours", attributes: ["code_cours"] }],
        order: [["createdAt", "DESC"], ["id_document", "DESC"]],
        limit: 20,
    });
    return documents.map((d) => ({ id: d.uid, titre: d.titre, type: d.type, type_mime: d.type_mime, module: d.cours ? { code: d.cours.code_cours } : null }));
};

/** Épingle un document publié de la Bibliothèque : la ligne est verrouillée contre un retrait simultané. */
export const epinglerNatif = (user, cible, { id_document: uid, titre }) =>
    enTransaction(async (transaction) => {
        const document = await documentVerrouille(String(uid ?? ""), transaction);
        if (!document || document.portee !== "ecole") throw introuvable();
        if (document.statut !== "publie") throw new ErreurMetier("Seul un document publié dans la Bibliothèque s'épingle", 400);
        const section = await sectionDuSupport(user, cible, transaction);
        return creerSupport(user, section, { titre: titre || document.titre, id_document: document.uid, type_mime: document.type_mime, taille: document.taille, dans_bibliotheque: true }, transaction);
    });

/** Publie un document de classe dans la Bibliothèque : le même fichier, et tous ses supports suivent. */
export const publierNatif = (support) =>
    enTransaction(async (transaction) => {
        const document = await documentVerrouille(support.id_document, transaction);
        if (!document) throw introuvable();
        if (document.portee !== "ecole") await document.update({ portee: "ecole" }, { transaction });
        await SupportCours.update({ dans_bibliotheque: true }, { where: { type: "document", id_document: document.uid }, transaction });
    });

/**
 * Retire un support. Le fichier d'une classe part avec son dernier support ; un document de la
 * Bibliothèque reste. Si le stockage refuse l'effacement, rien n'est retiré.
 */
export const retirerNatif = (support) =>
    enTransaction(async (transaction) => {
        const document = support.type === "document" ? await documentVerrouille(support.id_document, transaction) : null;
        await SupportCours.destroy({ where: { id_support: support.id_support }, transaction });
        if (!document || support.dans_bibliotheque || document.portee !== "classe") return;
        if (await SupportCours.count({ where: { type: "document", id_document: document.uid }, transaction })) return;
        await DocumentBibliotheque.destroy({ where: { id_document: document.id_document }, transaction });
        await supprimerObjet(document.cle_fichier);
    });
