// API fictive du parcours Emploi du temps, disponible uniquement dans Playwright.
export const origine = 'http://planner-apercu.test';
export const dateReference = '2027-01-04T10:00:00Z';

export function creerDemo(langue) {
  const fr = langue === 'fr';
  const identite = { nom: fr ? 'École de démonstration' : 'Demo school', nom_court: 'Planner', produit: 'Planner', logo: null, modele_edt: 'planner' };
  const enseignant = { id_user: 2, prenom: 'Camille', nom: 'Arden', email: 'enseignant@example.test', role: 'enseignant' };
  const admin = { id_user: 1, prenom: 'Sami', nom: 'Solan', email: 'administration@example.test', role: 'admin' };
  const filiere = { id_filiere: 1, code_filiere: 'NUM', nom_filiere: fr ? 'Sciences numériques' : 'Digital sciences' };
  const groupe = { id_groupe: 1, id_filiere: 1, nom_groupe: fr ? 'Groupe A' : 'Group A', filiere };
  const annees = [{ id_annee: 1, libelle: '2026–2027', active: true, date_debut: '2026-09-01', date_fin: '2027-06-30',
    periodes: [{ id_periode: 1, code: 'S1', date_debut: '2026-09-01', date_fin: '2027-01-31' },
      { id_periode: 2, code: 'S2', date_debut: '2027-02-01', date_fin: '2027-06-30' }] }];
  const creneaux = [
    { id_creneau: 1, heure_debut: '09:00:00', heure_fin: '10:30:00' },
    { id_creneau: 2, heure_debut: '10:30:00', heure_fin: '12:00:00' },
  ];
  const salle = { id_salle: 1, nom_salle: 'B204' };
  const cours = { id_cours: 1, code_cours: 'SIG-101', nom_cours: fr ? 'Analyse de données' : 'Data analysis' };
  const seance = { id_affectation: 7, id_cours: 1, id_groupe: 1, id_user_enseignant: 2, id_creneau: 1,
    id_salle: 1, date_seance: '2027-01-12', statut: 'planifie', groupe, creneau: creneaux[0], salle, cours, enseignant };
  const coursIncomplet = { id_enseignement: 8, module: fr ? 'Atelier de statistiques' : 'Statistics workshop',
    complet: false, heures_prevues: 18, heures_planifiees: 15, seances: 10, lecons_non_placees: 2, sautees: [], type: 'TD' };
  const rapport = {
    id_snapshot: 3, seances_creees: 42, enseignements: [coursIncomplet], exclus: [], avertissements: [],
    resume: { seances_creees: 42, enseignements_complets: 3, enseignements_incomplets: 1, enseignements_exclus: 0, conflits: 0 },
    a_corriger: [{ type: 'enseignement_incomplet', texte: fr ? 'Atelier de statistiques · 2 séances restent à placer.' :
      'Statistics workshop · 2 sessions still need to be scheduled.', lien: '/gestion/enseignements?enseignement=8' }],
  };
  const termine = { id_generation_session: 1, createdAt: dateReference, status: 'completed', progress: 100,
    config: { moteur: 'timefold', rapport } };
  // Attente d'EDT-11 : S2 et NUM comme dans la scène, lancée 50 s avant l'horloge figée, barre à 25 %, 38 séances sur 52.
  const enCours = { ...termine, createdAt: new Date(Date.parse(dateReference) - 50_000).toISOString(), status: 'running',
    progress: 42, config: { moteur: 'timefold', etape: 'calcul', id_periode: 2, id_filieres: [1], suivi: { secondes: 50, duree_max_s: 200, placees: 38, a_placer: 52 } } };
  const entete = { annee_universitaire: '2026–2027', intitule_classe: groupe.nom_groupe, code_classe: 'NUM-A' };
  const jours = ['2027-01-11', '2027-01-12', '2027-01-13', '2027-01-14', '2027-01-15'].map((date, index) => ({
    date, libelle: new Intl.DateTimeFormat(fr ? 'fr-FR' : 'en-GB', { weekday: 'long' }).format(new Date(date)),
    matin: [{ type: 'seance', rangs: [1], matiere: index % 2 === 0 ? cours.nom_cours : coursIncomplet.module,
      enseignants: 'Camille Arden', salle: { campus: 'A', detail: salle.nom_salle } }],
    apres_midi: [],
  }));
  const edt = { entete, grille: { matin: creneaux.map((c, index) => ({ ...c, rang: index + 1 })), apres_midi: [] },
    semaines: [{ libelle: fr ? '11 au 15 janvier' : '11 to 15 January', jours }],
    pied: { legende: [] } };
  const proposition = { date: '2027-01-14', date_seance: '2027-01-14', id_creneau: 2, id_salle: 1,
    heure_debut: '10:30:00', heure_fin: '12:00:00', nom_salle: salle.nom_salle };
  let publie = false;
  let demande;
  let generation = null;
  return {
    ouvrirRapport() { generation = termine; },
    repondre(p, methode, corps, role) {
      if (p === '/api/etablissement') return identite;
      if (p === '/api/auth/me') return { user: role === 'admin' ? admin : enseignant };
      if (p === '/api/auth/csrf-token') return { csrfToken: 'demonstration' };
      if (p === '/api/calendrier/annees') return annees;
      if (p === '/api/filieres') return [filiere];
      if (p === '/api/groupes') return [groupe];
      if (p === '/api/creneaux') return creneaux;
      if (p === '/api/generation-automatique/sessions') return generation ? [generation] : [];
      if (p === '/api/generation-automatique/generer' && methode === 'POST') {
        if (corps.id_periode !== 2 || !corps.id_filieres.includes(1)) throw new Error('Période ou filière démo inattendue');
        generation = enCours;
        return { session: generation };
      }
      if (p === '/api/generation-automatique/sessions/1') return generation;
      if (p === '/api/generation-automatique/snapshots/3') return { snapshot: { affectations: [seance] } };
      if (p === '/api/emplois-du-temps/groupe/1/mensuel') return edt;
      if (p === '/api/agenda/edt-mensuel/etat') return { publie: true, dernier_envoi: dateReference,
        destinataires: 24, classes_a_republier: publie ? [] : [{ ...groupe, changements: 2 }] };
      if (p === '/api/agenda/edt-mensuel/publier' && methode === 'POST') {
        publie = true;
        return { envoye: 24, modifie: 24, inchange: 0 };
      }
      if (p === '/api/affectations/enseignant/2') return [seance];
      if (p === '/api/imprevus/assistant/seances' && methode === 'POST') return { propositions: [proposition], refus: [] };
      if (p === '/api/demandes-report' && methode === 'POST') {
        demande = { ...corps, id_demande_report: 1, statut: 'en_attente', affectation: seance, enseignant,
          id_user_enseignant: 2, nouvelle_date: proposition.date, id_creneau: 2, createdAt: dateReference };
        return demande;
      }
      if (p.startsWith('/api/demandes-report')) return demande ? [demande] : [];
      return [];
    },
  };
}
