import { sceller, sceauValide, verifierCleSceau } from "../../services/documents/empreinte.js";

/**
 * Clé du sceau des documents (DOC-01, Q7) : en production, la clé dédiée est obligatoire — le serveur
 * refuse de démarrer sans elle et le sceau répond 503 — pour que le secret de session ne signe jamais
 * un diplôme. Hors production, le repli dérivé de JWT_SECRET reste permis. Aucune base ici.
 */

const CLE_V1 = `v1:${"a".repeat(64)}`;
const CLE_V2 = `v2:${"b".repeat(64)}`;

/** Joue un essai avec un environnement donné, puis remet le précédent en place. */
const avecEnv = (variables, essai) => {
    const sauve = {};
    for (const [nom, valeur] of Object.entries(variables)) {
        sauve[nom] = process.env[nom];
        if (valeur === undefined) delete process.env[nom];
        else process.env[nom] = valeur;
    }
    try {
        return essai();
    } finally {
        for (const [nom, valeur] of Object.entries(sauve)) {
            if (valeur === undefined) delete process.env[nom];
            else process.env[nom] = valeur;
        }
    }
};

const erreurLevee = (essai) => {
    try {
        essai();
    } catch (erreur) {
        return erreur;
    }
    throw new Error("aucune erreur levée");
};

const CONTENU = { code: "ABCD-EFGH-IJKL", nom: "Amina", moyenne: 14.5, option: null };

describe("sceau des documents, hors production", () => {
    test("sans clé dédiée, il se dérive du secret de session et la vérification passe", () => {
        avecEnv({ NODE_ENV: "test", DOCUMENTS_CLE_HMAC: undefined, JWT_SECRET: "secret-de-session" }, () => {
            const empreinte = sceller(CONTENU);
            expect(empreinte).toMatch(/^socle:[0-9a-f]{64}$/);
            expect(sceauValide(CONTENU, empreinte)).toBe(true);
            expect(sceauValide({ ...CONTENU, moyenne: 20 }, empreinte)).toBe(false);
        });
    });

    test("sans clé dédiée ni secret de session, l'usage répond 503 SCEAU_INDISPONIBLE", () => {
        avecEnv({ NODE_ENV: "test", DOCUMENTS_CLE_HMAC: undefined, JWT_SECRET: undefined }, () => {
            const erreur = erreurLevee(() => sceller(CONTENU));
            expect(erreur.status).toBe(503);
            expect(erreur.code).toBe("SCEAU_INDISPONIBLE");
        });
    });

    test("le contrôle de démarrage ne dit rien : le repli est permis par construction", () => {
        avecEnv({ NODE_ENV: "test", DOCUMENTS_CLE_HMAC: undefined, JWT_SECRET: undefined }, () => {
            expect(() => verifierCleSceau()).not.toThrow();
        });
    });
});

describe("sceau des documents, en production", () => {
    test("sans DOCUMENTS_CLE_HMAC, le serveur refuse de démarrer", () => {
        avecEnv({ NODE_ENV: "production", DOCUMENTS_CLE_HMAC: undefined, JWT_SECRET: "secret-de-session" }, () => {
            const erreur = erreurLevee(() => verifierCleSceau());
            expect(erreur.message).toMatch(/DOCUMENTS_CLE_HMAC manque/);
        });
    });

    test("sans DOCUMENTS_CLE_HMAC, aucun sceau ne se calcule : 503, même avec un secret de session", () => {
        avecEnv({ NODE_ENV: "production", DOCUMENTS_CLE_HMAC: undefined, JWT_SECRET: "secret-de-session" }, () => {
            const erreur = erreurLevee(() => sceller(CONTENU));
            expect(erreur.status).toBe(503);
            expect(erreur.code).toBe("SCEAU_INDISPONIBLE");
        });
    });

    test("une clé illisible arrête le démarrage", () => {
        avecEnv({ NODE_ENV: "production", DOCUMENTS_CLE_HMAC: "v1:pas-du-tout-hexadecimal" }, () => {
            expect(() => verifierCleSceau()).toThrow(/DOCUMENTS_CLE_HMAC est illisible/);
        });
        avecEnv({ NODE_ENV: "production", DOCUMENTS_CLE_HMAC: `${CLE_V1},${CLE_V1}` }, () => {
            expect(() => verifierCleSceau()).toThrow(/DOCUMENTS_CLE_HMAC est illisible/);
        });
    });

    test("avec une clé dédiée, le sceau porte sa version et le contenu modifié est refusé", () => {
        avecEnv({ NODE_ENV: "production", DOCUMENTS_CLE_HMAC: CLE_V1 }, () => {
            expect(() => verifierCleSceau()).not.toThrow();
            const empreinte = sceller(CONTENU);
            expect(empreinte.startsWith("v1:")).toBe(true);
            expect(sceauValide(CONTENU, empreinte)).toBe(true);
            expect(sceauValide({ ...CONTENU, nom: "Autre" }, empreinte)).toBe(false);
        });
    });

    test("pendant une rotation, la nouvelle clé scelle et l'ancienne vérifie encore", () => {
        avecEnv({ NODE_ENV: "production", DOCUMENTS_CLE_HMAC: CLE_V1 }, () => {
            const ancienne = sceller(CONTENU);
            expect(ancienne.startsWith("v1:")).toBe(true);

            process.env.DOCUMENTS_CLE_HMAC = `${CLE_V2},${CLE_V1}`;
            expect(sceller(CONTENU).startsWith("v2:")).toBe(true);
            expect(sceauValide(CONTENU, ancienne)).toBe(true);
        });
    });

    test("une clé de version inconnue ne valide aucun sceau", () => {
        avecEnv({ NODE_ENV: "production", DOCUMENTS_CLE_HMAC: CLE_V1 }, () => {
            const empreinte = `v9:${"a".repeat(64)}`;
            expect(sceauValide(CONTENU, empreinte)).toBe(false);
        });
    });
});
