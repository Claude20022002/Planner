/**
 * Textes du suivi de stage (STA-02, lot 2) : la présence en entreprise par demi-journée, les jalons,
 * le référent et le lien du tuteur. Ce vocabulaire est celui du module, pas celui de l'appel en
 * classe : une demi-journée n'est pas une séance.
 */
export default {
  titre: 'Suivi du stage',
  sousTitre: 'La présence en entreprise, déclarée par demi-journée, et les jalons du stage.',
  chargement: 'Chargement du suivi…',
  erreur: 'Le suivi n’a pas pu se charger.',
  reessayer: 'Réessayer',
  nonSignee: 'La convention doit être signée avant tout suivi.',

  periode: 'Du {{debut}} au {{fin}}',
  etudiant: 'Apprenant : {{nom}}',
  referentAucun: 'Aucun référent enseignant désigné.',

  taux: {
    titre: 'Assiduité déclarée',
    detail: '{{presentes}} présence(s) sur {{declarees}} demi-journée(s) déclarée(s)',
    absences: '{{count}} absence(s)',
    aucune: 'Aucune demi-journée déclarée pour l’instant : le taux n’existe pas encore.',
    note: 'Ce taux porte sur les demi-journées en entreprise ; il ne s’additionne pas à celui de l’appel en classe.',
  },

  presences: {
    titre: 'Demi-journées',
    aucune: 'Aucune demi-journée déclarée.',
    date: 'Date',
    demiJournee: 'Moment',
    statut: 'Présence',
    motif: 'Motif de l’absence justifiée',
    motifAide: 'Obligatoire pour une absence justifiée, 3 à 200 caractères.',
    ajouter: 'Déclarer',
    corriger: 'Corriger',
    retirer: 'Retirer',
    retirerTitre: 'Retirer cette demi-journée ?',
    retirerTexte: 'La déclaration disparaît du suivi. Une déclaration fausse se retire, elle ne se garde pas.',
    declareePar: 'Déclarée par',
    declareeLe: 'le',
  },

  demiJournee: {
    matin: 'Matin',
    apres_midi: 'Après-midi',
  },

  statut: {
    present: 'Présent',
    absent: 'Absent',
    justifie: 'Absence justifiée',
  },

  source: {
    tuteur: 'le tuteur',
    referent: 'le référent',
    admin: 'l’administration',
  },

  jalons: {
    titre: 'Jalons du stage',
    aide: 'Un jalon se valide une fois ; le second passage corrige la date et le commentaire.',
    demarrage: 'Démarrage',
    mi_parcours: 'Mi-parcours',
    bilan: 'Bilan',
    fait: 'Validé le {{date}}',
    aFaire: 'À valider',
    enRetard: 'En retard depuis le {{date}}',
    prevu: 'Prévu le {{date}}',
    commentaire: 'Commentaire',
    valider: 'Valider ce jalon',
  },

  referent: {
    titre: 'Référent enseignant',
    aide: 'Posé par l’administration à la signature ; il peut déclarer la présence et valider les jalons.',
    choisir: 'Choisir un référent',
    enregistrer: 'Enregistrer',
  },

  lien: {
    titre: 'Lien du tuteur',
    aide: 'Un lien sans compte : le tuteur déclare la présence de la semaine en cours, et ne voit que son stagiaire.',
    tirer: 'Créer le lien',
    renouveler: 'Renouveler le lien',
    copier: 'Copier le lien',
    copie: 'Lien copié.',
    revoquer: 'Révoquer',
    actif: 'Lien actif',
    inactif: 'Aucun lien actif',
    renouvelerAide: 'Renouveler périme immédiatement l’ancien lien.',
    coupe: 'Le référent a changé : l’ancien lien ne marche plus. Créez un nouveau lien et envoyez-le au tuteur.',
  },

  publique: {
    introuvable: 'Ce lien de suivi n’est plus valable. Demandez-en un nouveau à l’école.',
    titre: 'Suivi du stage de {{nom}}',
    consigne: 'Semaine du {{debut}} au {{fin}} : déclarez la présence de chaque demi-journée.',
    enregistrer: 'Enregistrer',
    enregistree: 'Demi-journée enregistrée.',
    retour: 'Retour à l’accueil',
  },

  messages: {
    declaree: 'Demi-journée déclarée.',
    corrigee: 'Demi-journée corrigée.',
    retiree: 'Demi-journée retirée.',
    jalonValide: 'Jalon validé.',
    referentPose: 'Référent enregistré.',
    lienTire: 'Lien du tuteur créé.',
    lienRevoque: 'Lien du tuteur révoqué.',
  },

  erreurs: {
    MOTIF_REQUIS: 'Une absence justifiée demande un motif.',
    PRESENCE_STAGE_INVALIDE: 'Cette demi-journée n’est pas valide, ou tombe hors des dates du stage.',
    CONVENTION_NON_SIGNEE: 'La convention doit être signée avant tout suivi.',
    REFERENT_INVALIDE: 'Le référent indiqué doit être un enseignant.',
    JALON_INVALIDE: 'Ce jalon n’existe pas : démarrage, mi-parcours ou bilan.',
    JETON_INVALIDE: 'Ce lien de suivi n’est plus valable.',
    PRESENCE_HORS_SEMAINE: 'Cette page sert à déclarer la semaine en cours. Pour un jour plus ancien, contactez l’école.',
    PRESENCE_A_VENIR: 'Une demi-journée à venir ne se déclare pas encore.',
    PRESENCE_NOTEE_PAR_ECOLE: 'L’école a déjà noté cette demi-journée. Pour la corriger, contactez-la.',
    PRESENCE_RETIREE: 'Cette demi-journée vient d’être retirée. Déclarez-la de nouveau.',
    defaut: 'L’opération n’a pas abouti.',
  },
};
