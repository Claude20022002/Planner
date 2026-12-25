// Champs et textes de la demande, de sa frise et de ses alertes.
import { LIBELLES_MOTIF_BLOCAGE } from "../../../shared/documents.js";
import { CATALOGUE_DEMANDES, CATALOGUE_ENSEIGNANT, MESSAGES_DELIVRANCE, MOTIF_FRAIS, TEXTE_FRAIS } from "../../../shared/catalogueDemandes.js";

/**
 * Vues et textes des demandes de documents (DOC-03, docs/conception/documents/doc-03-demandes.md) :
 * ce que l'étudiant et l'administration lisent d'une demande, et le texte de l'alerte envoyée à
 * chaque geste de la scolarité. La logique (droits, transitions, étapes) est dans demandes.js.
 *
 * Le motif montré à l'étudiant est le code choisi dans la liste et le texte de la scolarité : jamais
 * un montant ni une donnée de FIN (plan, Q7). Qui a fait le geste (`par`) ne sort que vers
 * l'administration.
 */

/** Les états, tels qu'ils s'écrivent dans une phrase : « Cette demande est retirée ». */
export const LIBELLES_ETAT = {
    envoyee: "envoyée",
    en_cours: "en cours",
    bloquee: "bloquée",
    prete: "prête",
    refusee: "refusée",
    retiree: "retirée",
};

/** Les gestes, au participe : « elle ne peut pas être délivrée ». */
export const PARTICIPES_GESTE = {
    prendre: "prise en charge",
    bloquer: "bloquée",
    debloquer: "débloquée",
    refuser: "refusée",
    delivrer: "délivrée",
    retirer: "retirée",
    reprendre: "reprise",
};

export const presenterModeleDemandable = (modele) => ({
    id: modele.id_modele,
    type: modele.code_type,
    titre: modele.titre,
    // Rien d'affiché sans valeur (Q8)
    delai_jours: modele.delai_jours ?? null,
});

export const titreDemande = (demande, modele = demande.modele) =>
    modele?.titre ?? CATALOGUE_ENSEIGNANT[demande.code_catalogue] ?? CATALOGUE_DEMANDES[demande.code_catalogue] ?? demande.libelle_libre ?? "Document";

const presenterMotif = ({ motif_code, motif_texte }) => ({
    motif_code: motif_code ?? null,
    motif_libelle: motif_code === MOTIF_FRAIS ? "Frais de scolarité" : LIBELLES_MOTIF_BLOCAGE[motif_code] ?? null,
    motif_texte: motif_code === MOTIF_FRAIS ? TEXTE_FRAIS : motif_texte ?? null,
});

const presenterEtape = (etape, admin) => ({
    etat: etape.etat,
    ...presenterMotif(etape),
    le: etape.le,
    ...(admin ? {
        par: etape.par ?? null, frais_confirmes_par: etape.frais_confirmes_par ?? null, frais_confirmes_le: etape.frais_confirmes_le ?? null,
    } : {}),
});

const modeDe = (demande) => demande.mode_delivrance ?? (demande.etat === "prete" && demande.id_document ? "genere" : null);

/**
 * Une demande, pour sa liste ou son détail. Les étapes viennent dans l'ordre de la frise ; la
 * personne n'est nommée que pour l'administration (l'étudiant sait qui il est).
 */
export const presenterDemande = (demande, { admin = false } = {}) => ({
    id: demande.id_demande,
    profil_demandeur: demande.profil_demandeur ?? "etudiant",
    etat: demande.etat,
    usage: demande.usage ?? null,
    ...presenterMotif(demande),
    id_document: demande.id_document ?? null,
    code_catalogue: demande.code_catalogue ?? null,
    libelle: demande.libelle_libre ?? null,
    titre: titreDemande(demande),
    mode_delivrance: modeDe(demande),
    pret_guichet_le: demande.pret_guichet_le ?? null,
    message_delivrance: MESSAGES_DELIVRANCE[demande.mode_delivrance] ?? null,
    fichier: demande.fichier ? { nom: demande.fichier.nom, type_mime: demande.fichier.type_mime, taille: demande.fichier.taille } : null,
    // Créée au guichet (Q9) : par quelqu'un d'autre que l'étudiant
    guichet: demande.creee_par !== null && demande.creee_par !== undefined && demande.creee_par !== demande.id_user,
    modele: demande.modele ? presenterModeleDemandable(demande.modele) : demande.id_modele == null ? null : { id: demande.id_modele },
    cree_le: demande.createdAt,
    modifie_le: demande.updatedAt,
    ...(Array.isArray(demande.etapes)
        ? { etapes: [...demande.etapes].sort((a, b) => new Date(a.le) - new Date(b.le) || a.id_etape - b.id_etape).map((etape) => presenterEtape(etape, admin)) }
        : {}),
    ...(admin
        ? {
              id_user: demande.id_user,
              etudiant: demande.etudiant ? { nom: demande.etudiant.nom, prenom: demande.etudiant.prenom } : null,
              exige_reglement_frais: demande.reglageCatalogue?.exige_reglement_frais === true,
          }
        : {}),
    ...(demande.profil_demandeur === "enseignant" && {
        periode_debut: demande.periode_debut ?? null,
        periode_fin: demande.periode_fin ?? null,
        texte: demande.usage ?? null,
        statut_document: demande.document?.statut ?? null,
        ...(admin && { titulaire: demande.etudiant ? { nom: demande.etudiant.nom, prenom: demande.etudiant.prenom } : null }),
    }),
});

const motifEnClair = (demande) => {
    const { motif_code, motif_libelle, motif_texte } = presenterMotif(demande);
    return motif_code === MOTIF_FRAIS ? motif_texte : [motif_libelle, motif_texte].filter(Boolean).join(". ");
};

/**
 * L'alerte d'un changement d'état, ou de la création au guichet (précision du chef, § 3). Rend
 * null quand l'étudiant n'a pas à être prévenu (il a fait le geste lui-même).
 */
export const alerteDe = (geste, demande, titreModele, ancienMode) => {
    if (demande.profil_demandeur === "enseignant") {
        return {
            titre: "Suivi de votre demande de document",
            message: `Votre demande est ${LIBELLES_ETAT[demande.etat]}. Consultez le dossier pour lire la réponse de l'école.`,
            type_notification: "info",
        };
    }
    const titre = `« ${titreModele} »`;
    switch (geste) {
        case "guichet":
            return { titre: "Demande enregistrée au guichet", message: `La scolarité a enregistré pour vous une demande : ${titre}.`, type_notification: "info" };
        case "prendre":
            return { titre: "Demande prise en charge", message: `${titre} est en cours de traitement.`, type_notification: "info" };
        case "bloquer":
            return { titre: "Demande bloquée", message: `${titre} : ${motifEnClair(demande)}`, type_notification: "warning" };
        case "debloquer":
            return { titre: "Demande débloquée", message: `${titre} reprend où elle en était : rien à refaire.`, type_notification: "info" };
        case "refuser":
            return { titre: "Demande refusée", message: `${titre} : ${motifEnClair(demande)}`, type_notification: "error" };
        case "delivrer":
            return {
                titre: "Votre document est prêt",
                message: MESSAGES_DELIVRANCE[demande.mode_delivrance] ?? `${titre} est disponible dans vos documents.`,
                type_notification: "success",
            };
        case "reprendre":
            return {
                titre: "Demande reprise",
                message: ancienMode === "guichet" ? "Le document n'est plus disponible au guichet." : "Le fichier déposé a été retiré. La demande reprend.",
                type_notification: "info",
            };
        default:
            return null;
    }
};

/** Le lien que l'alerte ouvre : l'écran de suivi de la demande (plan § 2, mobile/src/alertes/liens.js). */
export const lienDemande = (idDemande) => `/demandes/${idDemande}`;
