/**
 * Rôle : crée le jeu fictif d'une école du supérieur pour la mesure EXP-08.
 * Tailles par variables PERF_ETUDIANTS, PERF_ENSEIGNANTS, PERF_SALLES, PERF_GROUPES, PERF_SEMAINES.
 * Aucune donnée réelle. Le mot de passe fictif n'est pas écrit dans les fichiers produits.
 *
 * Lancement, depuis la racine du dépôt, variables d'accès déjà posées :
 *   node scripts/perf/jeu.mjs
 *   node scripts/perf/publier.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import "./environnement.mjs";
import { ajouterJours, inserer, lundiDepuis, lundiDu, un } from "./jeu-sql.mjs";
import { poserCreneaux, poserSeances } from "./jeu-seances.mjs";
import { poserAutour } from "./jeu-reste.mjs";

const requireBackend = createRequire(new URL("../../backend/package.json", import.meta.url));
const mysql = requireBackend("mysql2/promise");
const bcrypt = requireBackend("bcryptjs");

const nombre = (nom, defaut) => Number(process.env[nom] ?? defaut);
const TAILLES = {
    etudiants: nombre("PERF_ETUDIANTS", 2000),
    enseignants: nombre("PERF_ENSEIGNANTS", 150),
    salles: nombre("PERF_SALLES", 40),
    groupes: nombre("PERF_GROUPES", 60),
    semaines: nombre("PERF_SEMAINES", 32),
};
const PHRASE = "phrase-mesure-fictive";
const QUAND = "2026-09-01 08:00:00";
const JOUR = new Date().toLocaleDateString("en-CA", { timeZone: "UTC" });
const LUNDI0 = lundiDepuis("2026-09-01");
const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

const serveur = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
});
await serveur.query("DROP DATABASE IF EXISTS `planner_perf`");
await serveur.query("CREATE DATABASE `planner_perf` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
await serveur.end();

const { runMigrations } = await import("../../backend/migrations/migrator.js");
const { default: sequelize } = await import("../../backend/config/db.js");
const { ROLES_PERSONNEL } = await import("../../backend/services/habilitations/codes.js");

console.log("Migrations…");
await runMigrations();
await sequelize.query(
    "UPDATE ConfigurationEtablissement SET nom = ?, nom_court = ?, bibliotheque_active = 1 WHERE id = 1",
    { replacements: ["École fictive du Nord", "EFN"] }
);

const anneeId = await un(sequelize, "SELECT id_annee AS id FROM AnneesUniversitaires WHERE libelle = '2026-2027'");
let idAnnee = anneeId?.id;
if (!idAnnee) {
    await sequelize.query(
        "INSERT INTO AnneesUniversitaires (libelle, date_debut, date_fin, active, createdAt, updatedAt) VALUES ('2026-2027', '2026-09-01', '2027-07-31', 1, ?, ?)",
        { replacements: [QUAND, QUAND] }
    );
    idAnnee = (await un(sequelize, "SELECT id_annee AS id FROM AnneesUniversitaires WHERE libelle = '2026-2027'")).id;
}
const finS1 = ajouterJours(LUNDI0, 16 * 7 - 1);
const debutS2 = ajouterJours(finS1, 1);
await inserer(sequelize, "Periodes", ["id_annee", "code", "libelle", "date_debut", "date_fin", "nb_semaines", "createdAt", "updatedAt"], [
    [idAnnee, "S1", "Semestre fictif 1", LUNDI0, finS1, 16, QUAND, QUAND],
    [idAnnee, "S2", "Semestre fictif 2", debutS2, "2027-06-30", 16, QUAND, QUAND],
]);
const periode = await un(sequelize, "SELECT id_periode AS id FROM Periodes WHERE code = 'S1'");

await inserer(sequelize, "Campus", ["code", "nom", "adresse", "actif", "createdAt", "updatedAt"], [
    ["NORD", "Campus fictif Nord", "Adresse fictive", 1, QUAND, QUAND],
]);
const campus = await un(sequelize, "SELECT id_campus AS id FROM Campus WHERE code = 'NORD'");
const sallesLignes = Array.from({ length: TAILLES.salles }, (_, i) => [
    `Salle fictive ${i + 1}`, "Salle de cours", 40, campus.id, 1, "[]", 1, QUAND, QUAND,
]);
await inserer(sequelize, "Salles", ["nom_salle", "type_salle", "capacite", "id_campus", "etage", "equipements", "disponible", "createdAt", "updatedAt"], sallesLignes);

const filieresLignes = Array.from({ length: 6 }, (_, i) => [
    `FN${String(i + 1).padStart(2, "0")}`, `Filière fictive ${i + 1}`, "Filière fictive de la mesure.", "initiale", "engineering", QUAND, QUAND,
]);
await inserer(sequelize, "Filiere", ["code_filiere", "nom_filiere", "description", "regime", "ecole", "createdAt", "updatedAt"], filieresLignes);
const [filieres] = await sequelize.query("SELECT id_filiere, code_filiere FROM Filiere ORDER BY id_filiere");

const coursLignes = [];
for (const filiere of filieres) {
    for (let m = 1; m <= 8; m += 1) {
        coursLignes.push([`${filiere.code_filiere}-M${m}`, `Module fictif ${filiere.code_filiere} ${m}`, "3", 30, "CM", "S1", 1, filiere.id_filiere, 3, QUAND, QUAND]);
    }
}
await inserer(sequelize, "Cours", ["code_cours", "nom_cours", "niveau", "volume_horaire", "type_cours", "semestre", "coefficient", "id_filiere", "ects", "createdAt", "updatedAt"], coursLignes);
const [cours] = await sequelize.query("SELECT id_cours, id_filiere, nom_cours FROM Cours ORDER BY id_cours");
const coursParFiliere = new Map();
for (const module of cours) {
    coursParFiliere.set(module.id_filiere, [...(coursParFiliere.get(module.id_filiere) ?? []), module]);
}

if (TAILLES.groupes % filieres.length !== 0) throw new Error("PERF_GROUPES doit être un multiple de 6 filières.");
const parFiliere = TAILLES.groupes / filieres.length;
const groupesLignes = [];
for (const filiere of filieres) {
    for (let g = 1; g <= parFiliere; g += 1) {
        groupesLignes.push([`${filiere.code_filiere}-G${g}`, "3", 0, "2026-2027", idAnnee, 0, filiere.id_filiere, "td", null, 3, QUAND, QUAND]);
    }
}
await inserer(sequelize, "Groupes", [
    "nom_groupe", "niveau", "effectif", "annee_scolaire", "id_annee", "questions_classe_eligibles", "id_filiere", "type_groupe", "id_groupe_parent", "annee", "createdAt", "updatedAt",
], groupesLignes);
const [groupes] = await sequelize.query("SELECT id_groupe, id_filiere FROM Groupes ORDER BY id_groupe");
const creneaux = await poserCreneaux(sequelize, QUAND);

console.log("Empreinte bcrypt, coût 12…");
const empreinte = await bcrypt.hash(PHRASE, 12);
const comptes = [
    ["Nord", "Admin", "adm.perf", "admin"],
    ...Array.from({ length: TAILLES.enseignants }, (_, i) => ["Fictif", `Enseignant ${i + 1}`, `ens.${String(i + 1).padStart(4, "0")}`, "enseignant"]),
    ...Array.from({ length: TAILLES.etudiants }, (_, i) => ["Fictif", `Étudiant ${i + 1}`, `etu.${String(i + 1).padStart(4, "0")}`, "etudiant"]),
];
await inserer(sequelize, "Users", ["nom", "prenom", "identifiant", "email", "role", "actif", "password_hash", "must_change_password", "createdAt", "updatedAt"], comptes.map(([nom, prenom, identifiant, role]) => [
    nom, prenom, identifiant, null, role, 1, empreinte, 0, QUAND, QUAND,
]));
const [users] = await sequelize.query("SELECT id_user, identifiant, role FROM Users ORDER BY id_user");
const admin = users.find((u) => u.role === "admin");
const enseignants = users.filter((u) => u.role === "enseignant");
const etudiants = users.filter((u) => u.role === "etudiant");

const roles = [
    ...ROLES_PERSONNEL.map((role) => [admin.id_user, role, null, QUAND, null]),
    ...enseignants.map((u) => [u.id_user, "enseignant", null, QUAND, null]),
    ...etudiants.map((u) => [u.id_user, "etudiant", null, QUAND, null]),
];
await inserer(sequelize, "RolesComptes", ["id_user", "role", "attribue_par", "attribue_le", "fin_le"], roles);
await inserer(sequelize, "PorteesRoles", ["id_user", "role", "type", "id_filiere", "niveau", "cycle"], [
    [admin.id_user, "resp_pedagogique", "ecole", null, null, null],
    [admin.id_user, "resp_planification", "ecole", null, null, null],
]);
await inserer(sequelize, "Enseignants", ["id_user", "specialite", "departement", "statut", "createdAt", "updatedAt"], enseignants.map((u) => [
    u.id_user, "Spécialité fictive", "Département fictif", "permanent", QUAND, QUAND,
]));
await inserer(sequelize, "Etudiants", ["id_user", "numero_etudiant", "niveau", "createdAt", "updatedAt"], etudiants.map((u, i) => [
    u.id_user, `E${String(i + 1).padStart(5, "0")}`, "3", QUAND, QUAND,
]));

const etudiantsParGroupe = new Map();
const appartenances = etudiants.map((u, i) => {
    const groupe = groupes[i % groupes.length];
    etudiantsParGroupe.set(groupe.id_groupe, [...(etudiantsParGroupe.get(groupe.id_groupe) ?? []), u.id_user]);
    return [u.id_user, groupe.id_groupe, QUAND, QUAND];
});
await inserer(sequelize, "Appartenir", ["id_user_etudiant", "id_groupe", "createdAt", "updatedAt"], appartenances);
await sequelize.query(
    "UPDATE Groupes g SET effectif = (SELECT COUNT(*) FROM Appartenir a WHERE a.id_groupe = g.id_groupe)"
);

const volume = await poserSeances(sequelize, {
    quand: QUAND, jour: JOUR, lundi0: LUNDI0, semaines: TAILLES.semaines, groupes, coursParFiliere, enseignants, salles: (await sequelize.query("SELECT id_salle FROM Salles ORDER BY id_salle"))[0],
    adminId: admin.id_user, etudiantsParGroupe, creneaux,
});
const autour = await poserAutour(sequelize, {
    quand: QUAND, jour: JOUR, adminId: admin.id_user, etudiantId: etudiants[0].id_user, enseignants, filieres, cours, groupes, etudiantsParGroupe, anneeId: idAnnee, periodeId: periode.id,
});

const { duJour, ...volumeChiffres } = volume;
const enseignantAppel = enseignants.find((u) => u.id_user === duJour.id_user_enseignant);
const reperes = {
    jour: JOUR,
    lundi: lundiDu(JOUR),
    dimanche: ajouterJours(lundiDu(JOUR), 6),
    tailles: { ...TAILLES, ...volumeChiffres, ...autour, filieres: filieres.length, cours: cours.length },
    admin: { id: admin.id_user, identifiant: admin.identifiant },
    etudiant: { id: etudiants[0].id_user, identifiant: etudiants[0].identifiant },
    enseignant: { id: enseignantAppel.id_user, identifiant: enseignantAppel.identifiant },
    seanceAppel: duJour.id_affectation,
    coursSupports: duJour.id_cours,
    groupeSupports: duJour.id_groupe,
    periode: periode.id,
    coutBcrypt: 12,
};
const dossier = path.join(RACINE, "scripts", "perf", "sorties");
fs.mkdirSync(dossier, { recursive: true });
fs.writeFileSync(path.join(dossier, "reperes.json"), JSON.stringify(reperes, null, 2));
console.log(JSON.stringify(reperes.tailles));
await sequelize.close();
