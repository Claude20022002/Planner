/**
 * Rôle : environnement de la mesure EXP-08, avant tout chargement du serveur.
 * Les accès MySQL viennent des variables (DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD).
 * Rien n'est écrit dans un fichier : la base est jetable.
 */
const requis = ["DB_HOST", "DB_PORT", "DB_NAME", "DB_USER", "DB_PASSWORD"];
const manquantes = requis.filter((cle) => !process.env[cle]);
if (manquantes.length) {
    throw new Error(`Variables manquantes : ${manquantes.join(", ")}. Ne pas les écrire dans un fichier.`);
}
if (process.env.DB_NAME !== "planner_perf") {
    throw new Error("Refus : cette étude n'utilise que la base jetable planner_perf.");
}

process.env.MFA_ADMINS_OBLIGATOIRE ??= "false";
process.env.JUSTIFICATIFS_ACTIFS ??= "true";
process.env.RATE_LIMIT_API_MAX ??= "50000";
process.env.MOTS_DE_PASSE_FUITES ??= "false";
process.env.SEED_ON_EMPTY ??= "false";

await import("../../backend/tests/integration/setupEnv.js");
