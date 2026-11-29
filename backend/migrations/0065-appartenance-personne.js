/**
 * L'élève sans compte dans sa classe (VSC-02, migration 0065) : `Appartenir` cesse d'exiger un compte.
 *
 * Jusqu'ici une ligne d'appartenance portait `id_user_etudiant` et une clé étrangère vers `Etudiants` :
 * un enfant de six ans, qui n'a pas de compte (Q-14, Q-20), ne pouvait donc pas être assis dans une
 * classe, et n'apparaissait pas dans l'emploi du temps de celle-ci.
 *
 * Trois temps, sans rien casser de l'existant :
 *   1. la table reçoit une clé propre (`id_appartenance`) et deux colonnes facultatives : le compte
 *      (l'existant, `id_user_etudiant`) et la personne (la nouvelle porte, `id_personne`) ;
 *   2. les appartenances déjà en base rejoignent la personne de leur compte, quand elle existe : les
 *      deux lectures donnent alors le même élève ;
 *   3. deux index uniques empêchent le doublon d'un même élève dans une même classe, par l'une ou
 *      l'autre porte.
 *
 * La descente refuse de s'exécuter quand un élève de la table n'existe que par sa personne : elle ne
 * supprime pas la classe d'un enfant pour revenir en arrière.
 */

export const up = async ({ queryInterface }) => {
    // L'index qui remplace la clé primaire pour la clé étrangère vers `Etudiants` (ibfk_1)
    await queryInterface.sequelize.query(
        "ALTER TABLE Appartenir ADD UNIQUE KEY appartenir_etudiant_groupe (id_user_etudiant, id_groupe)"
    );
    // La clé propre remplace la clé composée en une seule instruction : MySQL 8.4 exige qu'une
    // colonne auto-incrémentée soit une clé, et la pose en deux temps laisserait un index unique
    // redondant à côté de la clé primaire
    await queryInterface.sequelize.query(
        "ALTER TABLE Appartenir DROP PRIMARY KEY, ADD COLUMN id_appartenance INT NOT NULL AUTO_INCREMENT PRIMARY KEY"
    );
    await queryInterface.sequelize.query(
        "ALTER TABLE Appartenir MODIFY id_user_etudiant INT NULL"
    );
    await queryInterface.sequelize.query(`
        ALTER TABLE Appartenir
            ADD COLUMN id_personne INT NULL,
            ADD UNIQUE KEY appartenir_personne_groupe (id_personne, id_groupe),
            ADD CONSTRAINT appartenir_personne_fk FOREIGN KEY (id_personne)
                REFERENCES Personnes (id_personne) ON DELETE CASCADE ON UPDATE CASCADE
    `);

    // Les appartenances existantes rejoignent leur personne : une seule ligne par élève et par classe
    await queryInterface.sequelize.query(`
        UPDATE Appartenir a
        JOIN Personnes p ON p.id_user = a.id_user_etudiant
        SET a.id_personne = p.id_personne
        WHERE a.id_personne IS NULL
    `);
};

export const down = async ({ queryInterface }) => {
    const [orphelines] = await queryInterface.sequelize.query(
        "SELECT COUNT(*) AS total FROM Appartenir WHERE id_personne IS NOT NULL AND id_user_etudiant IS NULL"
    );
    if (Number(orphelines[0].total) > 0) {
        throw new Error(
            "0065 (descente) : des appartenances ne tiennent que par la personne ; donnez-leur un compte, ou retirez-les, avant de redescendre"
        );
    }

    await queryInterface.sequelize.query("ALTER TABLE Appartenir DROP FOREIGN KEY appartenir_personne_fk");
    await queryInterface.sequelize.query("ALTER TABLE Appartenir DROP INDEX appartenir_personne_groupe, DROP COLUMN id_personne");
    await queryInterface.sequelize.query("ALTER TABLE Appartenir MODIFY id_user_etudiant INT NOT NULL");
    // La clé propre redevient une simple colonne, puis la clé composée reprend sa place
    await queryInterface.sequelize.query("ALTER TABLE Appartenir MODIFY id_appartenance INT NOT NULL");
    await queryInterface.sequelize.query(
        "ALTER TABLE Appartenir DROP PRIMARY KEY, ADD PRIMARY KEY (id_user_etudiant, id_groupe)"
    );
    // L'index unique part en dernier : la clé étrangère vers `Etudiants` (ibfk_1) s'appuie sur ses
    // colonnes, et seule la clé primaire retrouvée peut la porter
    await queryInterface.sequelize.query("ALTER TABLE Appartenir DROP INDEX appartenir_etudiant_groupe");
    await queryInterface.sequelize.query("ALTER TABLE Appartenir DROP COLUMN id_appartenance");
};