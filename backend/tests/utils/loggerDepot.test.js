// Le journal des dépôts masque le nom du fichier sur les seules routes concernées.
import { readFileSync } from "node:fs";
import { jest } from "@jest/globals";
import { errorHandler } from "../../middleware/errorHandler.js";
import { urlMasquee } from "../../middleware/loggerMiddleware.js";

test("le nom en query est masqué sur une route de dépôt", () => {
    expect(urlMasquee("/api/devoirs/12/copie?nom=fiche%20de%20cours.pdf&mode=direct"))
        .toBe("/api/devoirs/12/copie?nom=***&mode=direct");
});

test("hors dépôt, le paramètre nom garde sa valeur", () => {
    expect(urlMasquee("/api/cours?nom=Botanique")).toBe("/api/cours?nom=Botanique");
});

test("un nom de fichier d'événement n'apparaît pas dans le journal HTTP", () => {
    expect(urlMasquee("/api/evenements/12/fichiers/1/?n%6fm=fiche.pdf")).toBe("/api/evenements/12/fichiers/1/");
});

const liens = [
    ["/api/agenda/exemple.ics?vue=mois", "/api/agenda/***.ics"],
    ["/api/auth/passerelle?code=exemple", "/api/auth/passerelle"],
    ["/reset-password?token=exemple", "/reset-password"],
    ["/api/offres-stage/publiques/exemple", "/api/offres-stage/publiques"],
    ["/offres-stage/p/exemple", "/offres-stage/p"],
    ["/api/suivi-stage/p/exemple/presences", "/api/suivi-stage/p"],
    ["/suivi-stage/p/exemple", "/suivi-stage/p"],
    ["/api/push-tokens/exemple", "/api/push-tokens"],
    ["/api/documents/verification/exemple", "/api/documents/verification"],
    ["/verifier-document?c=exemple", "/verifier-document"],
];

test.each(liens)("le journal d’une 404 pour %s contient uniquement les métadonnées HTTP", (url, libelle) => {
    const journal = jest.spyOn(console, "error").mockImplementation(() => {});
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
    const req = { method: "GET", originalUrl: url, etablissement: { nom: "École fictive" } };
    try {
        const err = Object.assign(new Error("Détail de recette"), { status: 404, code: "INTROUVABLE" });
        errorHandler(err, req, res, jest.fn());
        expect(urlMasquee(url)).toBe(libelle);
        expect(journal).toHaveBeenCalledTimes(1);
        expect(journal.mock.calls[0][1]).toEqual({
            timestamp: expect.any(String), method: "GET", url: libelle, statut: 404, etablissement: "École fictive",
        });
    } finally {
        journal.mockRestore();
    }
});

test.each([
    ["Error", "EIO"],
    ["SequelizeDatabaseError", undefined],
])("une erreur 500 de type %s donne son diagnostic dans le journal HTTP", (nom, code) => {
    const journal = jest.spyOn(console, "error").mockImplementation(() => {});
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
    const req = {
        method: "POST",
        originalUrl: "/api/auth/passerelle?code=exemple",
        etablissement: { nom: "École fictive" },
        body: { exemple: "corps fictif" },
        params: { exemple: "paramètre fictif" },
        headers: { authorization: "en-tête fictif" },
    };
    const err = Object.assign(new Error("Détail de recette"), { name: nom, code });
    try {
        errorHandler(err, req, res, jest.fn());
        expect(res.status).toHaveBeenCalledWith(500);
        expect(journal).toHaveBeenCalledTimes(1);
        expect(journal.mock.calls[0][1]).toStrictEqual({
            timestamp: expect.any(String), method: "POST", url: "/api/auth/passerelle", statut: 500,
            etablissement: "École fictive", erreur: { nom, ...(code !== undefined && { code }), message: err.message, pile: err.stack },
        });
    } finally {
        journal.mockRestore();
    }
});

test.each(["frontend/nginx.conf", "deploy/vps/nginx-hestim.conf"])(
    "%s applique les libellés Express",
    (fichier) => {
        const conf = readFileSync(new URL(`../../../${fichier}`, import.meta.url), "utf8");
        const carte = conf.match(/^map \$request_uri \$uri_journal\w* \{\r?\n([\s\S]*?)^\}/m)?.[1];
        expect(carte).toBeDefined();
        const regles = [...carte.matchAll(/^\s*"~\*(.*?)"\s+"(.*?)";/gm)];
        for (const [url, libelle] of liens) {
            const regle = regles.find(([, motif]) => new RegExp(motif, "i").test(url));
            expect(regle).toBeDefined();
            expect(url.replace(new RegExp(regle[1], "i"), regle[2])).toBe(libelle);
        }
    }
);
