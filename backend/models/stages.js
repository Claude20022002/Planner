import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";
import { SITUATIONS } from "../../shared/anciens.js";
import { STATUTS_CONVENTION } from "../../shared/conventionsStage.js";
import { DEMI_JOURNEES, JALONS_STAGE, SOURCES_PRESENCE_STAGE, STATUTS_PRESENCE_STAGE } from "../../shared/presenceStage.js";

/**
 * Modèles des avis de stage et des idées de projet (migration 0103, STA-03 ;
 * docs/conception/stages/sta-03-avis-idees.md, § 6.1). Réunis ici pour ne pas allonger
 * models/definitions.js, qui les réexporte avec leurs relations.
 *
 * Un avis ne s'efface pas : le retrait pose `retire_le` et la ligne reste, pour qu'un avis publié
 * puis retiré ne se « réécrive » pas sous le même identifiant. La photo, elle, reste dans MinIO
 * (services/bibliotheque/stockage.js, domaine « stages ») ; la base n'en garde que la clé, le type
 * et le poids.
 */

const options = (tableName, extra = {}) => ({ tableName, freezeTableName: true, ...extra });

export const DIFFICULTES_IDEE = ["facile", "moyen", "difficile"];
export const ORIGINES_IDEE_PROJET = ["etudiant", "ia"];

/** La trace d'une demande d'idées à l'IA : ce qui est parti, pour EP-13 et pour le quota. */
export const DemandeIdeeProjet = sequelize.define(
    "DemandeIdeeProjet",
    {
        id_demande: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        id_user_demandeur: { type: DataTypes.INTEGER, allowNull: false },
        id_filiere: { type: DataTypes.INTEGER, allowNull: true },
        niveau: { type: DataTypes.STRING(50), allowNull: true },
        // Le texte libre de l'étudiant, tel qu'il est parti au modèle
        centres_interet: { type: DataTypes.STRING(500), allowNull: true },
        demandee_le: { type: DataTypes.DATE, allowNull: false },
        idees_recues: { type: DataTypes.TINYINT.UNSIGNED, allowNull: false, defaultValue: 0, validate: { isInt: true, min: 0, max: 3 } },
        // Le modèle réglé, jamais la clé ni l'adresse
        modele: { type: DataTypes.STRING(100), allowNull: true },
        motif_echec: { type: DataTypes.STRING(191), allowNull: true },
    },
    options("DemandeIdeeProjet")
);

/** Un avis de stage : l'auteur, l'entreprise, une note de 1 à 5 et un texte, jamais le nom complet. */
export const AvisStage = sequelize.define(
    "AvisStage",
    {
        id_avis_stage: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        id_user_auteur: { type: DataTypes.INTEGER, allowNull: false },
        entreprise: { type: DataTypes.STRING(150), allowNull: false, validate: { notEmpty: true, len: [2, 150] } },
        ville: { type: DataTypes.STRING(100), allowNull: true },
        poste: { type: DataTypes.STRING(150), allowNull: true },
        description: { type: DataTypes.TEXT, allowNull: false, validate: { notEmpty: true, len: [20, 3000] } },
        note: { type: DataTypes.TINYINT.UNSIGNED, allowNull: false, validate: { isInt: true, min: 1, max: 5 } },
        remunere: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
        annee: { type: DataTypes.SMALLINT.UNSIGNED, allowNull: true, validate: { min: 2000, max: 2100 } },
        // Figée au dépôt : un avis garde la filière de l'époque du stage
        id_filiere: { type: DataTypes.INTEGER, allowNull: true },
        // Posé par le serveur ; un avis sans consentement ne peut pas exister
        consentement_le: { type: DataTypes.DATE, allowNull: false },
        auteur_nomme: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
        cle_photo: { type: DataTypes.STRING(191), allowNull: true },
        photo_type_mime: { type: DataTypes.STRING(100), allowNull: true },
        photo_taille: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
        publie_le: { type: DataTypes.DATE, allowNull: false },
        retire_le: { type: DataTypes.DATE, allowNull: true },
    },
    options("AvisStage")
);

/** Une idée de projet : celle d'un étudiant, ou celle qu'un modèle a proposée (origine « ia »). */
export const IdeeProjet = sequelize.define(
    "IdeeProjet",
    {
        id_idee_projet: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        titre: { type: DataTypes.STRING(150), allowNull: false, validate: { notEmpty: true, len: [5, 150] } },
        description: { type: DataTypes.TEXT, allowNull: false, validate: { notEmpty: true, len: [30, 2000] } },
        id_filiere: { type: DataTypes.INTEGER, allowNull: true },
        niveau: { type: DataTypes.STRING(50), allowNull: true },
        semaines: { type: DataTypes.SMALLINT.UNSIGNED, allowNull: true, validate: { min: 2, max: 52 } },
        difficulte: { type: DataTypes.ENUM(...DIFFICULTES_IDEE), allowNull: true },
        origine: { type: DataTypes.ENUM(...ORIGINES_IDEE_PROJET), allowNull: false, defaultValue: "etudiant" },
        id_user_auteur: { type: DataTypes.INTEGER, allowNull: true },
        id_demande: { type: DataTypes.INTEGER, allowNull: true },
        publiee_le: { type: DataTypes.DATE, allowNull: false },
        retire_le: { type: DataTypes.DATE, allowNull: true },
    },
    options("IdeeProjet")
);

/**
/**
 * La fiche d'un ancien élève (STA-04) : ce qu'il assume de dire de sa situation, avec la date du
 * consentement posée par le serveur. Aucune coordonnée n'y figure, par construction. Le retrait
 * pose `retire_le` et la ligne reste, pour l'audit.
 */
export const AncienEleve = sequelize.define(
    "AncienEleve",
    {
        id_user: { type: DataTypes.INTEGER, primaryKey: true },
        promotion: { type: DataTypes.SMALLINT.UNSIGNED, allowNull: false, validate: { isInt: true, min: 2000, max: 2100 } },
        id_filiere: { type: DataTypes.INTEGER, allowNull: true },
        niveau_atteint: { type: DataTypes.STRING(50), allowNull: true },
        situation: { type: DataTypes.ENUM(...SITUATIONS), allowNull: false },
        entreprise: { type: DataTypes.STRING(150), allowNull: true },
        ville: { type: DataTypes.STRING(100), allowNull: true },
        secteur: { type: DataTypes.STRING(100), allowNull: true },
        presentation: { type: DataTypes.TEXT, allowNull: true, validate: { len: [20, 1000] } },
        lien_externe: { type: DataTypes.STRING(500), allowNull: true },
        nom_complet: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
        consentement_le: { type: DataTypes.DATE, allowNull: false },
        retire_le: { type: DataTypes.DATE, allowNull: true },
    },
    options("AnciensEleves")
);

/**
 * Le tuteur d'entreprise d'une convention (STA-02) : une personne de l'entreprise, jamais un compte
 * Planner. Ses coordonnées sont facultatives et ne sortent que par la convention.
 */
export const TuteurStage = sequelize.define(
    "TuteurStage",
    {
        id_tuteur: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        nom: { type: DataTypes.STRING(100), allowNull: false, validate: { notEmpty: true, len: [2, 100] } },
        fonction: { type: DataTypes.STRING(100), allowNull: true },
        email: { type: DataTypes.STRING(190), allowNull: true },
        telephone: { type: DataTypes.STRING(30), allowNull: true },
    },
    options("TuteursStage")
);

/**
 * Une convention de stage (STA-02) : le contrat tripartite, ses dates, ses missions et son état.
 * Une fois `signee`, le service refuse toute écriture ; les dates de dépôt, de signature et de refus
 * sont posées par le serveur. La filière est figée à la création.
 */
export const ConventionStage = sequelize.define(
    "ConventionStage",
    {
        id_convention: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        id_user_etudiant: { type: DataTypes.INTEGER, allowNull: false },
        id_filiere: { type: DataTypes.INTEGER, allowNull: true },
        id_offre_stage: { type: DataTypes.INTEGER, allowNull: true },
        id_tuteur: { type: DataTypes.INTEGER, allowNull: false },
        entreprise: { type: DataTypes.STRING(150), allowNull: false, validate: { notEmpty: true, len: [2, 150] } },
        ville: { type: DataTypes.STRING(100), allowNull: false, validate: { notEmpty: true, len: [2, 100] } },
        poste: { type: DataTypes.STRING(150), allowNull: false, validate: { notEmpty: true, len: [2, 150] } },
        missions: { type: DataTypes.TEXT, allowNull: false, validate: { notEmpty: true, len: [20, 2000] } },
        date_debut: { type: DataTypes.DATEONLY, allowNull: false },
        date_fin: { type: DataTypes.DATEONLY, allowNull: false },
        statut: { type: DataTypes.ENUM(...STATUTS_CONVENTION), allowNull: false, defaultValue: "brouillon" },
        motif_refus: { type: DataTypes.STRING(300), allowNull: true },
        deposee_le: { type: DataTypes.DATE, allowNull: true },
        signee_le: { type: DataTypes.DATE, allowNull: true },
        refusee_le: { type: DataTypes.DATE, allowNull: true },
        // STA-02 lot 2 : le référent enseignant, posé à la signature par l'administration
        referent_id_user: { type: DataTypes.INTEGER, allowNull: true },
        // Le lien du tuteur : 128 bits en hexadécimal, révocable, une seule convention
        jeton_suivi: { type: DataTypes.CHAR(32), allowNull: true },
        jeton_revoque_le: { type: DataTypes.DATE, allowNull: true },
    },
    options("ConventionsStage")
);

/**
 * Une demi-journée déclarée en entreprise (STA-02, lot 2) : matin ou après-midi, présent, absent ou
 * justifié. Elle n'est accrochée à aucune séance — c'est la décision du 6 décembre 2026 — et
 * l'unicité (convention, date, demi-journée) est portée par la migration 0106.
 */
export const PresenceStage = sequelize.define(
    "PresenceStage",
    {
        id_presence_stage: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        id_convention: { type: DataTypes.INTEGER, allowNull: false },
        date: { type: DataTypes.DATEONLY, allowNull: false },
        demi_journee: { type: DataTypes.ENUM(...DEMI_JOURNEES), allowNull: false },
        statut: { type: DataTypes.ENUM(...STATUTS_PRESENCE_STAGE), allowNull: false },
        motif: { type: DataTypes.STRING(200), allowNull: true },
        source: { type: DataTypes.ENUM(...SOURCES_PRESENCE_STAGE), allowNull: false, defaultValue: "tuteur" },
        saisi_par: { type: DataTypes.INTEGER, allowNull: true },
    },
    options("PresencesStage")
);

/**
 * Un jalon du stage (STA-02, lot 2) : démarrage, mi-parcours ou bilan, un de chaque par convention.
 * Il s'affiche en retard, il ne bloque rien : c'est une information pour la visite de mi-parcours.
 */
export const JalonStage = sequelize.define(
    "JalonStage",
    {
        id_jalon: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        id_convention: { type: DataTypes.INTEGER, allowNull: false },
        type: { type: DataTypes.ENUM(...JALONS_STAGE), allowNull: false },
        prevu_le: { type: DataTypes.DATEONLY, allowNull: true },
        fait_le: { type: DataTypes.DATE, allowNull: true },
        commentaire: { type: DataTypes.STRING(500), allowNull: true },
        valide_par: { type: DataTypes.INTEGER, allowNull: true },
    },
    options("JalonsStage")
);

/** Relations des avis de stage, des idées de projet, des anciens élèves et des conventions. */
export const relierStages = ({ Users, Filiere, OffreStage }) => {
    AvisStage.belongsTo(Users, { foreignKey: "id_user_auteur", as: "auteur", targetKey: "id_user" });
    AvisStage.belongsTo(Filiere, { foreignKey: "id_filiere", as: "filiere", targetKey: "id_filiere" });
    IdeeProjet.belongsTo(Users, { foreignKey: "id_user_auteur", as: "auteur", targetKey: "id_user" });
    IdeeProjet.belongsTo(Filiere, { foreignKey: "id_filiere", as: "filiere", targetKey: "id_filiere" });
    IdeeProjet.belongsTo(DemandeIdeeProjet, { foreignKey: "id_demande", as: "demande" });
    DemandeIdeeProjet.belongsTo(Users, { foreignKey: "id_user_demandeur", as: "demandeur", targetKey: "id_user" });
    DemandeIdeeProjet.belongsTo(Filiere, { foreignKey: "id_filiere", as: "filiere", targetKey: "id_filiere" });
    DemandeIdeeProjet.hasMany(IdeeProjet, { foreignKey: "id_demande", as: "idees", onDelete: "SET NULL" });
    AncienEleve.belongsTo(Users, { foreignKey: "id_user", as: "compte", targetKey: "id_user" });
    AncienEleve.belongsTo(Filiere, { foreignKey: "id_filiere", as: "filiere", targetKey: "id_filiere" });
    ConventionStage.belongsTo(Users, { foreignKey: "id_user_etudiant", as: "etudiant", targetKey: "id_user" });
    ConventionStage.belongsTo(Filiere, { foreignKey: "id_filiere", as: "filiere", targetKey: "id_filiere" });
    ConventionStage.belongsTo(TuteurStage, { foreignKey: "id_tuteur", as: "tuteur" });
    ConventionStage.belongsTo(OffreStage, { foreignKey: "id_offre_stage", as: "offre" });
    TuteurStage.hasOne(ConventionStage, { foreignKey: "id_tuteur", as: "convention" });
    // STA-02 lot 2 : le référent, la présence en entreprise et les jalons vivent sur la convention
    ConventionStage.belongsTo(Users, { foreignKey: "referent_id_user", as: "referent", targetKey: "id_user" });
    PresenceStage.belongsTo(ConventionStage, { foreignKey: "id_convention", as: "convention" });
    ConventionStage.hasMany(PresenceStage, { foreignKey: "id_convention", as: "presences" });
    JalonStage.belongsTo(ConventionStage, { foreignKey: "id_convention", as: "convention" });
    ConventionStage.hasMany(JalonStage, { foreignKey: "id_convention", as: "jalons" });
};
