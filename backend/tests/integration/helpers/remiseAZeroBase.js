// Choisit entre une reconstruction par migrations et une restauration des données de test.
import { readdir } from "node:fs/promises";
import { runMigrations } from "../../../migrations/migrator.js";
import { avecConnexionDeTest, identifiantSql, sansClesEtrangeres } from "./connexionBaseTest.js";
import { estHistoriqueMigrations, lireSchema } from "./schemaBaseTest.js";
import { dossierPhoto, ecrirePhoto, invaliderPhoto, lirePhoto, photographier, restaurerPhoto } from "./photoBaseTest.js";

// Les métadonnées sont ordonnées en SQL. Comparer leurs valeurs au-delà des contextes JS de Jest.
const identiques = (a, b) => JSON.stringify(a) === JSON.stringify(b);

async function migrationsAttendues() {
    const fichiers = await readdir(new URL("../../../migrations/", import.meta.url), { withFileTypes: true });
    return fichiers.filter((fichier) => fichier.isFile() && /^\d{4}-.*\.js$/.test(fichier.name))
        .map(({ name }) => name).sort();
}

async function migrationsAppliquees(connexion, schema) {
    const historique = schema.tables.find(({ nom, type }) => estHistoriqueMigrations(nom) && type === "BASE TABLE");
    if (!historique || !schema.colonnes.some(({ tableNom, nom }) => tableNom === historique.nom && nom === "name")) {
        return [];
    }
    const [lignes] = await connexion.query(`SELECT name FROM ${identifiantSql(historique.nom)}`);
    return lignes.map(({ name }) => name).sort();
}

async function retirerSchema(connexion) {
    const [tables] = await connexion.query(
        "SELECT TABLE_NAME AS nom, TABLE_TYPE AS type FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE()",
    );
    await sansClesEtrangeres(connexion, async () => {
        for (const { nom, type } of tables) {
            const objet = type === "VIEW" ? "VIEW" : "TABLE";
            await connexion.query(`DROP ${objet} IF EXISTS ${identifiantSql(nom)}`);
        }
    });
}

export async function remettreBaseAZero({ reconstruire = false } = {}) {
    const dossier = dossierPhoto();
    await avecConnexionDeTest(async (connexion, identite) => {
        if (dossier) {
            const attendues = await migrationsAttendues();
            const photo = reconstruire ? null : await lirePhoto(dossier);
            if (photo && identiques(photo.identite, identite) && identiques(photo.migrations, attendues)) {
                const schema = await lireSchema(connexion);
                if (identiques(photo.schema, schema)
                    && identiques(await migrationsAppliquees(connexion, schema), attendues)) {
                    try {
                        await connexion.query("SET SESSION information_schema_stats_expiry = 0");
                        await restaurerPhoto(connexion, photo);
                    } catch (erreur) {
                        await invaliderPhoto(dossier);
                        throw erreur;
                    }
                    return;
                }
            }
            await invaliderPhoto(dossier);
        }

        await retirerSchema(connexion);
        await runMigrations();
        if (!dossier) return;

        await connexion.query("SET SESSION information_schema_stats_expiry = 0");
        const schema = await lireSchema(connexion);
        const migrations = await migrationsAppliquees(connexion, schema);
        const photo = await photographier(connexion, identite, migrations, schema);
        if (photo) await ecrirePhoto(dossier, photo);
    });
}
