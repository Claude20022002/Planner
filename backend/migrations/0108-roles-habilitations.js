/**
 * ADM-01, lot a : rôles métier cumulables et portée du responsable pédagogique (plan
 * docs/conception/administration/adm-01-roles-habilitations.md, § 6). Étendre puis contracter :
 * Users.role et ResponsablesFilieres restent, et restent écrits (valeur de compatibilité).
 *
 * Montée : deux tables ; reprise des comptes (étudiant, enseignant, admin → six rôles du personnel,
 * responsable de filière → rôle 4 à portée filière) ; valeur « personnel » ajoutée à Users.role ;
 * vérifications (tout compte actif a un rôle, un administrateur système actif s'il y avait un admin
 * actif) ; événement « roles_repris » au journal ; avis V1 (double authentification à configurer).
 * Descente : refusée dès qu'un rôle a été attribué hors de la migration.
 */
import { DataTypes } from "sequelize";
import { accorder } from "../../shared/accords.js";

// Valeurs figées à la date de la migration (services/habilitations/codes.js, config/referentiel.js) :
// une migration ne change pas quand le code évolue
const ROLES_PERSONNEL = ["admin_systeme", "direction", "scolarite", "resp_pedagogique", "resp_salles", "comptabilite"];
const CODES_ROLES = [...ROLES_PERSONNEL, "enseignant", "etudiant", "parent"];
const TYPES_PORTEE = ["ecole", "filiere", "filiere_niveau", "cycle"];
const CYCLES = ["prepa", "licence", "ingenieur", "master", "executive"];

const ENUM_ANCIEN = "ENUM('admin','enseignant','etudiant')";
const ENUM_NOUVEAU = "ENUM('admin','enseignant','etudiant','personnel')";
const colonneRole = (enumeration) => `ALTER TABLE Users MODIFY \`role\` ${enumeration} COLLATE utf8mb4_unicode_ci DEFAULT 'etudiant'`;

const creerTables = async (queryInterface, sequelize) => {
    await queryInterface.createTable("RolesComptes", {
        id_user: { type: DataTypes.INTEGER, primaryKey: true, references: { model: "Users", key: "id_user" }, onDelete: "CASCADE", onUpdate: "CASCADE" },
        role: { type: DataTypes.ENUM(...CODES_ROLES), primaryKey: true },
        attribue_par: { type: DataTypes.INTEGER, allowNull: true },
        attribue_le: { type: DataTypes.DATE, allowNull: false },
    });
    await queryInterface.createTable("PorteesRoles", {
        id_portee: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        id_user: { type: DataTypes.INTEGER, allowNull: false },
        // Même énumération que RolesComptes (clé étrangère composée) ; le service n'y écrit que le rôle 4
        role: { type: DataTypes.ENUM(...CODES_ROLES), allowNull: false },
        type: { type: DataTypes.ENUM(...TYPES_PORTEE), allowNull: false },
        id_filiere: { type: DataTypes.INTEGER, allowNull: true, references: { model: "Filiere", key: "id_filiere" }, onDelete: "CASCADE", onUpdate: "CASCADE" },
        niveau: { type: DataTypes.STRING, allowNull: true },
        cycle: { type: DataTypes.ENUM(...CYCLES), allowNull: true },
    });
    // Retirer le rôle retire ses portées (clé composée : hors de portée de queryInterface)
    await sequelize.query(
        "ALTER TABLE PorteesRoles ADD CONSTRAINT portees_roles_role_compte FOREIGN KEY (id_user, role) REFERENCES RolesComptes (id_user, role) ON DELETE CASCADE ON UPDATE CASCADE"
    );
    await queryInterface.addIndex("PorteesRoles", ["id_user", "role", "type", "id_filiere", "niveau", "cycle"], { unique: true, name: "portees_roles_unique" });
};

const supprimerTables = async (queryInterface) => {
    await queryInterface.dropTable("PorteesRoles");
    await queryInterface.dropTable("RolesComptes");
};

/** Reprise des comptes, en une transaction : annulée si une vérification échoue. */
const reprendre = async (sequelize, transaction) => {
    const q = (sql, replacements = {}) => sequelize.query(sql, { replacements, transaction });
    const [[{ maintenant }]] = await q("SELECT NOW() AS maintenant");
    const role = (code, ancien) =>
        q(`INSERT INTO RolesComptes (id_user, role, attribue_par, attribue_le) SELECT id_user, :code, NULL, :maintenant FROM Users WHERE role = :ancien`, { code, ancien, maintenant });
    await role("etudiant", "etudiant");
    await role("enseignant", "enseignant");
    for (const code of ROLES_PERSONNEL) await role(code, "admin");
    await q("INSERT INTO PorteesRoles (id_user, role, type) SELECT id_user, 'resp_pedagogique', 'ecole' FROM Users WHERE role = 'admin'");

    // Responsables de filière (comptes non étudiants) : rôle 4 à portée filière, le compte garde le sien
    const conditionResponsable = "FROM ResponsablesFilieres r JOIN Users u ON u.id_user = r.id_user WHERE u.role <> 'etudiant'";
    await q(`INSERT IGNORE INTO RolesComptes (id_user, role, attribue_par, attribue_le) SELECT DISTINCT r.id_user, 'resp_pedagogique', NULL, :maintenant ${conditionResponsable}`, { maintenant });
    await q(`INSERT INTO PorteesRoles (id_user, role, type, id_filiere) SELECT r.id_user, 'resp_pedagogique', 'filiere', r.id_filiere ${conditionResponsable}`);

    // Vérifications avant de valider
    const [[{ sansRole }]] = await q("SELECT COUNT(*) AS sansRole FROM Users u WHERE u.actif = 1 AND NOT EXISTS (SELECT 1 FROM RolesComptes rc WHERE rc.id_user = u.id_user)");
    if (Number(sansRole) > 0) throw new Error(`0108 : ${accorder(sansRole, "compte actif sans rôle", "comptes actifs sans rôle")} après la reprise`);
    const [[{ adminsActifs }]] = await q("SELECT COUNT(*) AS adminsActifs FROM Users WHERE role = 'admin' AND actif = 1");
    const [[{ systemesActifs }]] = await q(
        "SELECT COUNT(*) AS systemesActifs FROM RolesComptes rc JOIN Users u ON u.id_user = rc.id_user WHERE rc.role = 'admin_systeme' AND u.actif = 1"
    );
    if (Number(adminsActifs) > 0 && Number(systemesActifs) === 0) throw new Error("0108 : aucun administrateur système actif après la reprise");

    // Journal : comptes par rôle, anciens responsables qui devront configurer la double authentification (V1).
    // Une base neuve n'a rien à reprendre : elle reste sans ligne au journal, comme toute base neuve du
    // dépôt (tests/integration/baseNeuve.test.js).
    const [parRole] = await q("SELECT role, COUNT(*) AS total FROM RolesComptes GROUP BY role");
    const [aConfigurer] = await q(
        `SELECT DISTINCT u.id_user, u.nom, u.prenom ${conditionResponsable} AND u.actif = 1 AND u.role <> 'admin' AND (u.mfa_active IS NULL OR u.mfa_active = 0)`
    );
    if (parRole.length > 0) {
        const details = {
            comptes_par_role: Object.fromEntries(parRole.map((l) => [l.role, Number(l.total)])),
            administrateur_systeme_exige: Number(adminsActifs) > 0,
            double_authentification_a_configurer: aConfigurer.map((u) => u.id_user),
        };
        await q("INSERT INTO JournalSecurite (evenement, details, createdAt) VALUES ('roles_repris', :details, :maintenant)", { details: JSON.stringify(details), maintenant });
    }

    // Avis V1 : chaque ancien responsable, puis un résumé pour chaque administrateur système
    const avis = (idUser, titre, message) =>
        q(
            "INSERT INTO Notifications (titre, message, type_notification, lue, lien, date_envoi, id_user, createdAt, updatedAt) VALUES (:titre, :message, 'warning', 0, '/securite', :maintenant, :idUser, :maintenant, :maintenant)",
            { idUser, titre, message, maintenant }
        );
    for (const u of aConfigurer) {
        await avis(u.id_user, "Double authentification à configurer", "Vous êtes responsable pédagogique : la double authentification devient obligatoire pour votre compte. Configurez-la depuis la page « Sécurité ».");
    }
    if (aConfigurer.length > 0) {
        const noms = aConfigurer.map((u) => `${u.prenom ?? ""} ${u.nom ?? ""}`.trim()).join(", ");
        const [systemes] = await q("SELECT rc.id_user FROM RolesComptes rc JOIN Users u ON u.id_user = rc.id_user WHERE rc.role = 'admin_systeme' AND u.actif = 1");
        for (const { id_user } of systemes) {
            await avis(id_user, "Rôles repris : double authentification à configurer", `Responsables pédagogiques qui devront configurer la double authentification à leur prochaine connexion : ${noms}.`);
        }
    }
};

export const up = async ({ queryInterface, sequelize }) => {
    await creerTables(queryInterface, sequelize);
    await sequelize.query(colonneRole(ENUM_NOUVEAU));
    try {
        await sequelize.transaction((transaction) => reprendre(sequelize, transaction));
    } catch (erreur) {
        // Le schéma ne se défait pas avec la transaction (MySQL valide chaque ordre de structure) : retrait à la main
        await supprimerTables(queryInterface);
        await sequelize.query(colonneRole(ENUM_ANCIEN));
        throw erreur;
    }
};

export const down = async ({ queryInterface, sequelize }) => {
    const compter = async (sql) => Number((await sequelize.query(sql))[0][0].total);
    const attribues = await compter("SELECT COUNT(*) AS total FROM RolesComptes WHERE attribue_par IS NOT NULL");
    const personnel = await compter("SELECT COUNT(*) AS total FROM Users WHERE role = 'personnel'");
    if (attribues > 0 || personnel > 0) {
        throw new Error(
            `0108 (descente) : ${accorder(attribues, "rôle attribué", "rôles attribués")} hors de la migration, ` +
                `${accorder(personnel, "compte", "comptes")} « personnel ». ` +
                "L'ancien code donnerait à ces comptes des droits qu'ils n'ont pas : corriger en avant (plan, § 10)."
        );
    }
    await supprimerTables(queryInterface);
    await sequelize.query(colonneRole(ENUM_ANCIEN));
};
