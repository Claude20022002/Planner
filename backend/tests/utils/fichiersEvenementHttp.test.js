// Transport HTTP d'un fichier déjà autorisé, sans ouvrir de connexion à MySQL.
import express from "express";
import { envoyerFichierEvenement } from "../../routes/evenementFichiersRoutes.js";

const contenu = Buffer.from("0123456789");
const empreinte = "a".repeat(64);
const fichier = { contenu, empreinte, taille: contenu.length, nom: "Exemple.pdf", type_mime: "application/pdf" };

const envoyer = (headers) => {
    const req = Object.assign(Object.create(express.request), { headers });
    const res = {
        code: 200, entetes: {},
        set(cle, valeur) {
            Object.assign(this.entetes, typeof cle === "string" ? { [cle]: valeur } : cle);
            return this;
        },
        status(code) { this.code = code; return this; },
        end(corps) { this.corps = corps; return this; },
    };
    return envoyerFichierEvenement(req, res, fichier);
};

test.each([
    ["bytes=3-5", "bytes 3-5/10", "345"],
    ["bytes=7-", "bytes 7-9/10", "789"],
    ["bytes=-2", "bytes 8-9/10", "89"],
])("plage %s : octets et en-têtes concordent", (range, plage, corps) => {
    const res = envoyer({ range, "if-range": `"${empreinte}"` });
    expect(res.code).toBe(206);
    expect(res.corps.toString()).toBe(corps);
    expect(res.entetes).toMatchObject({ "Content-Range": plage, "Content-Length": String(corps.length), ETag: `"${empreinte}"` });
});

test("une plage au-delà de la fin donne la taille totale sans octets", () => {
    expect(envoyer({ range: "bytes=10-" })).toMatchObject({
        code: 416, corps: undefined, entetes: { "Content-Range": "bytes */10", "Content-Length": "0" },
    });
});

test.each([
    { range: "bytes=7-", "if-range": '"autre-fichier"' },
    { range: "bytes=7-", "if-range": `W/"${empreinte}"` },
    { range: "bytes=0-1,7-8" },
    { range: "bytes=-" },
])("objet entier si la reprise ne s'applique pas (%j)", (headers) => {
    expect(envoyer(headers)).toMatchObject({
        code: 200, corps: contenu, entetes: {
            "Content-Length": "10", "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff",
        },
    });
});
