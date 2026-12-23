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
 * active en premier, les anciennes conservées le temps d'une rotation). En production elle est
 * obligatoire : le serveur refuse de démarrer sans elle (verifierCleSceau) et le sceau répond 503,
 * pour que la clé de session ne signe jamais un diplôme. Hors production, elle se dérive du secret
 * de session (JWT_SECRET) afin qu'une installation de développement fonctionne sans réglage. Une
 * clé de version inconnue ne valide aucun sceau.
 */

const FORME_CLE = /^[\w-]{1,24}:[0-9a-f]{64}$/;
const USAGE = "documents-v1";

/** La production exige la clé dédiée : aucun repli sur le secret de session. */
const enProduction = () => process.env.NODE_ENV === "production";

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
    if (!entrees.length) {
        if (enProduction()) {
            throw new ErreurMetier("Les documents vérifiables ne sont pas configurés sur ce serveur", 503, "SCEAU_INDISPONIBLE");
        }
        return new Map([["socle", cleDerivee()]]);
    }
    return new Map(entrees.map((entree) => {
        const [version, secret] = entree.split(":");
        return [version, Buffer.from(secret, "hex")];
    }));
};

/**
 * Contrôle de démarrage : en production, la clé dédiée est obligatoire et lisible, faute de quoi le
 * serveur refuse de démarrer. Hors production (développement, test), il ne fait rien : le repli
 * dérivé de JWT_SECRET reste permis.
 */
export const verifierCleSceau = () => {
    if (!enProduction()) return;
    if (!(process.env.DOCUMENTS_CLE_HMAC ?? "").trim()) {
        throw new Error("DOCUMENTS_CLE_HMAC manque : le sceau des documents exige une clé dédiée en production (format version:64 hexadécimaux).");
    }
    try {
        cles();
    } catch {
        throw new Error("DOCUMENTS_CLE_HMAC est illisible : format version:64 hexadécimaux, versions distinctes, séparées par des virgules.");
    }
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
