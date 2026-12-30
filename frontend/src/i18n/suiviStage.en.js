/**
 * Stage follow-up texts (STA-02, lot 2): attendance at the company by half-day, milestones, the
 * teacher supervisor and the tutor link. A half-day is not a class session.
 */
export default {
  titre: 'Stage follow-up',
  sousTitre: 'Attendance at the company, declared by half-day, and the stage milestones.',
  chargement: 'Loading follow-up…',
  erreur: 'The follow-up could not be loaded.',
  reessayer: 'Try again',
  nonSignee: 'The agreement must be signed before any follow-up.',

  periode: 'From {{debut}} to {{fin}}',
  etudiant: 'Student: {{nom}}',
  referentAucun: 'No teacher supervisor assigned.',

  taux: {
    titre: 'Declared attendance',
    detail: '{{presentes}} present out of {{declarees}} declared half-day(s)',
    absences: '{{count}} absence(s)',
    aucune: 'No half-day declared yet: there is no rate so far.',
    note: 'This rate covers half-days at the company; it is never added to the class roll-call rate.',
  },

  presences: {
    titre: 'Half-days',
    aucune: 'No half-day declared.',
    date: 'Date',
    demiJournee: 'Time',
    statut: 'Attendance',
    motif: 'Reason for a justified absence',
    motifAide: 'Required for a justified absence, 3 to 200 characters.',
    ajouter: 'Declare',
    corriger: 'Correct',
    retirer: 'Remove',
    retirerTitre: 'Remove this half-day?',
    retirerTexte: 'The declaration disappears from the follow-up. A wrong declaration is removed, not kept.',
    declareePar: 'Declared by',
    declareeLe: 'on',
  },

  demiJournee: {
    matin: 'Morning',
    apres_midi: 'Afternoon',
  },

  statut: {
    present: 'Present',
    absent: 'Absent',
    justifie: 'Justified absence',
  },

  source: {
    tuteur: 'the tutor',
    referent: 'the supervisor',
    admin: 'the administration',
  },

  jalons: {
    titre: 'Stage milestones',
    aide: 'A milestone is validated once; a second pass corrects the date and the comment.',
    demarrage: 'Start',
    mi_parcours: 'Midway',
    bilan: 'Review',
    fait: 'Validated on {{date}}',
    aFaire: 'To validate',
    enRetard: 'Overdue since {{date}}',
    prevu: 'Planned for {{date}}',
    commentaire: 'Comment',
    valider: 'Validate this milestone',
  },

  referent: {
    titre: 'Teacher supervisor',
    aide: 'Set by the administration when signing; they can declare attendance and validate milestones.',
    choisir: 'Choose a supervisor',
    enregistrer: 'Save',
  },

  lien: {
    titre: 'Tutor link',
    aide: 'An account-free link: the tutor declares this week’s attendance and sees only their student.',
    tirer: 'Create the link',
    renouveler: 'Renew the link',
    copier: 'Copy the link',
    copie: 'Link copied.',
    revoquer: 'Revoke',
    actif: 'Link active',
    inactif: 'No active link',
    renouvelerAide: 'Renewing immediately invalidates the previous link.',
    coupe: 'The supervisor has changed: the previous link no longer works. Create a new link and send it to the tutor.',
  },

  publique: {
    introuvable: 'This follow-up link is no longer valid. Ask the school for a new one.',
    titre: 'Follow-up of {{nom}}’s stage',
    consigne: 'Week from {{debut}} to {{fin}}: declare the attendance of each half-day.',
    enregistrer: 'Save',
    enregistree: 'Half-day saved.',
    retour: 'Back to home',
  },

  messages: {
    declaree: 'Half-day declared.',
    corrigee: 'Half-day corrected.',
    retiree: 'Half-day removed.',
    jalonValide: 'Milestone validated.',
    referentPose: 'Supervisor saved.',
    lienTire: 'Tutor link created.',
    lienRevoque: 'Tutor link revoked.',
  },

  erreurs: {
    MOTIF_REQUIS: 'A justified absence needs a reason.',
    PRESENCE_STAGE_INVALIDE: 'This half-day is not valid, or falls outside the stage dates.',
    CONVENTION_NON_SIGNEE: 'The agreement must be signed before any follow-up.',
    REFERENT_INVALIDE: 'The chosen supervisor must be a teacher.',
    JALON_INVALIDE: 'This milestone does not exist: start, midway or review.',
    JETON_INVALIDE: 'This follow-up link is no longer valid.',
    PRESENCE_HORS_SEMAINE: 'This page is for the current week. For an earlier day, contact the school.',
    PRESENCE_A_VENIR: 'An upcoming half-day cannot be declared yet.',
    PRESENCE_NOTEE_PAR_ECOLE: 'The school has already recorded this half-day. Contact the school to correct it.',
    PRESENCE_RETIREE: 'This half-day has just been removed. Declare it again.',
    defaut: 'The operation did not complete.',
  },
};
