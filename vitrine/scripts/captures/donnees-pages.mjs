// Données fictives des écrans Socle, Espace de cours et Annonces. Aucune école réelle, aucune personne réelle.
// L'application n'est pas modifiée : ces réponses restent dans le script de captures.

const TEXTES = {
  fr: {
    cours: 'Analyse de données',
    groupe: 'Groupe A',
    groupeB: 'Groupe B',
    section: 'Cours',
    lienNotes: 'Notes du cours magistral',
    lienAtelier: "Énoncé de l'atelier",
    lienMesure: 'Protocole de mesure',
    annonceAtelier: 'Atelier de la filière',
    corpsAtelier: "L'atelier du 14 janvier est maintenu en salle C12.",
    annonceSupports: 'Liens du cours publiés',
    corpsSupports: "Les liens du cours d'analyse de données sont en ligne.",
    annonceSalle: 'Salle B204 fermée',
    corpsSalle: 'La salle B204 est fermée le 6 janvier.',
    cible: 'Groupe A',
    filiere: 'Sciences numériques',
    filiere2: 'Sciences de la mesure',
  },
  en: {
    cours: 'Data analysis',
    groupe: 'Group A',
    groupeB: 'Group B',
    section: 'Course',
    lienNotes: 'Lecture notes',
    lienAtelier: 'Workshop sheet',
    lienMesure: 'Measurement protocol',
    annonceAtelier: 'Programme workshop',
    corpsAtelier: 'The workshop on 14 January stays in room C12.',
    annonceSupports: 'Course links published',
    corpsSupports: 'The data analysis course links are online.',
    annonceSalle: 'Room B204 closed',
    corpsSalle: 'Room B204 is closed on 6 January.',
    cible: 'Group A',
    filiere: 'Digital sciences',
    filiere2: 'Measurement science',
  },
  ar: {
    cours: 'تحليل البيانات',
    groupe: 'الفوج أ',
    groupeB: 'الفوج ب',
    section: 'الدرس',
    lienNotes: 'مذكرات الدرس',
    lienAtelier: 'ورقة الورشة',
    lienMesure: 'بروتوكول القياس',
    annonceAtelier: 'ورشة المسار',
    corpsAtelier: 'ورشة 14 يناير تبقى في القاعة C12.',
    annonceSupports: 'روابط الدرس منشورة',
    corpsSupports: 'روابط درس تحليل البيانات متاحة.',
    annonceSalle: 'القاعة B204 مغلقة',
    corpsSalle: 'القاعة B204 مغلقة يوم 6 يناير.',
    cible: 'الفوج أ',
    filiere: 'العلوم الرقمية',
    filiere2: 'علوم القياس',
  },
};

const SALLES = [
  { nom: 'C12', heures: 34.4, taux: 86 },
  { nom: 'B204', heures: 28.8, taux: 72 },
  { nom: 'B105', heures: 22, taux: 55 },
  { nom: 'A01', heures: 15.2, taux: 38 },
  { nom: 'D3', heures: 7.2, taux: 18 },
  { nom: 'E2', heures: 2.4, taux: 6 },
];

const CHARGE = [
  { id_user: 2, prenom: 'Camille', nom: 'Arden', nombre_seances: 14, total_heures: 22, nombre_cours_differents: 3 },
  { id_user: 3, prenom: 'Noam', nom: 'Vidal', nombre_seances: 10, total_heures: 16, nombre_cours_differents: 2 },
  { id_user: 4, prenom: 'Lina', nom: 'Costa', nombre_seances: 9, total_heures: 14, nombre_cours_differents: 2 },
  { id_user: 5, prenom: 'Adam', nom: 'Keller', nombre_seances: 6, total_heures: 9, nombre_cours_differents: 1 },
];

const lien = (id, titre, url, ordre) => ({
  id_support: id,
  type: 'lien',
  titre,
  url,
  type_mime: null,
  taille: null,
  dans_bibliotheque: false,
  ordre,
  visible: true,
  visible_du: null,
  visible_jusqu_au: null,
  auteur: { id_user: 2, nom: 'Arden', prenom: 'Camille' },
  modifiable: false,
  createdAt: '2027-01-04T08:00:00.000Z',
});

const annonce = (id, titre, corps, lu) => ({
  id,
  titre,
  corps,
  cible: null,
  auteur: { prenom: 'Camille', nom: 'Arden', role: 'enseignant' },
  date: '2027-01-04T09:00:00.000Z',
  lu_le: lu,
  piece_jointe: null,
});

/** Textes que la capture doit voir à l'écran, pour une langue. */
export function preuvesPages(langue) {
  const t = TEXTES[langue];
  if (!t) throw new Error(`Langue inconnue : ${langue}`);
  return {
    occupation: 'C12',
    supports: [t.lienNotes, t.cours],
    annonces: t.annonceAtelier,
  };
}

/** JSON d'une route de ces trois écrans, ou null si la route n'est pas la leur. */
export function reponsePage(chemin, langue) {
  const t = TEXTES[langue];
  if (!t) return null;
  const periode = { annee: '2026-2027', date_debut: '2026-09-01', date_fin: '2027-01-31' };
  if (chemin === '/api/statistiques/kpis') {
    return {
      periode,
      kpis: {
        taux_occupation_salles: {
          valeur: 46,
          unite: '%',
          detail: { salles_occupees: 6, total_salles: 6 },
          graphique: SALLES,
        },
        moyenne_heures_enseignant: {
          valeur: 15.3,
          unite: 'h',
          detail: { enseignants_actifs: 4, total_heures: 61 },
        },
        moyenne_heures_etudiant: {
          valeur: 12,
          unite: 'h',
          detail: { etudiants_concernes: 80 },
        },
        creneaux_les_plus_demandes: { top: [] },
        taux_conflits: {
          valeur: 0,
          unite: '%',
          detail: { conflits_non_resolus: 0, total_conflits: 0, total_affectations: 42 },
        },
        duree_moyenne_cours: { valeur: 90, unite: 'min', valeur_heures: 1.5 },
        repartition_par_filiere: {
          data: [
            { id_filiere: 1, nom: t.filiere, nombre_seances: 24, nombre_heures: 36 },
            { id_filiere: 2, nom: t.filiere2, nombre_seances: 10, nombre_heures: 15 },
          ],
        },
      },
    };
  }
  if (chemin === '/api/statistiques/enseignants/charge') return { periode, charge_enseignants: CHARGE };
  if (chemin === '/api/statistiques/groupes/occupation') {
    return {
      periode,
      occupation_groupes: [
        { id_groupe: 1, nom_groupe: t.groupe, niveau: 'L2', nombre_seances: 18, total_heures: 27 },
        { id_groupe: 2, nom_groupe: t.groupeB, niveau: 'L2', nombre_seances: 12, total_heures: 18 },
      ],
    };
  }
  if (/\/classes\/\d+\/\d+\/supports$/.test(chemin)) {
    return {
      classe: { id_cours: 1, code_cours: 'ANA', nom_cours: t.cours, id_groupe: 1, nom_groupe: t.groupe },
      gere: false,
      sections: [{
        id_section: 1,
        titre: t.section,
        ordre: 0,
        visible: true,
        visible_du: null,
        visible_jusqu_au: null,
        supports: [
          lien(1, t.lienNotes, 'https://notes.example.test/cm', 0),
          lien(2, t.lienAtelier, 'https://atelier.example.test/td', 1),
          lien(3, t.lienMesure, 'https://mesure.example.test/tp', 2),
        ],
      }],
    };
  }
  if (/\/classes\/\d+\/\d+\/sondages$/.test(chemin)) return { actif: false, gere: false, sondages: [] };
  if (chemin === '/api/annonces') {
    const atelier = annonce('a1', t.annonceAtelier, t.corpsAtelier, null);
    const liens = annonce('a2', t.annonceSupports, t.corpsSupports, '2027-01-03T10:00:00.000Z');
    const salle = annonce('a3', t.annonceSalle, t.corpsSalle, '2027-01-02T10:00:00.000Z');
    for (const ligne of [atelier, liens, salle]) ligne.cible = t.cible;
    return { non_lues: 1, annonces: [atelier, liens, salle] };
  }
  return null;
}
