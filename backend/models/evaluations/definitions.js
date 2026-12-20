// Modèles et relations VSC-08, à instancier sur la connexion de chaque école.
import sequelize from "../../config/db.js";
import { attributsEvaluations } from "./attributs.js";

// Instancie le registre sur la connexion d'une école.
export const definirModelesEvaluation = (connexion) => Object.fromEntries(
    attributsEvaluations.map(([nom, tableName, colonnes]) => {
        // Sequelize normalise chaque attribut en place.
        const attributs = Object.fromEntries(
            Object.entries(colonnes).map(([champ, definition]) => [champ, { ...definition }]),
        );
        return [nom, connexion.define(nom, attributs, { tableName, freezeTableName: true })];
    }),
);

// Registre de la connexion par défaut.
export const modelesEvaluation = definirModelesEvaluation(sequelize);

// Relie les modèles d'évaluation et les référentiels de la même connexion.
export const relierEvaluations = (modeles) => {
    const liens = {
        ContexteEvaluation: {
            annee: ["AnneeUniversitaire", "id_annee"], periode: ["Periode", "id_periode"],
            filiere: ["Filiere", "id_filiere"], publicationActive: ["PublicationEvaluation", "id_publication_active"],
        },
        MaquetteEvaluation: { contexte: ["ContexteEvaluation", "id_contexte"], valideePar: ["Users", "validee_par"] },
        ModuleEvaluation: {
            maquette: ["MaquetteEvaluation", "id_maquette"], cours: ["Cours", "id_cours"], unite: ["UniteEvaluation", "id_unite"],
        },
        UniteEvaluation: { maquette: ["MaquetteEvaluation", "id_maquette"] },
        EpreuveEvaluation: { module: ["ModuleEvaluation", "id_module"], typeEpreuve: ["TypeEpreuveEvaluation", "id_type_epreuve"] },
        InscriptionEvaluation: { contexte: ["ContexteEvaluation", "id_contexte"], etudiant: ["Etudiant", "id_etudiant"] },
        InscriptionModuleEvaluation: {
            inscription: ["InscriptionEvaluation", "id_inscription"], module: ["ModuleEvaluation", "id_module"],
        },
        MandatEvaluation: {
            compte: ["Users", "id_user"], epreuve: ["EpreuveEvaluation", "id_epreuve"],
            groupe: ["Groupe", "id_groupe"], accordePar: ["Users", "accorde_par"], terminePar: ["Users", "termine_par"],
        },
        MembreJuryEvaluation: {
            contexte: ["ContexteEvaluation", "id_contexte"], compte: ["Users", "id_user"],
            designePar: ["Users", "designe_par"], terminePar: ["Users", "termine_par"],
        },
        NoteEvaluation: {
            inscriptionModule: ["InscriptionModuleEvaluation", "id_inscription_module"],
            epreuve: ["EpreuveEvaluation", "id_epreuve"], saisiPar: ["Users", "saisi_par"],
        },
        HistoriqueEvaluation: {
            contexte: ["ContexteEvaluation", "id_contexte"], acteur: ["Users", "id_acteur"],
            publication: ["PublicationEvaluation", "id_publication"],
        },
        PublicationEvaluation: {
            contexte: ["ContexteEvaluation", "id_contexte"], maquette: ["MaquetteEvaluation", "id_maquette"],
            deliberePar: ["Users", "delibere_par"], publiePar: ["Users", "publie_par"],
        },
        ResultatEvaluation: {
            publication: ["PublicationEvaluation", "id_publication"], inscription: ["InscriptionEvaluation", "id_inscription"],
            etudiant: ["Etudiant", "id_etudiant"],
        },
        EpreuvePublieeEvaluation: { resultat: ["ResultatEvaluation", "id_resultat"] },
        ReleveEvaluation: {
            resultat: ["ResultatEvaluation", "id_resultat"], modele: ["ModeleDocument", "id_modele"],
            document: ["DocumentDelivre", "id_document"],
        },
    };
    for (const [nom, relations] of Object.entries(liens)) {
        for (const [as, [cible, foreignKey]] of Object.entries(relations)) {
            modeles[nom].belongsTo(modeles[cible], { as, foreignKey, constraints: false });
        }
    }
};

// Raccorde l'école par défaut une fois ses référentiels chargés.
export const relierEvaluationsParDefaut = () => relierEvaluations(sequelize.models);
