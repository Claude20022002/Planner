// Relève le schéma et les compteurs MySQL sans les statistiques de la base.
export const estHistoriqueMigrations = (nom) => nom.toLowerCase() === "sequelizemeta";

const requetes = {
    tables: `SELECT TABLE_NAME AS nom, TABLE_TYPE AS type, ENGINE AS moteur,
                    TABLE_COLLATION AS collation, ROW_FORMAT AS format, CREATE_OPTIONS AS options
               FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE()
               ORDER BY BINARY TABLE_NAME`,
    colonnes: `SELECT TABLE_NAME AS tableNom, COLUMN_NAME AS nom, DATA_TYPE AS type, COLUMN_TYPE,
                     COLUMN_DEFAULT, IS_NULLABLE, CHARACTER_SET_NAME, COLLATION_NAME, EXTRA,
                     GENERATION_EXPRESSION, SRS_ID
                FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE()
                ORDER BY BINARY TABLE_NAME, ORDINAL_POSITION`,
    index: `SELECT TABLE_NAME, INDEX_NAME, SEQ_IN_INDEX, NON_UNIQUE, COLUMN_NAME, COLLATION,
                   SUB_PART, INDEX_TYPE, IS_VISIBLE, EXPRESSION
              FROM information_schema.STATISTICS WHERE TABLE_SCHEMA = DATABASE()
              ORDER BY BINARY TABLE_NAME, BINARY INDEX_NAME, SEQ_IN_INDEX`,
    contraintes: `SELECT TABLE_NAME, CONSTRAINT_NAME, CONSTRAINT_TYPE, ENFORCED
                    FROM information_schema.TABLE_CONSTRAINTS WHERE TABLE_SCHEMA = DATABASE()
                    ORDER BY BINARY TABLE_NAME, BINARY CONSTRAINT_NAME, CONSTRAINT_TYPE`,
    cles: `SELECT TABLE_NAME, CONSTRAINT_NAME, COLUMN_NAME, ORDINAL_POSITION,
                  POSITION_IN_UNIQUE_CONSTRAINT, REFERENCED_TABLE_SCHEMA, REFERENCED_TABLE_NAME,
                  REFERENCED_COLUMN_NAME
             FROM information_schema.KEY_COLUMN_USAGE WHERE TABLE_SCHEMA = DATABASE()
             ORDER BY BINARY TABLE_NAME, BINARY CONSTRAINT_NAME, ORDINAL_POSITION`,
    references: `SELECT TABLE_NAME, CONSTRAINT_NAME, UNIQUE_CONSTRAINT_SCHEMA, UNIQUE_CONSTRAINT_NAME,
                        REFERENCED_TABLE_NAME, MATCH_OPTION, UPDATE_RULE, DELETE_RULE
                   FROM information_schema.REFERENTIAL_CONSTRAINTS WHERE CONSTRAINT_SCHEMA = DATABASE()
                   ORDER BY BINARY TABLE_NAME, BINARY CONSTRAINT_NAME`,
    conditions: `SELECT CONSTRAINT_NAME, CHECK_CLAUSE
                   FROM information_schema.CHECK_CONSTRAINTS WHERE CONSTRAINT_SCHEMA = DATABASE()
                   ORDER BY BINARY CONSTRAINT_NAME`,
    vues: `SELECT TABLE_NAME, VIEW_DEFINITION, CHECK_OPTION, SECURITY_TYPE, DEFINER,
                  CHARACTER_SET_CLIENT, COLLATION_CONNECTION
             FROM information_schema.VIEWS WHERE TABLE_SCHEMA = DATABASE()
             ORDER BY BINARY TABLE_NAME`,
    partitions: `SELECT TABLE_NAME, PARTITION_NAME, SUBPARTITION_NAME, PARTITION_METHOD,
                        SUBPARTITION_METHOD, PARTITION_EXPRESSION, SUBPARTITION_EXPRESSION,
                        PARTITION_DESCRIPTION
                   FROM information_schema.PARTITIONS
                   WHERE TABLE_SCHEMA = DATABASE() AND PARTITION_NAME IS NOT NULL
                   ORDER BY BINARY TABLE_NAME, PARTITION_ORDINAL_POSITION, SUBPARTITION_ORDINAL_POSITION`,
    declencheurs: `SELECT TRIGGER_NAME FROM information_schema.TRIGGERS
                     WHERE TRIGGER_SCHEMA = DATABASE() ORDER BY BINARY TRIGGER_NAME`,
};

export async function lireSchema(connexion) {
    const rubriques = await Promise.all(Object.entries(requetes).map(async ([rubrique, sql]) => {
        const [lignes] = await connexion.query(sql);
        return [rubrique, lignes];
    }));
    return Object.fromEntries(rubriques);
}

export async function lireCompteurs(connexion) {
    const [lignes] = await connexion.query(
        `SELECT TABLE_NAME AS nom, CAST(AUTO_INCREMENT AS CHAR) AS prochain
           FROM information_schema.TABLES
           WHERE TABLE_SCHEMA = DATABASE() AND AUTO_INCREMENT IS NOT NULL`,
    );
    return lignes;
}
