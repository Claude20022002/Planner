// Modèles DOC, registre scellé, demandes, frise et PDF privés.
import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";
import { ETATS_DEMANDE, PROFILS_DEMANDE, STATUTS_DOCUMENT, TYPE_ATTESTATION_TRAVAIL, TYPES_DOCUMENT } from "../../shared/documents.js";
import { CODES_CATALOGUE, CODES_CATALOGUE_ENSEIGNANT, LIBELLE_DEMANDE_MAX, MODES_DELIVRANCE, MOTIFS_DEMANDE } from "../../shared/catalogueDemandes.js";

/**
 * Documents vérifiables (migration 0094, DOC-01 ; docs/conception/documents/doc-01-certificats.md, § 4.3 ;
 * étendus par la migration 0096, DOC-02, § 4.3 ; demandes et leur frise, migration 0113, DOC-03, § 6).
 * Réunis ici, comme les tables de la Bibliothèque, pour ne pas allonger models/definitions.js, qui les
 * réexporte avec leurs relations.
 *
 * Un document délivré est un registre : son contenu est figé à la délivrance et scellé (empreinte
 * HMAC, services/documents/empreinte.js). On ne le modifie pas ; une correction passe par un nouveau
 * document qui remplace l'ancien, ou par sa révocation. Le code de vérification est le seul
 * identifiant public.
 */

const options = (tableName, extra = {}) => ({ tableName, freezeTableName: true, ...extra });

/** Le texte qu'une école délivre : un titre, un corps à variables, une validité facultative. */
export const ModeleDocument = sequelize.define(
    "ModeleDocument",
    {
        id_modele: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        code_type: { type: DataTypes.STRING(30), allowNull: false, validate: { isIn: [[...TYPES_DOCUMENT, TYPE_ATTESTATION_TRAVAIL]] } },
        code_catalogue_enseignant: { type: DataTypes.STRING(30), unique: true, validate: { isIn: [[TYPE_ATTESTATION_TRAVAIL]] } },
        titre: { type: DataTypes.STRING(150), allowNull: false, validate: { notEmpty: true, len: [3, 150] } },
        corps_modele: { type: DataTypes.TEXT, allowNull: false, validate: { notEmpty: true } },
        demandable: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
        validite_jours: { type: DataTypes.SMALLINT.UNSIGNED, allowNull: true, validate: { min: 1, max: 3650 } },
        // Liste blanche des champs de la page publique (DOC-02, Q6) ; absente : les clés imprimées
        champs_publics: { type: DataTypes.JSON, allowNull: true },
        // Délai indicatif affiché à la demande (DOC-03, Q8) ; vide : rien d'affiché
        delai_jours: { type: DataTypes.SMALLINT.UNSIGNED, allowNull: true, validate: { min: 1, max: 365 } },
        actif: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    },
    options("ModelesDocuments")
);

/** Le registre des documents délivrés. */
export const DocumentDelivre = sequelize.define(
    "DocumentDelivre",
    {
        id_document: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        id_modele: { type: DataTypes.INTEGER, allowNull: false },
        // Nul si le compte a été supprimé : le contenu figé porte le nom, plus la jointure (plan, Q14)
        id_user: { type: DataTypes.INTEGER, allowNull: true },
        code_verification: { type: DataTypes.CHAR(14), allowNull: false, unique: true },
        contenu_fige: { type: DataTypes.JSON, allowNull: false },
        empreinte: { type: DataTypes.STRING(80), allowNull: false },
        delivre_le: { type: DataTypes.DATE, allowNull: false },
        delivre_par: { type: DataTypes.INTEGER, allowNull: true },
        statut: { type: DataTypes.STRING(12), allowNull: false, defaultValue: "delivre", validate: { isIn: [STATUTS_DOCUMENT] } },
        id_remplace: { type: DataTypes.INTEGER, allowNull: true },
        expire_le: { type: DataTypes.DATEONLY, allowNull: true },
        // Révocation (DOC-02, Q4) : hors du sceau (Q18), le motif reste interne à l'école
        revoque_le: { type: DataTypes.DATE, allowNull: true },
        revoque_par: { type: DataTypes.INTEGER, allowNull: true },
        motif_revocation: { type: DataTypes.STRING(500), allowNull: true, validate: { len: [5, 500] } },
        // Archive du papier figé dans MinIO (DOC-02, Q8) ; vide tant qu'aucune archive n'a été déposée
        cle_archive: { type: DataTypes.STRING(255), allowNull: true },
        empreinte_archive: { type: DataTypes.STRING(80), allowNull: true },
    },
    options("DocumentsDelivres")
);

/** Une demande de document d'un étudiant ou d'un enseignant. */
export const DemandeDocument = sequelize.define(
    "DemandeDocument",
    {
        id_demande: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        id_user: { type: DataTypes.INTEGER, allowNull: false },
        id_modele: { type: DataTypes.INTEGER, allowNull: true },
        profil_demandeur: { type: DataTypes.STRING(12), allowNull: false, defaultValue: "etudiant", validate: { isIn: [PROFILS_DEMANDE] } },
        code_catalogue: { type: DataTypes.STRING(30), validate: { isIn: [[...CODES_CATALOGUE, ...CODES_CATALOGUE_ENSEIGNANT]] } },
        periode_debut: { type: DataTypes.DATEONLY },
        periode_fin: { type: DataTypes.DATEONLY },
        reference_creation: { type: DataTypes.CHAR(36), validate: { isUUID: 4 } },
        libelle_libre: { type: DataTypes.STRING(LIBELLE_DEMANDE_MAX) },
        mode_delivrance: { type: DataTypes.STRING(12), validate: { isIn: [MODES_DELIVRANCE] } },
        pret_guichet_le: { type: DataTypes.DATE },
        usage: { type: DataTypes.STRING(300), allowNull: true },
        etat: { type: DataTypes.STRING(12), allowNull: false, validate: { isIn: [ETATS_DEMANDE] } },
        // Dernier blocage ou refus : montré à l'étudiant, jamais un montant (DOC-03, Q7)
        motif_code: { type: DataTypes.STRING(30), allowNull: true, validate: { isIn: [MOTIFS_DEMANDE] } },
        motif_texte: { type: DataTypes.STRING(500), allowNull: true },
        id_document: { type: DataTypes.INTEGER, allowNull: true },
        creee_par: { type: DataTypes.INTEGER, allowNull: true },
    },
    options("DemandesDocuments", {
        indexes: [{ name: "demande_document_reference_creation", unique: true, fields: ["id_user", "profil_demandeur", "reference_creation"] }],
        validate: {
            ancrageParProfil() {
                if (this.profil_demandeur === "etudiant") {
                    if (this.reference_creation != null || this.periode_debut != null || this.periode_fin != null
                        || CODES_CATALOGUE_ENSEIGNANT.includes(this.code_catalogue)) throw new Error("Ancrage étudiant invalide.");
                    return;
                }
                const travail = this.code_catalogue === TYPE_ATTESTATION_TRAVAIL;
                if (!CODES_CATALOGUE_ENSEIGNANT.includes(this.code_catalogue) || !this.reference_creation
                    || this.id_modele != null || this.libelle_libre != null
                    || (travail && (!this.periode_debut || !this.periode_fin || this.periode_debut > this.periode_fin || this.usage != null))
                    || (!travail && (this.periode_debut != null || this.periode_fin != null || !this.usage))) {
                    throw new Error("Ancrage enseignant invalide.");
                }
            },
        },
    })
);

/** Une étape de la frise d'une demande : l'état atteint, son motif, qui et quand. */
export const EtapeDemandeDocument = sequelize.define(
    "EtapeDemandeDocument",
    {
        id_etape: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        id_demande: { type: DataTypes.INTEGER, allowNull: false },
        etat: { type: DataTypes.STRING(12), allowNull: false, validate: { isIn: [ETATS_DEMANDE] } },
        motif_code: { type: DataTypes.STRING(30), allowNull: true, validate: { isIn: [MOTIFS_DEMANDE] } },
        motif_texte: { type: DataTypes.STRING(500), allowNull: true },
        par: { type: DataTypes.INTEGER, allowNull: true },
        le: { type: DataTypes.DATE, allowNull: false },
        frais_confirmes_par: { type: DataTypes.INTEGER },
        frais_confirmes_le: { type: DataTypes.DATE },
    },
    options("EtapesDemandesDocuments", { timestamps: false })
);

export const ReglageCatalogueDemandeDocument = sequelize.define(
    "ReglageCatalogueDemandeDocument",
    {
        code_catalogue: { type: DataTypes.STRING(30), primaryKey: true, validate: { isIn: [CODES_CATALOGUE] } },
        exige_reglement_frais: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    },
    options("ReglagesCatalogueDemandesDocuments", { timestamps: false })
);

export const FichierDemandeDocument = sequelize.define(
    "FichierDemandeDocument",
    {
        id_demande: { type: DataTypes.INTEGER, primaryKey: true },
        nom: { type: DataTypes.STRING(200), allowNull: false },
        type_mime: { type: DataTypes.STRING(100), allowNull: false },
        taille: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
        empreinte: { type: DataTypes.CHAR(64), allowNull: false },
        contenu: { type: DataTypes.BLOB("long"), allowNull: false },
        depose_par: { type: DataTypes.INTEGER },
    },
    options("FichiersDemandesDocuments")
);

/** Relations des documents, appelées par models/definitions.js. */
export const relierDocuments = ({ Users }) => {
    DocumentDelivre.belongsTo(ModeleDocument, { foreignKey: "id_modele", as: "modele", targetKey: "id_modele" });
    DocumentDelivre.belongsTo(Users, { foreignKey: "id_user", as: "personne", targetKey: "id_user" });
    DocumentDelivre.belongsTo(Users, { foreignKey: "delivre_par", as: "auteur", targetKey: "id_user" });
    DemandeDocument.belongsTo(ModeleDocument, { foreignKey: "id_modele", as: "modele", targetKey: "id_modele" });
    DemandeDocument.belongsTo(Users, { foreignKey: "id_user", as: "etudiant", targetKey: "id_user" });
    DemandeDocument.belongsTo(DocumentDelivre, { foreignKey: "id_document", as: "document", targetKey: "id_document" });
    DemandeDocument.hasMany(EtapeDemandeDocument, { foreignKey: "id_demande", as: "etapes", sourceKey: "id_demande" });
    EtapeDemandeDocument.belongsTo(DemandeDocument, { foreignKey: "id_demande", as: "demande", targetKey: "id_demande" });
    DemandeDocument.hasOne(FichierDemandeDocument, { foreignKey: "id_demande", as: "fichier", onDelete: "CASCADE" });
    FichierDemandeDocument.belongsTo(DemandeDocument, { foreignKey: "id_demande", as: "demande" });
    DemandeDocument.belongsTo(ReglageCatalogueDemandeDocument, { foreignKey: "code_catalogue", as: "reglageCatalogue", constraints: false });
};
