/**
 * Rôle : insertions par lots et dates du jeu fictif de la mesure EXP-08.
 */

export const ajouterJours = (iso, n) => {
    const date = new Date(`${iso}T00:00:00Z`);
    date.setUTCDate(date.getUTCDate() + n);
    return date.toISOString().slice(0, 10);
};

/** Lundi (UTC) de la semaine qui contient ce jour. */
export const lundiDu = (iso) => {
    const date = new Date(`${iso}T00:00:00Z`);
    date.setUTCDate(date.getUTCDate() - ((date.getUTCDay() + 6) % 7));
    return date.toISOString().slice(0, 10);
};

/** Premier lundi à partir de ce jour, lui compris. */
export const lundiDepuis = (iso) => {
    const date = new Date(`${iso}T00:00:00Z`);
    const delta = (8 - date.getUTCDay()) % 7;
    date.setUTCDate(date.getUTCDate() + delta);
    return date.toISOString().slice(0, 10);
};

export async function inserer(sequelize, table, colonnes, lignes) {
    const taille = 300;
    const liste = colonnes.join(", ");
    for (let i = 0; i < lignes.length; i += taille) {
        const part = lignes.slice(i, i + taille);
        const marques = part.map(() => `(${colonnes.map(() => "?").join(",")})`).join(",");
        await sequelize.query(`INSERT INTO \`${table}\` (${liste}) VALUES ${marques}`, { replacements: part.flat() });
    }
}

export async function un(sequelize, sql, replacements) {
    const [lignes] = await sequelize.query(sql, { replacements });
    return lignes[0];
}

/** Identifiant auto-incrémenté d'un INSERT, quel que soit le format renvoyé par Sequelize. */
export async function insererUn(sequelize, sql, replacements) {
    const retour = await sequelize.query(sql, { replacements });
    const tete = Array.isArray(retour) ? retour[0] : retour;
    if (typeof tete === "number") return tete;
    if (tete && typeof tete.insertId === "number") return tete.insertId;
    throw new Error("Identifiant d'insertion illisible.");
}
