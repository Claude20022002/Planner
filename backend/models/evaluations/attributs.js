// Colonnes des modèles VSC-08. Les migrations gèrent les contraintes du schéma.
import { DataTypes } from "sequelize";

const requis = (type) => ({ type, allowNull: false });
const cle = { ...requis(DataTypes.INTEGER), primaryKey: true, autoIncrement: true };
const entier = requis(DataTypes.INTEGER);
const entierFacultatif = { type: DataTypes.INTEGER };
const numero = requis(DataTypes.INTEGER.UNSIGNED);
const montant = requis(DataTypes.DECIMAL(14, 6));
const date = requis(DataTypes.DATE);
const json = requis(DataTypes.JSON);
const texte = (longueur) => requis(DataTypes.STRING(longueur));
const choix = (...valeurs) => requis(DataTypes.ENUM(...valeurs));

// Associe chaque nom de modèle aux attributs de sa table.
export const attributsEvaluations = [
    ["ContexteEvaluation", "ContextesEvaluation", {
        id_contexte: cle,
        id_annee: entier,
        id_periode: entier,
        id_filiere: entier,
        niveau: texte(255),
        semestre_cursus: texte(32),
        etat: { ...choix("brouillon", "saisie_ouverte", "remis", "delibere", "publie"), defaultValue: "brouillon" },
        revision: { ...numero, defaultValue: 1 },
        id_publication_active: entierFacultatif,
    }],
    ["MaquetteEvaluation", "MaquettesEvaluation", {
        id_maquette: cle,
        id_contexte: entier,
        version: numero,
        echelle: montant,
        regles: json,
        validee_par: entierFacultatif,
        validee_le: { type: DataTypes.DATE },
    }],
    ["ModuleEvaluation", "ModulesEvaluation", {
        id_module: cle,
        id_contexte: entier,
        id_maquette: entier,
        id_cours: entier,
        libelle: texte(255),
        coefficient: montant,
        credits: montant,
        ordre: numero,
    }],
    ["EpreuveEvaluation", "EpreuvesEvaluation", {
        id_epreuve: cle,
        id_module: entier,
        libelle: texte(255),
        bareme: montant,
        coefficient: montant,
        ordre: numero,
        obligatoire: { ...requis(DataTypes.BOOLEAN), defaultValue: true },
        regle_rattrapage: { type: DataTypes.JSON },
    }],
    ["InscriptionEvaluation", "InscriptionsEvaluation", {
        id_inscription: cle,
        id_contexte: entier,
        id_etudiant: entier,
        groupes: json,
    }],
    ["InscriptionModuleEvaluation", "InscriptionsModulesEvaluation", {
        id_inscription_module: cle,
        id_contexte: entier,
        id_inscription: entier,
        id_module: entier,
        groupes: json,
    }],
    ["MandatEvaluation", "MandatsEvaluation", {
        id_mandat: cle,
        id_user: entier,
        id_epreuve: entier,
        id_groupe: entier,
        accorde_par: entier,
        commence_le: date,
        termine_le: { type: DataTypes.DATE },
        termine_par: entierFacultatif,
    }],
    ["MembreJuryEvaluation", "MembresJuryEvaluation", {
        id_membre: cle,
        id_contexte: entier,
        id_user: entier,
        peut_deliberer: { ...requis(DataTypes.BOOLEAN), defaultValue: false },
        peut_publier: { ...requis(DataTypes.BOOLEAN), defaultValue: false },
        designe_par: entier,
        commence_le: date,
        termine_le: { type: DataTypes.DATE },
        termine_par: entierFacultatif,
    }],
    ["NoteEvaluation", "NotesEvaluation", {
        id_note: cle,
        id_module: entier,
        id_inscription_module: entier,
        id_epreuve: entier,
        tentative: requis(DataTypes.TINYINT.UNSIGNED),
        revision: numero,
        etat: { ...choix("a_saisir", "absent", "note"), defaultValue: "a_saisir" },
        valeur: { type: DataTypes.DECIMAL(14, 6) },
        motif_absence: { type: DataTypes.STRING(80) },
        saisi_par: entierFacultatif,
        saisi_le: { type: DataTypes.DATE },
    }],
    ["PublicationEvaluation", "PublicationsEvaluation", {
        id_publication: cle,
        id_contexte: entier,
        id_maquette: entier,
        revision: numero,
        delibere_par: entier,
        delibere_le: date,
        publie_par: entier,
        publie_le: date,
    }],
    ["HistoriqueEvaluation", "HistoriqueEvaluation", {
        id_historique: cle,
        id_contexte: entier,
        id_publication: entierFacultatif,
        revision: numero,
        id_acteur: entier,
        action: texte(80),
        motif: { type: DataTypes.TEXT },
        avant: { type: DataTypes.JSON },
        apres: { type: DataTypes.JSON },
        le: date,
    }],
    ["ResultatEvaluation", "ResultatsEvaluation", {
        id_resultat: cle,
        id_contexte: entier,
        id_publication: entier,
        id_inscription: entier,
        id_etudiant: entier,
        lignes_modules: json,
        moyenne_semestre: { type: DataTypes.DECIMAL(14, 2) },
        credits_acquis: montant,
        decision: texte(80),
    }],
    ["ReleveEvaluation", "RelevesEvaluation", {
        id_releve: cle,
        id_resultat: entier,
        id_modele: entier,
        id_document: entier,
    }],
];
