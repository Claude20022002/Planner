// Rôle : phrases françaises des absences et du justificatif. Les refus reprennent le texte du serveur.
import { en } from './textes.en.js';

export { en };

export const fr = {
  justificatifs: {
    titre: 'Absences',
    envoye: 'Envoyé',
    eteinte: "Cette fonction n'est pas encore ouverte dans votre école",
    chargement: 'Chargement des absences…',
    echec: 'Les absences n’ont pas pu s’afficher. Réessayez.',
    reessayer: 'Réessayer',
    horsLigne: 'Hors connexion. Le fichier ne part pas.',
    listeHorsLigne: 'Hors connexion. Les absences ne s’affichent pas.',
    parCours: 'Par cours',
    parSemaine: 'Par semaine',
    seance: 'Séance',
    vide: 'Aucune absence sur la période.',
    joindre: 'Joindre un justificatif',
    envoyer: 'Envoyer',
    prendre: 'Prendre une photo',
    choisirPhoto: 'Choisir une photo',
    choisirPdf: 'Choisir un PDF',
    permission: 'L’appareil photo ou les photos ne sont pas autorisés. Vous pouvez les autoriser dans les réglages du téléphone.',
    lourde: 'Cette photo reste trop lourde même réduite. Choisissez-en une autre.',
    echecFichier: 'Le fichier n’a pas pu être lu. Réessayez.',
    retirer: 'Retirer le justificatif',
    garder: 'Garder',
    retirerConfirme: 'Retirer ce justificatif ?',
    mesDepots: 'Mes justificatifs',
    aucunDepot: 'Aucun justificatif déposé.',
    enAttente: 'En attente',
    traite: 'Traité',
    choix: 'Choisissez les absences que ce justificatif couvre.',
    fichier: 'Choisissez une photo ou un PDF.',
    plafond: 'Un justificatif couvre 30 absences au plus',
    taille: 'Fichier trop volumineux : 5 Mo au plus',
    contenu: 'Le contenu du fichier ne correspond pas à son type',
    videFichier: 'Fichier vide',
    pdfActif: 'Ce PDF contient un élément actif (script ou fichier joint) : enregistrez-le de nouveau sans, ou envoyez une photo',
    delai: 'Le délai pour justifier cette absence est dépassé : voyez la scolarité',
    nonJustifiable: "Seules les absences constatées à l'appel se justifient",
    seances: 'Choisissez les absences que ce justificatif couvre',
    periode: 'La période ou la date est illisible.',
    deja: 'Cette absence a déjà un justificatif',
    tropDepots: 'Vous avez déjà 5 justificatifs en attente : attendez leur traitement ou retirez-en un',
    dejaTraite: 'Ce justificatif est déjà traité : il ne se retire plus',
    absenceIntrouvable: 'Absence introuvable',
    justificatifIntrouvable: 'Justificatif introuvable',
    droit: 'Votre compte ne peut pas faire cette action.',
    type: 'Fichier : PDF, JPEG, PNG ou WebP seulement',
    heure: 'Vous avez déjà déposé 10 justificatifs cette heure : réessayez plus tard.',
    refus: 'Le serveur a refusé. Réessayez.',
    etats: {
      a_justifier: 'À justifier',
      en_attente: 'En attente',
      justifiee: 'Justifiée',
      refusee: 'Refusée',
      delai_depasse: 'Délai dépassé',
    },
  },
};

/** Phrases de l'écran, français ou anglais. */
export const textesJustificatifs = (langue) => (
  String(langue || '').startsWith('en') ? en.justificatifs : fr.justificatifs
);
