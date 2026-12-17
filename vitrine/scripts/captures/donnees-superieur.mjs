// Données fictives des écrans du supérieur. Aucun nom d'école réelle, aucune personne réelle.
// La carte de la semaine n'affiche pas type_cours : le nom de la séance porte CM, TD ou TP.

import { preuvesPages, reponsePage } from './donnees-pages.mjs';

export const DATE = '2027-01-04T10:00:00Z';
export const HORLOGE = '2027-01-04T07:00:00Z';

const NOMS = {
  fr: {
    ecole: 'École de démonstration',
    groupe: 'Groupe A',
    filiere: 'Sciences numériques',
    cm: 'Analyse de données, CM',
    td: 'Atelier de statistiques, TD',
    tp: 'Travaux de mesure, TP',
    raison: 'La salle de travaux pratiques est déjà prise sur ce créneau.',
    aCorriger: 'Travaux de mesure, 2 séances restent à placer. La salle de travaux pratiques est déjà prise sur ce créneau.',
    motif: 'Atelier de la filière.',
    module: 'Travaux de mesure',
    campus: ['Campus Centre', 'Campus Nord', 'Campus Sud'],
    adresse: 'Adresse de démonstration',
    engagement: 'Jury dans un autre établissement.',
  },
  en: {
    ecole: 'Demo school',
    groupe: 'Group A',
    filiere: 'Digital sciences',
    cm: 'Data analysis, CM',
    td: 'Statistics workshop, TD',
    tp: 'Measurement lab, TP',
    raison: 'The lab room is already taken for this slot.',
    aCorriger: 'Measurement lab, 2 sessions still need a slot. The lab room is already taken for this slot.',
    motif: 'Programme workshop.',
    module: 'Measurement lab',
    campus: ['City Centre campus', 'North campus', 'South campus'],
    adresse: 'Demonstration address',
    engagement: 'Exam board at another school.',
  },
  ar: {
    ecole: 'مدرسة للعرض',
    groupe: 'الفوج أ',
    filiere: 'العلوم الرقمية',
    cm: 'تحليل البيانات، CM',
    td: 'ورشة الإحصاء، TD',
    tp: 'أعمال القياس، TP',
    raison: 'قاعة الأعمال التطبيقية محجوزة في هذا الحيز.',
    aCorriger: 'أعمال القياس، حصتان بقيتا بلا مكان. قاعة الأعمال التطبيقية محجوزة في هذا الحيز.',
    motif: 'ورشة المسار.',
    module: 'أعمال القياس',
    campus: ['حرم الوسط', 'حرم الشمال', 'حرم الجنوب'],
    adresse: 'عنوان للعرض',
    engagement: 'لجنة امتحان في مؤسسة أخرى.',
  },
};

const pageDe = (lignes) => ({ data: lignes, pagination: { hasNext: false } });

const seance = (t, id, date, creneau, nom, type, salle) => ({
  id_affectation: id,
  id_groupe: 1,
  id_user_enseignant: 2,
  date_seance: date,
  statut: 'planifie',
  groupe: { id_groupe: 1, id_filiere: 1, id_annee: 1, nom_groupe: t.groupe },
  creneau,
  salle: { id_salle: id, nom_salle: salle },
  cours: { id_cours: id, nom_cours: nom, code_cours: 'DEMO', type_cours: type, id_filiere: 1 },
  enseignant: { prenom: 'Camille', nom: 'Arden' },
});

/** Réponses de l'API fictive pour une langue. `repondre(chemin)` rend le JSON, ou null si la route est inconnue. */
export function creerDemo(langue) {
  const t = NOMS[langue];
  if (!t) throw new Error(`Langue inconnue : ${langue}`);
  const creneaux = [
    { id_creneau: 1, heure_debut: '09:00:00', heure_fin: '10:30:00' },
    { id_creneau: 2, heure_debut: '10:30:00', heure_fin: '12:00:00' },
    { id_creneau: 3, heure_debut: '14:00:00', heure_fin: '15:30:00' },
  ];
  const seances = [
    seance(t, 1, '2027-01-04', creneaux[0], t.cm, 'CM', 'B204'),
    seance(t, 2, '2027-01-05', creneaux[1], t.td, 'TD', 'B105'),
    seance(t, 3, '2027-01-06', creneaux[2], t.tp, 'TP', 'C12'),
  ];
  const annees = [{
    id_annee: 1,
    libelle: '2026-2027',
    active: true,
    date_debut: '2026-09-01',
    date_fin: '2027-06-30',
    periodes: [
      { id_periode: 1, code: 'S1', date_debut: '2026-09-01', date_fin: '2027-01-31' },
      { id_periode: 2, code: 'S2', date_debut: '2027-02-01', date_fin: '2027-06-30' },
    ],
  }];
  const filiere = { id_filiere: 1, code_filiere: 'NUM', nom_filiere: t.filiere };
  const groupe = { id_groupe: 1, id_filiere: 1, id_annee: 1, nom_groupe: t.groupe, filiere };
  const enseignant = { id_user: 2, user: { prenom: 'Camille', nom: 'Arden', email: 'enseignant@example.test' } };
  const admin = {
    id_user: 1, prenom: 'Sami', nom: 'Solan', email: 'administration@example.test', role: 'admin',
  };
  const etudiant = {
    id_user: 11, prenom: 'Inès', nom: 'Morel', email: 'etudiant@example.test', role: 'etudiant',
  };
  // VIT-30 : l'enseignante vacataire des disponibilités, et les trois campus avec leurs temps de trajet
  const vacataire = {
    id_user: 2, prenom: 'Camille', nom: 'Arden', email: 'enseignant@example.test', role: 'enseignant', statut: 'vacataire',
  };
  const campus = t.campus.map((nom, i) => ({
    id_campus: i + 1, code: ['CEN', 'NOR', 'SUD'][i], nom, adresse: `${t.adresse} ${i + 1}`, nb_salles: [18, 9, 6][i], actif: true,
  }));
  const trajets = {
    defaut_minutes: 30,
    trajets: [
      { id_campus_a: 1, id_campus_b: 2, minutes: 25 },
      { id_campus_a: 1, id_campus_b: 3, minutes: 40 },
      { id_campus_a: 2, id_campus_b: 3, minutes: 45 },
    ],
  };
  const jourCreneau = (id, jour, debut, fin) => ({ id_creneau: id, jour_semaine: jour, heure_debut: debut, heure_fin: fin, variante: 'normale' });
  const S2 = { date_debut: '2027-02-01', date_fin: '2027-06-30' };
  const disponibilites = [
    { id_disponibilite: 1, ...S2, disponible: true, preference: 'prefere', creneau: jourCreneau(1, 'lundi', '09:00:00', '10:30:00') },
    { id_disponibilite: 2, ...S2, disponible: true, preference: 'neutre', creneau: jourCreneau(2, 'lundi', '10:30:00', '12:00:00') },
    { id_disponibilite: 3, ...S2, disponible: true, preference: 'eviter', creneau: jourCreneau(3, 'mercredi', '14:00:00', '15:30:00') },
    { id_disponibilite: 4, date_debut: '2027-03-11', date_fin: '2027-03-11', disponible: false, preference: 'neutre',
      raison_indisponibilite: t.engagement, creneau: jourCreneau(4, 'jeudi', '09:00:00', '10:30:00') },
  ];
  const profil = { role: 'admin' };
  const rapport = {
    id_snapshot: 3,
    seances_creees: 42,
    enseignements: [{
      id_enseignement: 8,
      module: t.module,
      complet: false,
      heures_prevues: 18,
      heures_planifiees: 16,
      seances: 10,
      lecons_non_placees: 2,
      type: 'TP',
      sautees: [{ date: '2027-01-06', message: t.raison }],
    }],
    exclus: [],
    avertissements: [],
    resume: { seances_creees: 42, enseignements_complets: 3, enseignements_incomplets: 1, enseignements_exclus: 0, conflits: 0 },
    a_corriger: [{ type: 'enseignement_incomplet', texte: t.aCorriger, lien: '/gestion/enseignements?enseignement=8' }],
  };
  const session = {
    id_generation_session: 1,
    createdAt: DATE,
    status: 'completed',
    progress: 100,
    config: { moteur: 'timefold', rapport },
  };
  const demande = {
    id_demande: 1,
    statut_demande: 'approuve',
    motif: t.motif,
    date_demande: '2027-01-05',
    date_seance_origine: '2027-01-12',
    id_creneau_origine: 1,
    creneauOrigine: { heure_debut: '09:00:00' },
    nouvelle_date: '2027-01-14',
    id_creneau_nouveau: 2,
    enseignant: { prenom: 'Camille', nom: 'Arden' },
    affectation: { cours: { nom_cours: t.cm }, groupe: { nom_groupe: t.groupe }, date_seance: '2027-01-12', creneau: creneaux[0] },
  };
  const appel = {
    seance: { cours: t.cm, heure_debut: '09:00', heure_fin: '10:30', salle: 'B204', groupe: t.groupe, date: '2027-01-04' },
    appel: { ouvert: true },
    presents: 2,
    retards: 0,
    url: 'http://planner-apercu.test/presence?c=demonstration',
    expire_dans_ms: 30000,
    code: 'demonstration',
    etudiants: [
      { id_user: 11, nom: 'Morel', prenom: 'Inès', present: true, statut: 'present', source: 'scan' },
      { id_user: 12, nom: 'Keller', prenom: 'Adam', present: true, statut: 'present', source: 'scan' },
      { id_user: 13, nom: 'Vidal', prenom: 'Noam', present: false, statut: 'absent', source: null },
      { id_user: 14, nom: 'Costa', prenom: 'Lina', present: false, statut: 'absent', source: null },
    ],
  };
  const preuves = {
    semaine: [t.cm, t.td, t.tp],
    raison: t.raison,
    report: langue === 'ar' ? 'مقبولة' : langue === 'en' ? 'Approved' : 'Approuvée',
    appel: ['Inès', langue === 'ar' ? 'المناداة' : langue === 'en' ? 'Roll call' : 'Appel'],
    campus: [t.campus[0], t.campus[2]],
    disponibilites: t.engagement,
    ...preuvesPages(langue),
  };
  return {
    preuves,
    profil,
    repondre(chemin) {
      if (chemin === '/api/etablissement') {
        return { nom: t.ecole, nom_court: 'Planner', produit: 'Planner', logo: null, modele_edt: 'planner' };
      }
      if (chemin === '/api/auth/me') return { user: { etudiant, enseignant: vacataire }[profil.role] ?? admin };
      if (chemin === '/api/auth/csrf-token') return { csrfToken: 'demonstration' };
      if (chemin === '/api/calendrier/annees') return annees;
      if (chemin.startsWith('/api/filieres')) return pageDe([filiere]);
      if (chemin.startsWith('/api/groupes')) return pageDe([groupe]);
      if (chemin.startsWith('/api/enseignants')) return pageDe([enseignant]);
      if (chemin.startsWith('/api/creneaux')) return pageDe(creneaux);
      if (chemin.startsWith('/api/affectations/groupe/')) return pageDe(seances);
      if (chemin.startsWith('/api/affectations')) return pageDe([seances[0]]);
      if (chemin.startsWith('/api/generation-automatique/sessions')) return [session];
      if (chemin.startsWith('/api/demandes-report')) return pageDe([demande]);
      if (chemin.startsWith('/api/notifications/')) return [];
      if (chemin.startsWith('/api/presences/seances/')) return appel;
      if (chemin === '/api/campus/trajets') return trajets;
      if (chemin === '/api/campus') return campus;
      if (chemin.startsWith('/api/disponibilites/enseignant/')) return disponibilites;
      if (chemin === '/api/quiz/config') return { actif: false };
      const page = reponsePage(chemin, langue);
      if (page !== null) return page;
      return null;
    },
  };
}
