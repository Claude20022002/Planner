import { createHmac, timingSafeEqual } from "node:crypto";
import { ErreurMetier } from "../planning/enseignements.js";
import { serialiserCanonique } from "../../../shared/documents.js";

/**
 * Sceau du contenu d'un document délivré (DOC-01, plan § 4.4, Q7) : HMAC-SHA-256 d'une sérialisation
 * canonique (clés ordonnées, UTF-8), rendu sous la forme « version:hex ». La clé ne vit qu'hors de
 * la base : qui écrit dans la base sans la clé ne peut pas refaire le sceau, et la vérification
 * répond alors « altéré ».
 *
 * Configuration : DOCUMENTS_CLE_HMAC, au format des clés MOB-08 (identifiant:64 hexadécimaux, la clé
 * active en premier, les anciennes conservées le temps d'une rotation). Sans elle, la clé se dérive
 * du secret de session (JWT_SECRET) : une installation neuve fonctionne sans réglage, et la valeur
 * dédiée reste la règle en production. Une clé de version inconnue ne valide aucun sceau.
 */

const FORME_CLE = /^[\w-]{1,24}:[0-9a-f]{64}$/;
const USAGE = "documents-v1";

const cleDerivee = () => {
    const secret = process.env.JWT_SECRET;
    if (!secret) throw new ErreurMetier("Les documents vérifiables ne sont pas configurés sur ce serveur", 503, "SCEAU_INDISPONIBLE");
    return createHmac("sha256", secret).update("planner-documents-v1").digest();
};

const cles = () => {
    const texte = process.env.DOCUMENTS_CLE_HMAC ?? "";
    const entrees = texte ? texte.split(",") : [];
    const versions = entrees.map((entree) => entree.split(":")[0]);
    if (entrees.some((entree) => !FORME_CLE.test(entree)) || new Set(versions).size !== entrees.length) {
        throw new ErreurMetier("La configuration du sceau des documents est illisible", 503, "SCEAU_INDISPONIBLE");
    }
    if (!entrees.length) return new Map([["socle", cleDerivee()]]);
    return new Map(entrees.map((entree) => {
        const [version, secret] = entree.split(":");
        return [version, Buffer.from(secret, "hex")];
    }));
};

const mac = (secret, contenu) => createHmac("sha256", secret).update(USAGE).update("\0").update(serialiserCanonique(contenu)).digest("hex");

/** Scelle un contenu figé avec la clé active. */
export const sceller = (contenu) => {
    const [version, secret] = cles().entries().next().value;
    return `${version}:${mac(secret, contenu)}`;
};

/** Vrai si le sceau correspond au contenu, avec la clé de sa version (rotation comprise). */
export const sceauValide = (contenu, empreinte) => {
    if (typeof empreinte !== "string" || !/^[\w-]{1,24}:[0-9a-f]{64}$/.test(empreinte)) return false;
    const [version, hex] = empreinte.split(":");
    const secret = cles().get(version);
    if (!secret) return false;
    const attendu = Buffer.from(mac(secret, contenu), "hex");
    const recu = Buffer.from(hex, "hex");
    return attendu.length === recu.length && timingSafeEqual(attendu, recu);
};
