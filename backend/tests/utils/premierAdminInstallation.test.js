import { avertissements, RefusPremierAdmin, SORTIE, verifierInstallation } from "../../services/premierAdmin.js";

/**
 * Premier administrateur (EXP-06), règles de l'installation, sans base : en production, une
 * adresse publique pour le lien et la double authentification obligatoire ; ailleurs, un
 * avertissement seulement.
 */

const refusDe = (env) => {
    try {
        verifierInstallation(env);
        return null;
    } catch (erreur) {
        return erreur;
    }
};

describe("verifierInstallation", () => {
    test("production sans FRONTEND_URL (absente ou vide) : refus qui nomme la variable", () => {
        for (const env of [{ NODE_ENV: "production" }, { NODE_ENV: "production", FRONTEND_URL: "  " }]) {
            const erreur = refusDe(env);
            expect(erreur).toBeInstanceOf(RefusPremierAdmin);
            expect(erreur.code).toBe(SORTIE.REFUS);
            expect(erreur.message).toContain("FRONTEND_URL");
        }
    });

    test("production avec MFA_ADMINS_OBLIGATOIRE=false : refus qui nomme la variable", () => {
        const erreur = refusDe({ NODE_ENV: "production", FRONTEND_URL: "https://planner.exemple.org", MFA_ADMINS_OBLIGATOIRE: "false" });
        expect(erreur).toBeInstanceOf(RefusPremierAdmin);
        expect(erreur.message).toContain("MFA_ADMINS_OBLIGATOIRE");
    });

    test("production réglée (double authentification par défaut ou explicite) : permise", () => {
        expect(refusDe({ NODE_ENV: "production", FRONTEND_URL: "https://planner.exemple.org" })).toBeNull();
        expect(refusDe({ NODE_ENV: "production", FRONTEND_URL: "https://planner.exemple.org", MFA_ADMINS_OBLIGATOIRE: "true" })).toBeNull();
    });

    test("hors production : jamais de refus, mais un avertissement si la double authentification est éteinte", () => {
        expect(refusDe({ NODE_ENV: "development", MFA_ADMINS_OBLIGATOIRE: "false" })).toBeNull();
        expect(avertissements({ NODE_ENV: "development", MFA_ADMINS_OBLIGATOIRE: "false" })).toHaveLength(1);
        expect(avertissements({ NODE_ENV: "development" })).toEqual([]);
        expect(avertissements({ NODE_ENV: "production", MFA_ADMINS_OBLIGATOIRE: "false" })).toEqual([]);
    });
});
