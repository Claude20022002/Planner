import { LIBELLES_MOTIF_BLOCAGE } from "../../../shared/documents.js";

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
};

export const presenterModeleDemandable = (modele) => ({
    id: modele.id_modele,
    type: modele.code_type,
    titre: modele.titre,
    // Rien d'affiché sans valeur (Q8)
    delai_jours: modele.delai_jours ?? null,
});

const presenterEtape = (etape, admin) => ({
    etat: etape.etat,
    motif_code: etape.motif_code ?? null,
    motif_libelle: etape.motif_code ? LIBELLES_MOTIF_BLOCAGE[etape.motif_code] : null,
    motif_texte: etape.motif_texte ?? null,
    le: etape.le,
    ...(admin ? { par: etape.par ?? null } : {}),
});

/**
 * Une demande, pour sa liste ou son détail. Les étapes viennent dans l'ordre de la frise ; la
 * personne n'est nommée que pour l'administration (l'étudiant sait qui il est).
 */
export const presenterDemande = (demande, { admin = false } = {}) => ({
    id: demande.id_demande,
    etat: demande.etat,
    usage: demande.usage ?? null,
    motif_code: demande.motif_code ?? null,
    motif_libelle: demande.motif_code ? LIBELLES_MOTIF_BLOCAGE[demande.motif_code] : null,
    motif_texte: demande.motif_texte ?? null,
    id_document: demande.id_document ?? null,
    // Créée au guichet (Q9) : par quelqu'un d'autre que l'étudiant
    guichet: demande.creee_par !== null && demande.creee_par !== undefined && demande.creee_par !== demande.id_user,
    modele: demande.modele ? presenterModeleDemandable(demande.modele) : { id: demande.id_modele },
    cree_le: demande.createdAt,
    modifie_le: demande.updatedAt,
    ...(Array.isArray(demande.etapes)
        ? { etapes: [...demande.etapes].sort((a, b) => new Date(a.le) - new Date(b.le) || a.id_etape - b.id_etape).map((etape) => presenterEtape(etape, admin)) }
        : {}),
    ...(admin
        ? {
              id_user: demande.id_user,
              etudiant: demande.etudiant ? { nom: demande.etudiant.nom, prenom: demande.etudiant.prenom } : null,
          }
        : {}),
});

const motifEnClair = ({ motif_code: code, motif_texte: texte }) => [LIBELLES_MOTIF_BLOCAGE[code], texte].filter(Boolean).join(". ");

/**
 * L'alerte d'un changement d'état, ou de la création au guichet (précision du chef, § 3). Rend
 * null quand l'étudiant n'a pas à être prévenu (il a fait le geste lui-même).
 */
export const alerteDe = (geste, demande, titreModele) => {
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
            return { titre: "Votre document est prêt", message: `${titre} est disponible dans vos documents.`, type_notification: "success" };
        default:
            return null;
    }
};

/** Le lien que l'alerte ouvre : l'écran de suivi de la demande (plan § 2, mobile/src/alertes/liens.js). */
export const lienDemande = (idDemande) => `/demandes/${idDemande}`;
