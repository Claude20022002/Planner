import { GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { contexteCourant } from "../../contexte/etablissement.js";
import { ErreurMetier } from "../planning/enseignements.js";

/**
 * Archive des documents délivrés dans MinIO (DOC-02, plan Q8 et Q9) : le seul fichier DOC qui parle
 * à S3. Même configuration et mêmes garde-fous que services/bibliotheque/stockage.js (seau privé,
 * client gardé tant que la configuration ne change pas, envoi remplaçable dans les tests), mais un
 * domaine à part : un diplôme n'est pas une ressource pédagogique du catalogue de la Bibliothèque,
 * et chaque papier est rangé sous « ecoles/<école>/documents-delivres/<id_document>/document.html ».
 * Aucune clé ne vient du client ; toute clé hors du préfixe de l'école courante est refusée comme
 * introuvable. Sans configuration, le stockage répond 503 sans rien tenter (échec fermé) : c'est à
 * l'appelant de décider si l'absence d'archive bloque l'action (délivrance : non ; réarchivage : oui).
 */

export const DOMAINE = "documents-delivres";
export const NOM_OBJET = "document.html";
export const TYPE_ARCHIVE = "text/html; charset=utf-8";

const FORME_ECOLE = /^[a-z0-9][a-z0-9-]{0,62}$/;
const FORME_RESTE = new RegExp(`^\\d{1,10}/${NOM_OBJET.replace(".", "\\.")}$`);

const lireConfiguration = () => {
    const { S3_ENDPOINT, S3_ADRESSE_PUBLIQUE, S3_REGION, S3_SEAU, S3_CLE_ACCES, S3_CLE_SECRETE } = process.env;
    if (!S3_ENDPOINT || !S3_CLE_ACCES || !S3_CLE_SECRETE) return null;
    return {
        interne: S3_ENDPOINT,
        publique: S3_ADRESSE_PUBLIQUE || S3_ENDPOINT,
        region: S3_REGION || "us-east-1",
        seau: S3_SEAU || "planner",
        identifiants: { accessKeyId: S3_CLE_ACCES, secretAccessKey: S3_CLE_SECRETE },
    };
};

const creerClient = (endpoint, { region, identifiants }) =>
    // forcePathStyle : MinIO sert le seau dans le chemin ; WHEN_REQUIRED : pas de somme de contrôle
    // ajoutée d'office par le SDK (d'anciens MinIO la refusent)
    new S3Client({ endpoint, region, credentials: identifiants, forcePathStyle: true, requestChecksumCalculation: "WHEN_REQUIRED", responseChecksumValidation: "WHEN_REQUIRED" });

// Client gardé tant que la configuration ne change pas
let memoire = { empreinte: null, clients: null };
const clients = () => {
    const config = lireConfiguration();
    if (!config) throw new ErreurMetier("Le stockage des archives n'est pas encore configuré sur ce serveur", 503);
    const empreinte = JSON.stringify(config);
    if (memoire.empreinte !== empreinte) {
        memoire = { empreinte, clients: { seau: config.seau, interne: creerClient(config.interne, config) } };
    }
    return memoire.clients;
};

// Envoi des commandes de dépôt et de lecture ; remplaçable dans les tests
let envoiRemplace = null;
export const definirEnvoiArchiveS3 = (fn) => {
    envoiRemplace = fn ?? null;
};

const envoyer = async (commande) => {
    const { interne } = clients();
    try {
        return await (envoiRemplace ? envoiRemplace(commande) : interne.send(commande));
    } catch {
        throw new ErreurMetier("Le stockage des archives ne répond pas, réessayez dans un instant", 502);
    }
};

/** Préfixe de l'école courante : « ecoles/<nom>/documents-delivres/ » (lève hors contexte, en mode strict). */
const prefixeEcole = () => {
    const { nom } = contexteCourant();
    if (typeof nom !== "string" || !FORME_ECOLE.test(nom)) throw new Error(`Nom d'école invalide pour le stockage : ${nom}`);
    return `ecoles/${nom}/${DOMAINE}/`;
};

/** Clé de l'archive d'un document dans l'école courante : jamais construite depuis une donnée du client. */
export const cleArchive = (idDocument) => {
    const id = Number(idDocument);
    if (!Number.isInteger(id) || id <= 0) throw new Error("Identifiant de document invalide");
    return `${prefixeEcole()}${id}/${NOM_OBJET}`;
};

/** Vrai si la clé désigne l'archive d'un document de l'école courante. */
export const estArchiveDeLEcole = (cle) => {
    const prefixe = prefixeEcole();
    return typeof cle === "string" && cle.startsWith(prefixe) && FORME_RESTE.test(cle.slice(prefixe.length));
};

/**
 * Dépose le HTML figé d'un document et rend sa clé. MinIO contrôle l'empreinte SHA-256 à la
 * réception : une archive altérée en route est refusée. Le dépôt est idempotent (même clé, même
 * contenu) : « archiver à nouveau » réécrit le même objet.
 */
export const deposerArchive = async (idDocument, { contenu, empreinte }) => {
    const cle = cleArchive(idDocument);
    const { seau } = clients();
    await envoyer(
        new PutObjectCommand({
            Bucket: seau,
            Key: cle,
            Body: contenu,
            ContentType: TYPE_ARCHIVE,
            ContentLength: contenu.length,
            ChecksumSHA256: Buffer.from(empreinte, "hex").toString("base64"),
        })
    );
    return cle;
};

/** Relit le HTML archivé d'une clé de l'école courante. */
export const lireArchive = async (cle) => {
    if (!estArchiveDeLEcole(cle)) throw new ErreurMetier("Archive introuvable", 404);
    const { seau } = clients();
    const reponse = await envoyer(new GetObjectCommand({ Bucket: seau, Key: cle }));
    return Buffer.from(await reponse.Body.transformToByteArray()).toString("utf8");
};
