import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Règle d'architecture (relecture du coordinateur, 7 déc.) : le journal de sécurité s'écrit
// seulement par son service, qui tient la liste fermée des événements (EVENEMENTS). Une écriture
// directe au modèle contourne cette liste : un événement non déclaré passe sans bruit.
// C'est ce qui s'était produit pour la révocation d'un document (services/documents/revocation.js).

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const IGNORES = new Set(["node_modules", "tests", "coverage", "storage"]);
const SERVICE = path.join(RACINE, "services", "journalSecurite.js");
const ECRITURE = /\bJournalSecurite\.(create|bulkCreate|update|destroy|upsert)\s*\(/;

const fichiersDeProduction = (dossier) =>
    fs.readdirSync(dossier, { withFileTypes: true }).flatMap((entree) => {
        const chemin = path.join(dossier, entree.name);
        if (entree.isDirectory()) return IGNORES.has(entree.name) ? [] : fichiersDeProduction(chemin);
        return /\.(m?js)$/.test(entree.name) ? [chemin] : [];
    });

test("le journal de sécurité ne s'écrit que par son service (liste fermée des événements)", () => {
    const fautifs = fichiersDeProduction(RACINE)
        .filter((fichier) => fichier !== SERVICE)
        .filter((fichier) => ECRITURE.test(fs.readFileSync(fichier, "utf8")))
        .map((fichier) => path.relative(RACINE, fichier).replace(/\\/g, "/"));
    expect(fautifs).toEqual([]);
});

test("l'événement de révocation d'un document est déclaré dans EVENEMENTS", () => {
    const source = fs.readFileSync(SERVICE, "utf8");
    const liste = source.slice(source.indexOf("export const EVENEMENTS"), source.indexOf("];", source.indexOf("export const EVENEMENTS")));
    expect(liste).toContain('"document_revoque"');
});
