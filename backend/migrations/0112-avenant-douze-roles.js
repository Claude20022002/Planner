/**
 * ADM-01, avenant des douze rôles : les quatre derniers rôles et la date de fin de l'observateur
 * (plan docs/conception/administration/adm-01-roles-habilitations.md, § 4.1, § 4.3 et § 6).
 *
 * La 0108 avait livré le socle à neuf codes. Le point V10 de l'avenant prévoyait de la modifier sur
 * place, parce qu'elle n'avait jamais quitté sa branche ; elle a été fusionnée le 7 déc. (#395) et
 * s'applique sur les bases existantes : on étend donc **en avant**, sans toucher à 0108.
 *
 * Montée : énumérations des deux tables élargies aux treize codes (la contrainte de clé étrangère qui
 * les lie est retirée puis reposée) ; colonne `fin_le` (indexée) sur RolesComptes ; reprise des
 * comptes — les comptes `admin` repris passent à **huit rôles** (A15) et un responsable de filière
 * reçoit le rôle 9 à portée filière (réponse 2, A1) ; journal « roles_avenant ».
 * Descente : refusée dès qu'un rôle d'avenant a été attribué par un administrateur système ou qu'une
 * date de fin est posée, parce que l'ancien code ne saurait plus les lire ; sinon retrait des rôles
 * repris ici, de la colonne, de l'index et des quatre codes.
 */
import { DataTypes } from "sequelize";
import { accorder } from "../../shared/accords.js";

// Valeurs figées à la date de la migration (services/habilitations/codes.js) : une migration ne
// change pas quand le code évolue
const CODES_ANCIENS = ["admin_systeme", "direction", "scolarite", "resp_pedagogique", "resp_salles", "comptabilite", "enseignant", "etudiant", "parent"];
const CODES_AVENANT = ["resp_planification", "intervenant", "observateur", "vie_scolaire"];
const CODES_NOUVEAUX = ["admin_systeme", "direction", "scolarite", "resp_pedagogique", "resp_planification", "resp_salles", "comptabilite", "vie_scolaire", "enseignant", "intervenant", "observateur", "etudiant", "parent"];
const ROLES_REPRIS_ADMIN = ["resp_planification", "vie_scolaire"];

const enumSql = (codes) => `ENUM(${codes.map((c) => `'${c}'`).join(",")})`;
const modifierRole = (table, codes) => `ALTER TABLE \`${table}\` MODIFY \`role\` ${enumSql(codes)} COLLATE utf8mb4_unicode_ci NOT NULL`;
const CONTRAINTE = "portees_roles_role_compte";

/** La clé étrangère (id_user, role) gêne l'élargissement des deux énumérations : on la retire, puis on la repose. */
const retirerContrainte = async (sequelize) => {
    const [lignes] = await sequelize.query(
        "SELECT COUNT(*) AS total FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = 'PorteesRoles' AND CONSTRAINT_NAME = :nom AND CONSTRAINT_TYPE = 'FOREIGN KEY'",
        { replacements: { nom: CONTRAINTE } }
    );
    if (Number(lignes[0].total) === 0) return false;
    await sequelize.query(`ALTER TABLE PorteesRoles DROP FOREIGN KEY ${CONTRAINTE}`);
    return true;
};

const poserContrainte = (sequelize) =>
    sequelize.query(
        `ALTER TABLE PorteesRoles ADD CONSTRAINT ${CONTRAINTE} FOREIGN KEY (id_user, role) REFERENCES RolesComptes (id_user, role) ON DELETE CASCADE ON UPDATE CASCADE`
    );

/** MySQL valide chaque ordre de structure : le `up` doit pouvoir se rejouer après une coupure. */
const existeColonne = async (sequelize, table, colonne) => {
    const [lignes] = await sequelize.query(
        "SELECT COUNT(*) AS total FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = :table AND COLUMN_NAME = :colonne",
        { replacements: { table, colonne } }
    );
    return Number(lignes[0].total) > 0;
};

const existeIndex = async (sequelize, table, nom) => {
    const [lignes] = await sequelize.query(
        "SELECT COUNT(*) AS total FROM information_schema.STATISTICS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = :table AND INDEX_NAME = :nom",
        { replacements: { table, nom } }
    );
    return Number(lignes[0].total) > 0;
};

/** Comptes que la reprise peut toucher : ceux dont aucun rôle n'a été attribué par un administrateur. */
const SANS_ATTRIBUTION = "AND NOT EXISTS (SELECT 1 FROM RolesComptes x WHERE x.id_user = u.id_user AND x.attribue_par IS NOT NULL)";
const COMPTES_ADMIN_REPRIS = `FROM Users u WHERE u.role = 'admin' ${SANS_ATTRIBUTION}`;
const RESPONSABLES = `FROM ResponsablesFilieres r JOIN Users u ON u.id_user = r.id_user WHERE u.role <> 'etudiant' ${SANS_ATTRIBUTION}`;

/** Reprise des comptes, en une transaction : annulée si une vérification échoue. */
const reprendre = async (sequelize, transaction) => {
    const q = (sql, replacements = {}) => sequelize.query(sql, { replacements, transaction });
    const [[{ maintenant }]] = await q("SELECT NOW() AS maintenant");

    // A15 : les comptes `admin` repris reçoivent les rôles 9 et 12, à portée école
    for (const role of ROLES_REPRIS_ADMIN) {
        await q(`INSERT IGNORE INTO RolesComptes (id_user, role, attribue_par, attribue_le) SELECT u.id_user, :role, NULL, :maintenant ${COMPTES_ADMIN_REPRIS}`, { role, maintenant });
    }
    await q(`INSERT IGNORE INTO PorteesRoles (id_user, role, type) SELECT u.id_user, 'resp_planification', 'ecole' ${COMPTES_ADMIN_REPRIS}`);

    // A1, réponse 2 : un responsable de filière porte les rôles 4 (0108) et 9 à portée filière
    await q(`INSERT IGNORE INTO RolesComptes (id_user, role, attribue_par, attribue_le) SELECT DISTINCT r.id_user, 'resp_planification', NULL, :maintenant ${RESPONSABLES}`, { maintenant });
    await q(`INSERT IGNORE INTO PorteesRoles (id_user, role, type, id_filiere) SELECT r.id_user, 'resp_planification', 'filiere', r.id_filiere ${RESPONSABLES}`);

    // Vérifications : un rôle à portée sans portée n'ouvrirait rien (refus par défaut, § 4.3)
    const [[{ orphelins }]] = await q(
        "SELECT COUNT(*) AS orphelins FROM RolesComptes rc WHERE rc.role IN ('resp_pedagogique','resp_planification','observateur') AND NOT EXISTS (SELECT 1 FROM PorteesRoles p WHERE p.id_user = rc.id_user AND p.role = rc.role)"
    );
    if (Number(orphelins) > 0) {
        throw new Error(`0112 : ${accorder(orphelins, "rôle à portée sans portée", "rôles à portée sans portée")} après la reprise`);
    }

    // Journal, comme la 0108 : une base neuve n'a rien à reprendre et reste sans ligne
    const [parRole] = await q("SELECT role, COUNT(*) AS total FROM RolesComptes GROUP BY role");
    if (parRole.length === 0) return;
    const details = { comptes_par_role: Object.fromEntries(parRole.map((l) => [l.role, Number(l.total)])) };
    await q("INSERT INTO JournalSecurite (evenement, details, createdAt) VALUES ('roles_avenant', :details, :maintenant)", { details: JSON.stringify(details), maintenant });
};

export const up = async ({ queryInterface, sequelize }) => {
    const contrainte = await retirerContrainte(sequelize);
    await sequelize.query(modifierRole("RolesComptes", CODES_NOUVEAUX));
    await sequelize.query(modifierRole("PorteesRoles", CODES_NOUVEAUX));
    if (contrainte) await poserContrainte(sequelize);
    if (!(await existeColonne(sequelize, "RolesComptes", "fin_le"))) {
        await queryInterface.addColumn("RolesComptes", "fin_le", { type: DataTypes.DATE, allowNull: true });
    }
    if (!(await existeIndex(sequelize, "RolesComptes", "roles_comptes_fin_le"))) {
        await queryInterface.addIndex("RolesComptes", ["fin_le"], { name: "roles_comptes_fin_le" });
    }

    try {
        await sequelize.transaction((transaction) => reprendre(sequelize, transaction));
    } catch (erreur) {
        // Le schéma ne se défait pas avec la transaction (MySQL valide chaque ordre de structure)
        if (await existeIndex(sequelize, "RolesComptes", "roles_comptes_fin_le")) {
            await queryInterface.removeIndex("RolesComptes", "roles_comptes_fin_le");
        }
        if (await existeColonne(sequelize, "RolesComptes", "fin_le")) {
            await queryInterface.removeColumn("RolesComptes", "fin_le");
        }
        if (contrainte) await retirerContrainte(sequelize);
        await sequelize.query(modifierRole("PorteesRoles", CODES_ANCIENS));
        await sequelize.query(modifierRole("RolesComptes", CODES_ANCIENS));
        if (contrainte) await poserContrainte(sequelize);
        throw erreur;
    }
};

export const down = async ({ queryInterface, sequelize }) => {
    const compter = async (sql) => Number((await sequelize.query(sql))[0][0].total);
    const liste = CODES_AVENANT.map((c) => `'${c}'`).join(",");
    const attribues = await compter(`SELECT COUNT(*) AS total FROM RolesComptes WHERE attribue_par IS NOT NULL AND role IN (${liste})`);
    const dates = (await existeColonne(sequelize, "RolesComptes", "fin_le"))
        ? await compter("SELECT COUNT(*) AS total FROM RolesComptes WHERE fin_le IS NOT NULL")
        : 0;
    if (attribues > 0 || dates > 0) {
        throw new Error(
            `0112 (descente) : ${accorder(attribues, "rôle d'avenant attribué", "rôles d'avenant attribués")} hors de la migration, ` +
                `${accorder(dates, "date de fin posée", "dates de fin posées")}. ` +
                "L'ancien code ne saurait plus les lire : corriger en avant (plan, § 10)."
        );
    }
    // Les portées des lignes retirées partent avec elles (clé étrangère en cascade)
    await sequelize.query(`DELETE FROM RolesComptes WHERE role IN (${liste})`);
    if (await existeIndex(sequelize, "RolesComptes", "roles_comptes_fin_le")) {
        await queryInterface.removeIndex("RolesComptes", "roles_comptes_fin_le");
    }
    if (await existeColonne(sequelize, "RolesComptes", "fin_le")) {
        await queryInterface.removeColumn("RolesComptes", "fin_le");
    }

    const contrainte = await retirerContrainte(sequelize);
    await sequelize.query(modifierRole("PorteesRoles", CODES_ANCIENS));
    await sequelize.query(modifierRole("RolesComptes", CODES_ANCIENS));
    if (contrainte) await poserContrainte(sequelize);
};
