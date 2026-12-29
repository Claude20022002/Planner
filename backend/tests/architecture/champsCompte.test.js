import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as listes from "../../utils/champsCompte.js";

// Règle d'architecture : un compte joint nomme ses champs (utils/champsCompte.js), jamais « tout sauf … ».
// Les listes elles-mêmes, et ce que les exports attendent, sont figés ici.

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const TOUT_SAUF = /exclude\s*:\s*\[[^\]]*["'`]password_hash["'`]/;

// Lectures internes : la réponse choisit ses champs elle-même, ou le compte ne sert qu'à trier.
// Le nombre est figé : un compte joint de plus dans un de ces fichiers nomme ses champs.
const LECTURES_INTERNES = {
    "controllers/authController.js": 1,
    "controllers/emploiDuTempsController.js": 1,
    "controllers/serviceController.js": 1,
    "services/absences/guichet.js": 2,
    "services/planning/imprevus.js": 1,
};

/** L'objet littéral qui contient cette position, et son texte sans les objets qu'il contient lui-même. */
const objetAutour = (source, position) => {
    let debut = position;
    for (let fermes = 0; debut >= 0; debut -= 1) {
        if (source[debut] === "}") fermes += 1;
        if (source[debut] === "{" && fermes-- === 0) break;
    }
    let profondeur = 0;
    let propre = "";
    for (let i = debut; i < source.length; i += 1) {
        if (source[i] === "{") profondeur += 1;
        if (profondeur === 1) propre += source[i];
        if (source[i] === "}" && --profondeur === 0) return { entier: source.slice(debut, i + 1), propre };
    }
    return { entier: "", propre: "" };
};

/** Écrit une liste de champs, ou reprend celle du nom avec titre (services/enseignants/titres.js), figée plus bas. */
const NOMME_SES_CHAMPS = /\battributes\b|\.\.\.COMPTE_AVEC_TITRE\b/;

/** Nombre de comptes joints qui ne nomment pas leurs champs par une liste. */
const comptesSansListe = (source) =>
    [...source.matchAll(/\bmodel\s*:\s*Users\b/g)]
        .map(({ index }) => objetAutour(source, index))
        .filter(({ entier, propre }) => !NOMME_SES_CHAMPS.test(propre) || /\battributes\s*:\s*\{\s*exclude\b/.test(entier)).length;

const fichiersDe = (dossier) =>
    fs.readdirSync(dossier, { withFileTypes: true }).flatMap((entree) => {
        const chemin = path.join(dossier, entree.name);
        if (entree.isDirectory()) return fichiersDe(chemin);
        return /\.m?js$/.test(entree.name) ? [chemin] : [];
    });

test("aucun contrôleur, service ni route ne choisit les champs d'un compte par exclusion", () => {
    const fautifs = ["controllers", "services", "routes"]
        .flatMap((dossier) => fichiersDe(path.join(RACINE, dossier)))
        .filter((fichier) => TOUT_SAUF.test(fs.readFileSync(fichier, "utf8")))
        .map((fichier) => path.relative(RACINE, fichier));
    expect(fautifs).toEqual([]);
});

test("la règle reconnaît l'écriture refusée, sur une ou plusieurs lignes", () => {
    expect(TOUT_SAUF.test('attributes: { exclude: ["password_hash"] }')).toBe(true);
    expect(TOUT_SAUF.test("exclude: [\n  'mfa_secret',\n  'password_hash',\n]")).toBe(true);
    expect(TOUT_SAUF.test('attributes: { include: ["password_hash"] }')).toBe(false);
});

test("tout compte joint nomme ses champs par une liste", () => {
    const trouves = Object.fromEntries(["controllers", "services", "routes"]
        .flatMap((dossier) => fichiersDe(path.join(RACINE, dossier)))
        .map((fichier) => [path.relative(RACINE, fichier).split(path.sep).join("/"), comptesSansListe(fs.readFileSync(fichier, "utf8"))])
        .filter(([, nombre]) => nombre));
    expect(trouves).toEqual(LECTURES_INTERNES);
});

test("la règle voit un compte sans liste, par exclusion, ou dont seule une inclusion nomme ses champs", () => {
    expect(comptesSansListe('{ model: Users, as: "user" }')).toBe(1);
    expect(comptesSansListe('{ model: Users, as: "user", attributes: { exclude: ["avatar_url"] } }')).toBe(1);
    expect(comptesSansListe('{ model: Users, include: [{ model: Groupe, attributes: ["id_groupe"] }] }')).toBe(1);
    expect(comptesSansListe('{ model: Etudiant, attributes: ["niveau"], include: [{ model: Users, as: "user" }] }')).toBe(1);
    expect(comptesSansListe('{ attributes: COMPTE_AFFICHE, model: Users, where: { actif: true } }')).toBe(0);
    expect(comptesSansListe('{ model: Users, as: "user", attributes: ["nom"] }, { model: Users, as: "auteur" }')).toBe(1);
    expect(comptesSansListe('{ model: Users, as: "auteur", ...COMPTE_AVEC_TITRE }')).toBe(0);
    expect(comptesSansListe('{ model: Users, as: "auteur", ...AUTRE_LISTE }')).toBe(1);
});

test("le nom avec titre ne lit que le nom, l'état du compte et le titre", () => {
    const source = fs.readFileSync(path.join(RACINE, "services/enseignants/titres.js"), "utf8");
    const { entier } = objetAutour(source, source.indexOf("{", source.indexOf("COMPTE_AVEC_TITRE =")) + 1);
    expect([...entier.matchAll(/attributes:\s*(\[[^\]]*\])/g)].map(([, liste]) => JSON.parse(liste))).toEqual([["id_user", "nom", "prenom", "actif"], ["titre"]]);
});

test("chaque liste ne contient que ce que son écran montre", () => {
    expect({ ...listes }).toEqual({
        COMPTE_AFFICHE: ["id_user", "nom", "prenom"],
        COMPTE_DEMANDEUR: ["id_user", "nom", "prenom", "email"],
        COMPTE_FICHE: ["id_user", "nom", "prenom", "identifiant", "email", "telephone"],
        COMPTE_ENSEIGNANT: ["id_user", "nom", "prenom", "actif"],
        COMPTE_ENSEIGNANT_FICHE: ["id_user", "nom", "prenom", "identifiant", "email", "telephone", "actif"],
    });
});

// Une colonne d'export qui lirait un champ absent de la réponse sortirait vide, sans erreur.
describe("les exports trouvent leurs champs", () => {
    const exports = ["exportColumns.js", "exportExcel.js"].map((nom) =>
        [nom, fs.readFileSync(path.join(RACINE, "../frontend/src/utils", nom), "utf8")]);
    const champsLus = (source, constante, compte) => {
        const bloc = source.match(new RegExp(`const ${constante} = \\[([\\s\\S]*?)\\n\\];`))?.[1] ?? "";
        return [...new Set([...bloc.matchAll(new RegExp(`\\br\\.${compte}\\?\\.(\\w+)`, "g"))].map(([, champ]) => champ))];
    };

    test.each([
        ["COLS_ENSEIGNANTS", "user", "COMPTE_ENSEIGNANT_FICHE"],
        ["COLS_ETUDIANTS", "user", "COMPTE_FICHE"],
        ["COLS_DEMANDES_REPORT", "enseignant", "COMPTE_DEMANDEUR"],
    ])("%s", (constante, compte, liste) => {
        for (const [, source] of exports) {
            const lus = champsLus(source, constante, compte);
            expect(lus).toEqual(expect.arrayContaining(["nom", "prenom", "email"]));
            expect(listes[liste]).toEqual(expect.arrayContaining(lus));
        }
    });
});
