// Ouvre une session MySQL isolée pour les opérations de remise à zéro.
import mysql from "mysql2/promise";
import sequelize from "../../../config/db.js";

export const identifiantSql = (nom) => "`" + nom.replaceAll("`", "``") + "`";

export async function avecConnexionDeTest(operation) {
    const database = sequelize.getDatabaseName();
    if (process.env.NODE_ENV !== "test" || !database?.endsWith("_test")) {
        throw new Error("La remise à zéro exige NODE_ENV=test et une base *_test.");
    }
    const { host, port, username: user, password } = sequelize.config;
    const connexion = await mysql.createConnection({
        host, port, user, password, database,
        dateStrings: true, supportBigNumbers: true, bigNumberStrings: true,
    });
    try {
        const [[identite]] = await connexion.query("SELECT DATABASE() AS base, @@server_uuid AS serveur");
        if (identite.base !== database) {
            throw new Error("La base MySQL active ne correspond pas à la base de test configurée.");
        }
        await connexion.query("SET SESSION time_zone = '+00:00'");
        return await operation(connexion, identite);
    } finally {
        await connexion.end();
    }
}

export async function sansClesEtrangeres(connexion, operation) {
    const [[{ controle }]] = await connexion.query("SELECT @@SESSION.foreign_key_checks AS controle");
    await connexion.query("SET SESSION foreign_key_checks = 0");
    try {
        return await operation();
    } finally {
        await connexion.query(`SET SESSION foreign_key_checks = ${Number(controle) === 1 ? 1 : 0}`);
    }
}
