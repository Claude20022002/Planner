import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Un numéro de migration n'appartient qu'à une migration (plan docs/conception/qualite/test-numeros-migrations.md).
// Le 6 déc., deux branches portaient un second 0104 et un second 0106 : Umzug les aurait joués tous les deux,
// dans l'ordre alphabétique des noms, sans que rien ne le signale. Le numéro se réserve dans docs/plan/suivi.md.

const DOSSIER = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../migrations");
const OUTILS = new Set(["cli.js", "migrator.js"]);
const FORMAT = /^(\d{4})-[a-z0-9-]+\.js$/;

const migrations = () =>
    fs.readdirSync(DOSSIER, { withFileTypes: true })
        .filter((entree) => entree.isFile() && entree.name.endsWith(".js") && !OUTILS.has(entree.name))
        .map((entree) => entree.name);

test("chaque fichier du dossier des migrations suit le format NNNN-nom.js", () => {
    expect(migrations().filter((nom) => !FORMAT.test(nom))).toEqual([]);
});

test("aucun numéro de migration n'est porté par deux fichiers", () => {
    const parNumero = new Map();
    for (const nom of migrations()) {
        const numero = nom.match(FORMAT)?.[1];
        if (numero) parNumero.set(numero, [...(parNumero.get(numero) ?? []), nom]);
    }
    const doublons = [...parNumero.values()].filter((noms) => noms.length > 1);
    expect(doublons).toEqual([]);
});
