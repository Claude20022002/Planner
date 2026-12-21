// VSC-08 : crée le registre d'évaluation vide dans la base de chaque école.
import { DataTypes, QueryTypes } from "sequelize";

const CONTEXTES = "ContextesEvaluation";
const MAQUETTES = "MaquettesEvaluation";
const MODULES = "ModulesEvaluation";
const EPREUVES = "EpreuvesEvaluation";
const INSCRIPTIONS = "InscriptionsEvaluation";
const INSCRIPTIONS_MODULES = "InscriptionsModulesEvaluation";
const MANDATS = "MandatsEvaluation";
const MEMBRES = "MembresJuryEvaluation";
const NOTES = "NotesEvaluation";
const PUBLICATIONS = "PublicationsEvaluation";
const HISTORIQUE = "HistoriqueEvaluation";
const RESULTATS = "ResultatsEvaluation";
const RELEVES = "RelevesEvaluation";

const requis = (type) => ({ type, allowNull: false });
const cle = { ...requis(DataTypes.INTEGER), primaryKey: true, autoIncrement: true };
const entier = requis(DataTypes.INTEGER);
const numero = requis(DataTypes.INTEGER.UNSIGNED);
const montant = requis(DataTypes.DECIMAL(14, 6));
const date = requis(DataTypes.DATE);
const json = requis(DataTypes.JSON);
const texte = (longueur) => requis(DataTypes.STRING(longueur));
const choix = (...valeurs) => requis(DataTypes.ENUM(...valeurs));
const reference = (model, key, allowNull = false) => ({
    type: DataTypes.INTEGER, allowNull, references: { model, key }, onDelete: "RESTRICT",
});
const compte = (facultatif = false) => reference("Users", "id_user", facultatif);

// Fige les colonnes créées par 0119 pour les installations et les reprises.
const tables = [
    [CONTEXTES, {
        id_contexte: cle,
        id_annee: reference("AnneesUniversitaires", "id_annee"),
        id_periode: reference("Periodes", "id_periode"),
        id_filiere: reference("Filiere", "id_filiere"),
        niveau: texte(255),
        semestre_cursus: texte(32),
        etat: { ...choix("brouillon", "saisie_ouverte", "remis", "delibere", "publie"), defaultValue: "brouillon" },
        revision: { ...numero, defaultValue: 1 },
        id_publication_active: DataTypes.INTEGER,
    }],
    [MAQUETTES, {
        id_maquette: cle,
        id_contexte: reference(CONTEXTES, "id_contexte"),
        version: numero,
        echelle: montant,
        regles: json,
        validee_par: compte(true),
        validee_le: DataTypes.DATE,
    }],
    [MODULES, {
        id_module: cle,
        id_contexte: entier,
        id_maquette: entier,
        id_cours: reference("Cours", "id_cours"),
        libelle: texte(255),
        coefficient: montant,
        credits: montant,
        ordre: numero,
    }],
    [EPREUVES, {
        id_epreuve: cle,
        id_module: reference(MODULES, "id_module"),
        libelle: texte(255),
        bareme: montant,
        coefficient: montant,
        ordre: numero,
        obligatoire: { ...requis(DataTypes.BOOLEAN), defaultValue: true },
        regle_rattrapage: DataTypes.JSON,
    }],
    [INSCRIPTIONS, {
        id_inscription: cle,
        id_contexte: reference(CONTEXTES, "id_contexte"),
        id_etudiant: reference("Etudiants", "id_user"),
        groupes: json,
    }],
    [INSCRIPTIONS_MODULES, {
        id_inscription_module: cle,
        id_contexte: entier,
        id_inscription: entier,
        id_module: entier,
        groupes: json,
    }],
    [MANDATS, {
        id_mandat: cle,
        id_user: compte(),
        id_epreuve: reference(EPREUVES, "id_epreuve"),
        id_groupe: reference("Groupes", "id_groupe"),
        accorde_par: compte(),
        commence_le: date,
        termine_le: DataTypes.DATE,
        termine_par: compte(true),
    }],
    [MEMBRES, {
        id_membre: cle,
        id_contexte: reference(CONTEXTES, "id_contexte"),
        id_user: compte(),
        peut_deliberer: { ...requis(DataTypes.BOOLEAN), defaultValue: false },
        peut_publier: { ...requis(DataTypes.BOOLEAN), defaultValue: false },
        designe_par: compte(),
        commence_le: date,
        termine_le: DataTypes.DATE,
        termine_par: compte(true),
    }],
    [NOTES, {
        id_note: cle,
        id_module: entier,
        id_inscription_module: entier,
        id_epreuve: entier,
        tentative: requis(DataTypes.TINYINT.UNSIGNED),
        revision: numero,
        etat: { ...choix("a_saisir", "absent", "note"), defaultValue: "a_saisir" },
        valeur: DataTypes.DECIMAL(14, 6),
        motif_absence: DataTypes.STRING(80),
        saisi_par: compte(true),
        saisi_le: DataTypes.DATE,
    }],
    [PUBLICATIONS, {
        id_publication: cle,
        id_contexte: entier,
        id_maquette: entier,
        revision: numero,
        delibere_par: compte(),
        delibere_le: date,
        publie_par: compte(),
        publie_le: date,
    }],
    [HISTORIQUE, {
        id_historique: cle,
        id_contexte: reference(CONTEXTES, "id_contexte"),
        id_publication: DataTypes.INTEGER,
        revision: numero,
        id_acteur: compte(),
        action: texte(80),
        motif: DataTypes.TEXT,
        avant: DataTypes.JSON,
        apres: DataTypes.JSON,
        le: date,
    }],
    [RESULTATS, {
        id_resultat: cle,
        id_contexte: entier,
        id_publication: entier,
        id_inscription: entier,
        id_etudiant: entier,
        lignes_modules: json,
        moyenne_semestre: DataTypes.DECIMAL(14, 2),
        credits_acquis: montant,
        decision: texte(80),
    }],
    [RELEVES, {
        id_releve: cle,
        id_resultat: reference(RESULTATS, "id_resultat"),
        id_modele: reference("ModelesDocuments", "id_modele"),
        id_document: reference("DocumentsDelivres", "id_document"),
    }],
];

const index = [
    [CONTEXTES, "vsc08_contexte_unique", ["id_annee", "id_periode", "id_filiere", "niveau", "semestre_cursus"], true],
    [MAQUETTES, "vsc08_maquette_version", ["id_contexte", "version"], true],
    [MAQUETTES, "vsc08_maquette_contexte", ["id_contexte", "id_maquette"], true],
    [MODULES, "vsc08_module_cours", ["id_maquette", "id_cours"], true],
    [MODULES, "vsc08_module_contexte", ["id_contexte", "id_module"], true],
    [MODULES, "vsc08_module_ordre", ["id_maquette", "ordre", "id_module"]],
    [EPREUVES, "vsc08_epreuve_module", ["id_module", "id_epreuve"], true],
    [EPREUVES, "vsc08_epreuve_ordre", ["id_module", "ordre", "id_epreuve"]],
    [INSCRIPTIONS, "vsc08_inscription_etudiant", ["id_contexte", "id_etudiant"], true],
    [INSCRIPTIONS, "vsc08_inscription_contexte", ["id_contexte", "id_inscription"], true],
    [INSCRIPTIONS, "vsc08_inscription_identite", ["id_contexte", "id_inscription", "id_etudiant"], true],
    [INSCRIPTIONS_MODULES, "vsc08_inscription_module_unique", ["id_inscription", "id_module"], true],
    [INSCRIPTIONS_MODULES, "vsc08_inscription_module_lien", ["id_module", "id_inscription_module"], true],
    [MANDATS, "vsc08_mandat_debut", ["id_user", "id_epreuve", "id_groupe", "commence_le"], true],
    [MEMBRES, "vsc08_jury_debut", ["id_contexte", "id_user", "commence_le"], true],
    [NOTES, "vsc08_note_tentative", ["id_inscription_module", "id_epreuve", "tentative", "revision"], true],
    [PUBLICATIONS, "vsc08_publication_revision", ["id_contexte", "revision"], true],
    [PUBLICATIONS, "vsc08_publication_contexte", ["id_contexte", "id_publication"], true],
    [HISTORIQUE, "vsc08_historique_revision", ["id_contexte", "revision", "le"]],
    [RESULTATS, "vsc08_resultat_unique", ["id_publication", "id_inscription"], true],
    [RESULTATS, "vsc08_resultat_etudiant", ["id_etudiant", "id_contexte", "id_publication"]],
    [RELEVES, "vsc08_releve_emission", ["id_resultat", "id_modele"], true],
    [RELEVES, "vsc08_releve_document", ["id_document"], true],
];

const publicationActive = "vsc08_fk_publication_active";
const liens = [
    [MODULES, "vsc08_fk_module_maquette", ["id_contexte", "id_maquette"], MAQUETTES, ["id_contexte", "id_maquette"]],
    [INSCRIPTIONS_MODULES, "vsc08_fk_inscription_module", ["id_contexte", "id_module"], MODULES, ["id_contexte", "id_module"]],
    [INSCRIPTIONS_MODULES, "vsc08_fk_inscription_contexte", ["id_contexte", "id_inscription"], INSCRIPTIONS, ["id_contexte", "id_inscription"]],
    [NOTES, "vsc08_fk_note_epreuve", ["id_module", "id_epreuve"], EPREUVES, ["id_module", "id_epreuve"]],
    [NOTES, "vsc08_fk_note_inscription", ["id_module", "id_inscription_module"], INSCRIPTIONS_MODULES, ["id_module", "id_inscription_module"]],
    [PUBLICATIONS, "vsc08_fk_publication_maquette", ["id_contexte", "id_maquette"], MAQUETTES, ["id_contexte", "id_maquette"]],
    [HISTORIQUE, "vsc08_fk_historique_publication", ["id_contexte", "id_publication"], PUBLICATIONS, ["id_contexte", "id_publication"]],
    [RESULTATS, "vsc08_fk_resultat_publication", ["id_contexte", "id_publication"], PUBLICATIONS, ["id_contexte", "id_publication"]],
    [RESULTATS, "vsc08_fk_resultat_inscription", ["id_contexte", "id_inscription", "id_etudiant"], INSCRIPTIONS, ["id_contexte", "id_inscription", "id_etudiant"]],
    [CONTEXTES, publicationActive, ["id_contexte", "id_publication_active"], PUBLICATIONS, ["id_contexte", "id_publication"]],
];

const verifications = [
    [CONTEXTES, "vsc08_contexte_revision", "revision > 0"],
    [MAQUETTES, "vsc08_maquette_valeurs", "version > 0 AND echelle > 0"],
    [MODULES, "vsc08_module_valeurs", "coefficient > 0 AND credits >= 0"],
    [EPREUVES, "vsc08_epreuve_valeurs", "bareme > 0 AND coefficient > 0"],
    [MANDATS, "vsc08_mandat_dates", "termine_le IS NULL OR termine_le >= commence_le"],
    [MEMBRES, "vsc08_jury_dates", "termine_le IS NULL OR termine_le >= commence_le"],
    [NOTES, "vsc08_note_revision", "tentative IN (1, 2) AND revision > 0"],
    [NOTES, "vsc08_note_valeur", `(etat = 'note' AND valeur IS NOT NULL AND valeur >= 0)
        OR (etat IN ('a_saisir', 'absent') AND valeur IS NULL)`],
    [NOTES, "vsc08_note_motif", "etat = 'absent' OR motif_absence IS NULL"],
    [PUBLICATIONS, "vsc08_publication_dates", "revision > 0 AND publie_le >= delibere_le"],
    [RESULTATS, "vsc08_resultat_valeurs", "credits_acquis >= 0 AND (moyenne_semestre IS NULL OR moyenne_semestre >= 0)"],
];

const dates = { createdAt: date, updatedAt: date };

const contrainteExiste = async (sequelize, table, nom) => {
    const contraintes = await sequelize.query(
        "SELECT 1 FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = ? AND CONSTRAINT_NAME = ?",
        { replacements: [table, nom], type: QueryTypes.SELECT },
    );
    return contraintes.length > 0;
};

export const up = async ({ queryInterface, sequelize = queryInterface.sequelize }) => {
    for (const [table, colonnes] of tables) {
        if (!(await queryInterface.tableExists(table))) {
            await queryInterface.createTable(table, { ...colonnes, ...dates });
        }
    }
    for (const [table, name, champs, unique = false] of index) {
        if (!(await queryInterface.showIndex(table)).some((existant) => existant.name === name)) {
            await queryInterface.addIndex(table, champs, { name, unique });
        }
    }
    for (const [table, name, fields, cible, colonnes] of liens) {
        if (!(await contrainteExiste(sequelize, table, name))) {
            await queryInterface.addConstraint(table, {
                name, fields, type: "foreign key", references: { table: cible, fields: colonnes }, onDelete: "RESTRICT",
            });
        }
    }
    for (const [table, nom, expression] of verifications) {
        if (!(await contrainteExiste(sequelize, table, nom))) {
            await sequelize.query(`ALTER TABLE \`${table}\` ADD CONSTRAINT \`${nom}\` CHECK (${expression})`);
        }
    }
};

export const down = async ({ queryInterface, sequelize = queryInterface.sequelize }) => {
    const presentes = [];
    for (const [table] of tables) {
        if (!(await queryInterface.tableExists(table))) continue;
        const [{ present }] = await sequelize.query(
            `SELECT EXISTS (SELECT 1 FROM \`${table}\`) AS present`, { type: QueryTypes.SELECT },
        );
        if (Number(present)) throw new Error(`0119 : retour arrière refusé, la table ${table} contient des lignes.`);
        presentes.push(table);
    }
    if (presentes.includes(CONTEXTES) && await contrainteExiste(sequelize, CONTEXTES, publicationActive)) {
        await queryInterface.removeConstraint(CONTEXTES, publicationActive);
    }
    for (const table of presentes.reverse()) await queryInterface.dropTable(table);
};
