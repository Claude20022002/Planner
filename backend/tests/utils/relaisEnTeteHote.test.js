import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// QUA-19 (lot A) : le relais du site fixe lui-même le nom d'hôte transmis au serveur.
// Chaque bloc de frontend/nginx.conf qui mène au serveur doit poser Host et X-Forwarded-Host
// à partir de $host, pour que le serveur ne reprenne jamais une valeur venue du client.

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const CONFIGURATION = readFileSync(path.join(RACINE, "frontend/nginx.conf"), "utf8");

/** Découpe les blocs « location » de la configuration, accolades imbriquées comprises. */
const blocsLocation = (texte) => {
    const blocs = [];
    const debut = /^\s*location\s+([^{]+)\{/gm;
    let trouve;
    while ((trouve = debut.exec(texte)) !== null) {
        let profondeur = 1;
        let i = debut.lastIndex;
        while (profondeur > 0 && i < texte.length) {
            if (texte[i] === "{") profondeur += 1;
            else if (texte[i] === "}") profondeur -= 1;
            i += 1;
        }
        blocs.push({ nom: trouve[1].trim(), corps: texte.slice(debut.lastIndex, i - 1) });
    }
    return blocs;
};

const versLeServeur = blocsLocation(CONFIGURATION).filter(({ corps }) => /proxy_pass\s+http:\/\/\$backend_planner\s*;/.test(corps));
const poseEnTete = (corps, nom) => new RegExp(`^\\s*proxy_set_header\\s+${nom}\\s+\\$host\\s*;`, "m").test(corps);

test("la configuration du site a des blocs qui mènent au serveur", () => {
    expect(versLeServeur.map(({ nom }) => nom)).toEqual(expect.arrayContaining(["/api/", "@depot_support"]));
});

test.each(versLeServeur.map(({ nom, corps }) => [nom, corps]))(
    "le bloc %s fixe Host et X-Forwarded-Host à partir de $host",
    (_nom, corps) => {
        expect(poseEnTete(corps, "Host")).toBe(true);
        expect(poseEnTete(corps, "X-Forwarded-Host")).toBe(true);
    },
);
