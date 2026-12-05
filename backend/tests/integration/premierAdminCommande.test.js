import { execFile } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { resetDatabase, closeDatabase } from "./helpers/testApp.js";
import { Users } from "../../models/index.js";
import { viderComptes } from "./helpers/viderComptes.js";

/**
 * La commande premier-admin (EXP-06) dans un vrai processus, sur la base de test : le lien sur la
 * sortie standard seulement, les codes de sortie (0 fait, 1 refus, 2 un administrateur existe),
 * la sortie JSON que lit la recette.
 */

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const lancer = (args, env = {}) =>
    new Promise((resolve) => {
        // Double authentification obligatoire, comme en production : sinon la commande avertit
        execFile(process.execPath, ["outils/premier-admin.js", ...args], { cwd: RACINE, env: { ...process.env, MFA_ADMINS_OBLIGATOIRE: "true", ...env } }, (erreur, stdout, stderr) =>
            resolve({ code: erreur ? erreur.code : 0, stdout, stderr })
        );
    });
const PERSONNE = ["--email", "direction@exemple.org", "--prenom", "Alix", "--nom", "Durand"];
const LIEN = /https?:\/\/\S+\/reinitialiser-mot-de-passe\?token=([0-9a-f]{64})&id=\d+&invitation=1/;

beforeAll(() => resetDatabase({ neuve: true }), 300_000);
afterAll(closeDatabase);

test("création : code 0, le lien et l'échéance sur la sortie standard, rien sur la sortie d'erreur", async () => {
    const { code, stdout, stderr } = await lancer(PERSONNE);
    expect(code).toBe(0);
    expect(stdout).toContain("Premier administrateur créé : Alix Durand (identifiant : direction@exemple.org)");
    expect(stdout).toMatch(LIEN);
    expect(stdout).toMatch(/valable 24 heures \(jusqu'au \d{2}\/\d{2}\/\d{4} à \d{2}:\d{2}, heure de l'école\)/);
    expect(stderr).toBe("");
    expect(await Users.count({ where: { role: "admin" } })).toBe(1);
});

test("relancée : code 2, la raison sur la sortie d'erreur, aucun lien nulle part", async () => {
    const { code, stdout, stderr } = await lancer([...PERSONNE.slice(0, 1), "autre@exemple.org", ...PERSONNE.slice(2)]);
    expect(code).toBe(2);
    expect(stdout).toBe("");
    expect(stderr).toContain("Un administrateur existe déjà");
    expect(stderr).not.toMatch(LIEN);
});

test("option manquante : code 1 et l'aide", async () => {
    const { code, stdout, stderr } = await lancer(["--email", "x@exemple.org"]);
    expect(code).toBe(1);
    expect(stdout).toBe("");
    expect(stderr).toContain("--email, --prenom et --nom sont requis");
    expect(stderr).toContain("premier-admin --nouveau-lien");
});

test("option inconnue : code 1", async () => {
    const { code, stderr } = await lancer(["--mot-de-passe", "x"]);
    expect(code).toBe(1);
    expect(stderr).toContain("Refus");
});

test("--nouveau-lien --json : un JSON avec le lien, que la recette lit sans l'écrire ailleurs", async () => {
    const { code, stdout, stderr } = await lancer(["--nouveau-lien", "direction@exemple.org", "--json"]);
    expect(code).toBe(0);
    expect(stderr).toBe("");
    const sortie = JSON.parse(stdout);
    expect(sortie).toMatchObject({ identifiant: "direction@exemple.org", envoyee: null });
    expect(sortie.lien).toMatch(LIEN);
    expect(new Date(sortie.expire_le).getTime()).toBeGreaterThan(Date.now());
});

test("production avec MFA_ADMINS_OBLIGATOIRE=false : code 1, rien de créé", async () => {
    await viderComptes();
    const { code, stdout, stderr } = await lancer(PERSONNE, { NODE_ENV: "production", FRONTEND_URL: "https://planner.exemple.org", MFA_ADMINS_OBLIGATOIRE: "false", BCRYPT_COST: "10" });
    expect(code).toBe(1);
    expect(stdout).toBe("");
    expect(stderr).toContain("MFA_ADMINS_OBLIGATOIRE");
    expect(await Users.count()).toBe(0);
});
