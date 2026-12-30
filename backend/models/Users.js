import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

const Users = sequelize.define(
    "Users",
    {
        id_user: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },
        nom: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        prenom: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        // Identifiant de connexion, donné par l'école (VSC-03, décision Q-20) : c'est lui qui sert à
        // se connecter. L'adresse devient facultative ; aucune n'est inventée.
        identifiant: {
            type: DataTypes.STRING(255),
            unique: true,
            allowNull: false,
        },
        email: {
            type: DataTypes.STRING,
            unique: true,
            allowNull: true,
        },
        // Valeur de compatibilité (ADM-01, V2) : les droits viennent de RolesComptes ; « personnel »
        // (un rôle du personnel sans administrateur système ni enseignant) n'ouvre rien dans l'ancien code
        role: {
            type: DataTypes.ENUM("admin", "enseignant", "etudiant", "personnel"),
            defaultValue: "etudiant",
        },
        telephone: DataTypes.STRING,
        actif: {
            type: DataTypes.BOOLEAN,
            defaultValue: true,
        },
        password_hash: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        // Compte créé par l'administration : mot de passe à choisir à la première connexion
        must_change_password: {
            type: DataTypes.BOOLEAN,
            defaultValue: false,
        },
        avatar_url: DataTypes.TEXT, // Utiliser TEXT au lieu de STRING pour permettre les images base64 longues
        // Double authentification (services/mfa.js) : secret TOTP chiffré, état, dernier pas utilisé
        mfa_secret: { type: DataTypes.STRING(255), allowNull: true },
        mfa_active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
        mfa_dernier_pas: { type: DataTypes.BIGINT, allowNull: true },
        // Désactivation programmée (lot ME-17) : date d'effet, motif, préavis voulu et envoyé
        desactivation_prevue_le: { type: DataTypes.DATEONLY, allowNull: true },
        desactivation_motif: { type: DataTypes.STRING(20), allowNull: true },
        desactivation_preavis: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
        preavis_envoye_le: { type: DataTypes.DATE, allowNull: true },
        // Identité effacée (loi 09-08) : le compte reste pour l'historique, sans nom ni adresse
        anonymise_le: { type: DataTypes.DATE, allowNull: true },
    },
    {
        tableName: "Users",
        freezeTableName: true,
        hooks: {
            // Un compte créé sans identifiant prend son adresse (valeur réelle), comme la reprise de
            // la migration 0064 ; sans identifiant ni adresse, l'écriture est refusée.
            beforeValidate: (user) => {
                const identifiant = String(user.identifiant ?? "").trim();
                user.identifiant = identifiant || String(user.email ?? "").trim() || null;
            },
        },
        // Le hash et le secret de double authentification ne sortent pas par défaut. Le login charge le
        // hash (« withPassword »), la vérification d'un code le secret (« withMfa »).
        // Un compte joint à une réponse nomme ses champs, avec une liste de utils/champsCompte.js.
        defaultScope: {
            attributes: { exclude: ["password_hash", "mfa_secret", "mfa_dernier_pas"] },
        },
        scopes: {
            withPassword: {
                attributes: { include: ["password_hash"] },
            },
            withMfa: {
                attributes: { include: ["mfa_secret", "mfa_dernier_pas"] },
            },
        },
    }
);

// Filet de sécurité : même une instance chargée avec le hash ou le secret ne les sérialise jamais en JSON.
Users.prototype.toJSON = function toJSON() {
    const values = { ...this.get() };
    delete values.password_hash;
    delete values.mfa_secret;
    delete values.mfa_dernier_pas;
    return values;
};

export default Users;
