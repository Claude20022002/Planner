import { Transaction } from "sequelize";
import { ModeleDocument } from "../../models/index.js";
import { champsImprimes } from "../../../shared/documents.js";

/**
 * Modèles de départ des documents (DOC-01, Q3 ; DOC-02, Q2) : le jeu livré en français, fictif et
 * désactivable, qu'une installation neuve peut délivrer sans qu'on ait écrit de modèle.
 *
 * Ils ne sont **pas** écrits par les migrations : une base neuve reste vide de données (c'est
 * l'invariant de tests/integration/baseNeuve.test.js), et le jeu apparaît à la première lecture de
 * l'administration — l'autre branche que le plan DOC-01 § 6 autorise (« seedés ou créés à la première
 * ouverture admin »). Le texte vit ici, en clair, pour que l'école le lise et le réécrive.
 */

const MODELE_CERTIFICAT = `L'établissement {{ecole}} atteste que {{prenom}} {{nom}}, numéro {{numero_etudiant}}, est inscrit au niveau {{niveau}} pour l'année {{annee}}.

Le présent certificat est délivré à la demande de l'intéressé pour servir et valoir ce que de droit.`;

const MODELE_ASSIDUITE = `L'établissement {{ecole}} atteste que {{prenom}} {{nom}}, numéro {{numero_etudiant}}, inscrit au niveau {{niveau}}, a suivi avec assiduité l'enseignement de l'année {{annee}}.

Attestation délivrée le {{date_delivrance}}.`;

export const MODELE_RELEVE_INSCRIPTION = `Relevé de l'année {{annee}} — {{prenom}} {{nom}}, numéro {{numero_etudiant}}, niveau {{niveau}}, établissement {{ecole}}.

Ce relevé ne porte pas le détail des notes ; il atteste la période couverte et l'inscription.`;

// Diplôme neutre : aucun libellé d'État, de ministère ni d'accréditation (plan DOC-02, Q10 et Q16)
const MODELE_DIPLOME = `L'établissement {{ecole}} certifie que {{prenom}} {{nom}}, numéro {{numero_etudiant}}, a accompli le parcours « {{titre}} » au titre de l'année {{annee}}.

Le présent diplôme est délivré le {{date_delivrance}}. Son authenticité se vérifie par le code imprimé ci-dessous.`;

const depart = ({ code_type, titre, corps_modele, validite_jours = null }) => ({
    code_type,
    titre,
    corps_modele,
    demandable: false,
    validite_jours,
    actif: true,
    // La page publique publie ce que le papier imprime, et rien de plus (DOC-02, Q6)
    champs_publics: champsImprimes({ corps: corps_modele }),
});

export const MODELES_DE_DEPART = [
    depart({ code_type: "certificat_scolarite", titre: "Certificat de scolarité", corps_modele: MODELE_CERTIFICAT }),
    depart({ code_type: "attestation", titre: "Attestation d'assiduité", corps_modele: MODELE_ASSIDUITE }),
    depart({ code_type: "releve", titre: "Relevé d'inscription", corps_modele: MODELE_RELEVE_INSCRIPTION }),
    // Pas d'expiration métier pour un diplôme (plan DOC-02, Q7)
    depart({ code_type: "diplome", titre: "Diplôme de fin de cycle", corps_modele: MODELE_DIPLOME }),
];

/**
 * Pose le jeu de départ si l'école n'a encore aucun modèle, puis rend la main. Idempotent : une
 * deuxième ouverture ne double rien. Le verrou de lecture retient deux ouvertures simultanées ; un
 * échec ne bloque jamais la lecture, les modèles restent à créer à la prochaine ouverture.
 */
async function poserModeles(transaction) {
    const existant = await ModeleDocument.findOne({
        where: { code_catalogue_enseignant: null },
        attributes: ["id_modele"],
        lock: Transaction.LOCK.UPDATE,
        transaction,
    });
    if (existant) return;
    await ModeleDocument.bulkCreate(MODELES_DE_DEPART, { transaction });
}

export const assurerModelesDeDepart = async ({ transaction } = {}) => {
    if (transaction) return poserModeles(transaction);
    try {
        await ModeleDocument.sequelize.transaction(poserModeles);
    } catch (erreur) {
        console.error("Modèles de départ :", erreur.message);
    }
};
