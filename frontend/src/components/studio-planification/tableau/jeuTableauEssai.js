/**
 * Jeu d'essai du tableau du jour (EDT-09 P1), pour les tests `node --test` seulement : aucune page ne l'importe.
 * Données fictives : semaine du lundi 8 janvier 2035 ; le mardi 9 porte deux régimes, un horaire de Ramadan, une
 * séance sans salle, une séance hors de la portée (filière 3) et une séance sur un créneau inconnu.
 */
export const LUNDI = '2035-01-08';
export const MARDI = '2035-01-09';

const creneau = (id, jour, debut, fin, regime = 'initiale') => ({ id_creneau: id, jour_semaine: jour, heure_debut: debut, heure_fin: fin, regime });
const seance = (id, date, idCreneau, idGroupe, idSalle, idEnseignant, idEnseignement, idCours) => ({
  id_affectation: id, date_seance: date, statut: 'planifie', id_creneau: idCreneau, id_groupe: idGroupe, id_salle: idSalle,
  id_user_enseignant: idEnseignant, id_enseignement: idEnseignement, id_cours: idCours,
});

export const jeuEssai = () => ({
  semaine: { lundi: LUNDI, dimanche: '2035-01-14' },
  creneaux: [
    creneau(1, 'mardi', '08:30', '10:15'), creneau(2, 'mardi', '10:30', '12:15'), creneau(3, 'mardi', '08:30', '10:15', 'alternance'),
    creneau(4, 'mardi', '13:00', '14:45', 'alternance'), creneau(5, 'lundi', '08:30', '10:15'),
  ],
  horaires: { [`2|${MARDI}`]: { heure_debut: '10:00', heure_fin: '11:30' } },
  groupes: [
    { id_groupe: 1, id_groupe_parent: null, id_filiere: 1, effectif: 60 },
    { id_groupe: 2, id_groupe_parent: 1, id_filiere: 1, effectif: 30 },
    { id_groupe: 3, id_groupe_parent: 1, id_filiere: 1, effectif: 30 },
    { id_groupe: 4, id_groupe_parent: 2, id_filiere: 1, effectif: 15 },
    { id_groupe: 5, id_groupe_parent: null, id_filiere: 2, effectif: 40 },
    { id_groupe: 6, id_groupe_parent: null, id_filiere: 3, effectif: 20 },
  ],
  salles: [
    { id_salle: 10, id_campus: 1, disponible: true, capacite: 40, type_salle: 'TD' },
    { id_salle: 11, id_campus: 1, disponible: true, capacite: 30, type_salle: 'TD' },
    { id_salle: 12, id_campus: 2, disponible: true, capacite: 80, type_salle: 'amphi' },
    { id_salle: 13, id_campus: 1, disponible: false, capacite: 20, type_salle: 'TP' },
    { id_salle: 14, id_campus: 1, disponible: false, capacite: 20, type_salle: 'TP' },
  ],
  enseignants: [{ id_user: 7, statut: 'permanent' }, { id_user: 8, statut: 'vacataire' }, { id_user: 9, statut: 'permanent' }],
  enseignements: [
    { id_enseignement: 50, groupes: [1], co_enseignants: [9], composante: { type: 'CM' } },
    { id_enseignement: 51, groupes: [2], co_enseignants: [], composante: { type: 'TD' } },
    { id_enseignement: 52, groupes: [5, 3], co_enseignants: [], composante: { type: 'TD' } },
  ],
  seances: [
    seance(100, MARDI, 1, 1, 10, 7, 50, 30),
    seance(101, MARDI, 2, 2, 11, 8, 51, 31),
    seance(102, MARDI, 3, 5, 14, 8, 52, 32),
    seance(103, MARDI, 4, 6, null, 7, null, 33),
    seance(104, LUNDI, 5, 4, 12, 9, null, 31),
    seance(105, MARDI, 99, 2, 10, 8, 51, 31),
    seance(106, LUNDI, 5, 3, 11, 8, 51, 31),
  ],
});

export const libellesEssai = () => ({
  salles: { 10: { nom: 'B12', id_campus: 1 }, 11: { nom: 'B2', id_campus: 1 }, 12: { nom: 'A1', id_campus: 2 }, 14: { nom: 'C3', id_campus: 1 } },
  campus: { 1: { nom: 'Nord' }, 2: { nom: 'Centre' } },
  enseignants: {
    7: { prenom: 'Ana', nom: 'Zola', departement: 'Informatique' },
    8: { prenom: 'Bo', nom: 'Diallo', departement: 'Réseaux' },
    9: { prenom: 'Cy', nom: 'Diallo', departement: 'Informatique' },
  },
  groupes: { 1: { nom: 'L2 Info' }, 2: { nom: 'TD1' }, 3: { nom: 'TD2' }, 4: { nom: 'TP1' }, 5: { nom: 'L3 Réseaux' }, 6: { nom: 'M1' } },
  cours: { 30: { nom: 'Systèmes' }, 31: { nom: 'Réseaux' }, 32: { nom: 'Bases de données' }, 33: { nom: 'Anglais' } },
  filieres: { 1: { nom: 'Informatique' }, 2: { nom: 'Réseaux' } },
});

/** Portée d'un compte limité aux filières 1 et 2. */
export const horsFiliere3 = (groupe) => groupe.id_filiere !== 3;
