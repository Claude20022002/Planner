import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import reglages from "../../jest.integration.config.js";

// Créer une seconde base et y jouer toutes les migrations dépasse la limite générale des tests sur une
// machine lente (CI du 28 déc.). Le code qui le fait porte donc son propre délai : second argument de la
// préparation, ou jest.setTimeout du fichier (plan docs/conception/qualite/fix-qua-attente-deux-ecoles.md).

const DOSSIER = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../integration");
const LIMITE = reglages.testTimeout;
const nombre = (texte) => Number((texte ?? "0").replaceAll("_", ""));

/** Les préparations du fichier : première et dernière ligne, délai propre (0 s'il n'y en a pas). */
const preparations = (lignes) => lignes.flatMap((ligne, debut) => {
    const marge = ligne.match(/^(\s*)before(?:All|Each)\(/)?.[1];
    if (marge === undefined) return [];
    if (/\);\s*$/.test(ligne)) return [{ debut, fin: debut, delai: nombre(ligne.match(/, *([\d_]+)\);\s*$/)?.[1]) }];
    const fin = lignes.findIndex((l, i) => i > debut && l.startsWith(`${marge}}`));
    return [{ debut, fin, delai: nombre(lignes[fin]?.match(/^\s*\}, *([\d_]+)\);/)?.[1]) }];
});

/** Les lignes à corriger : celle de la préparation, ou celle de la création quand elle est ailleurs. */
const sansDelai = (source) => {
    const delaiDuFichier = nombre(source.match(/^\s*jest\.setTimeout\(([\d_]+)\)/m)?.[1]);
    if (delaiDuFichier > LIMITE) return [];
    const lignes = source.split(/\r?\n/);
    const connues = preparations(lignes);
    const fautives = lignes.flatMap((ligne, i) => {
        if (!ligne.includes("CREATE DATABASE")) return [];
        const autour = connues.find(({ debut, fin }) => debut <= i && i <= fin);
        return autour?.delai > LIMITE ? [] : [(autour?.debut ?? i) + 1];
    });
    return [...new Set(fautives)];
};

test("chaque préparation d'un fichier est jugée, pas seulement la dernière", () => {
    const preparation = (delai) => ["    beforeAll(async () => {", "        await requete(`CREATE DATABASE x`);", `    }${delai});`];
    const fichier = (...delais) => delais.flatMap(preparation).join("\n");
    expect(sansDelai(fichier("", ", 90000"))).toEqual([1]);
    expect(sansDelai(fichier(", 90_000", ""))).toEqual([4]);
    expect(sansDelai(fichier("", ""))).toEqual([1, 4]);
    expect(sansDelai(fichier(", 90000", ", 90000"))).toEqual([]);
    // Un délai qui ne dépasse pas la limite générale ne donne rien de plus
    expect(sansDelai(fichier(`, ${LIMITE}`))).toEqual([1]);
    expect(sansDelai(`jest.setTimeout(180000);\n${fichier("")}`)).toEqual([]);
    // Hors d'une préparation, seul le délai du fichier compte
    expect(sansDelai("beforeAll(() => allumer(true));\nawait requete(`CREATE DATABASE x`);")).toEqual([2]);
});

test("créer une seconde base dans un test d'intégration demande un délai propre", () => {
    const fichiers = fs.readdirSync(DOSSIER, { recursive: true }).filter((nom) => nom.endsWith(".test.js"));
    const lus = fichiers.map((nom) => ({ nom: nom.replaceAll("\\", "/"), source: fs.readFileSync(path.join(DOSSIER, nom), "utf8") }));
    // Garde : si la lecture ne trouvait plus rien, la règle passerait sans rien vérifier
    expect(lus.filter(({ source }) => source.includes("CREATE DATABASE")).length).toBeGreaterThan(20);
    expect(lus.flatMap(({ nom, source }) => sansDelai(source).map((ligne) => `${nom}:${ligne}`))).toEqual([]);
});
