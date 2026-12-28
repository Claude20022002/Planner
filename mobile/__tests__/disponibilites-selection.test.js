// Rôle : choisir plusieurs créneaux (MOB-23) : jours, journée, « Mêmes heures », créneaux déjà déclarés. Sans écran.
import {
  SELECTION_VIDE, basculerHeure, basculerJour, basculerJournee, dejaDeclares, etatJournee, jourModele, recopierHeures, retirerPris,
} from '../src/enseignant/service/selection';

const creneau = (id_creneau, debut, fin) => ({ id_creneau, heure_debut: `${debut}:00`, heure_fin: `${fin}:00` });
const LUNDI = { jour: 'lundi', liste: [creneau(1, '08:00', '10:00'), creneau(2, '14:00', '16:00')] };
const MARDI = { jour: 'mardi', liste: [creneau(3, '08:00', '10:00'), creneau(4, '14:00', '16:00')] };
// Le samedi : 8 h à 10 h, puis 14 h à 15 h 30, qui n'est pas 14 h à 16 h
const SAMEDI = { jour: 'samedi', liste: [creneau(5, '08:00', '10:00'), creneau(6, '14:00', '15:30')] };
const GRILLE = [LUNDI, MARDI, SAMEDI];
const FORM = { date_debut: '2027-01-05', date_fin: '2027-06-30', disponible: true, preference: 'neutre' };
const jours = (...groupes) => groupes.reduce(basculerJour, SELECTION_VIDE);

test('décocher un jour oublie ses heures, pas celles des autres', () => {
  let s = basculerHeure(basculerHeure(jours(LUNDI, MARDI), 'lundi', 1), 'mardi', 3);
  s = basculerJour(s, LUNDI);
  expect(s).toMatchObject({ jours: ['mardi'], heures: [3] });
  expect(basculerJour(s, LUNDI).heures).toEqual([3]);
});

test('« Toute la journée » saute le déjà déclaré, puis décoche ; rien de libre : pas de case', () => {
  const pris = { 2: { disponible: true } };
  const s = basculerJournee(jours(LUNDI), LUNDI, pris);
  expect(s.heures).toEqual([1]);
  expect(etatJournee(s, LUNDI, pris)).toBe(true);
  expect(basculerJournee(s, LUNDI, pris).heures).toEqual([]);
  expect(etatJournee(s, LUNDI, {})).toBe('mixed');
  expect(etatJournee(s, LUNDI, { 1: {}, 2: {} })).toBeNull();
});

test('« Mêmes heures » recopie le premier jour rempli de la semaine, sans arrondir', () => {
  // Coché en dernier, le lundi reste le modèle : l'ordre est celui de la semaine
  let s = basculerHeure(jours(SAMEDI, MARDI, LUNDI), 'mardi', 4);
  expect(jourModele(s, GRILLE)).toBe(MARDI);
  s = basculerJournee(s, LUNDI, {});
  expect(jourModele(s, GRILLE)).toBe(LUNDI);
  const copie = recopierHeures(s, GRILLE, {});
  expect([...copie.heures].sort()).toEqual([1, 2, 3, 4, 5]);
  expect(copie.manques).toEqual({ samedi: [LUNDI.liste[1]] });
  expect(basculerHeure(copie, 'samedi', 6).manques).toEqual({});
});

test('« Mêmes heures » remplace les heures du jour et saute le déjà déclaré', () => {
  const s = basculerHeure(basculerHeure(jours(LUNDI, MARDI), 'lundi', 1), 'mardi', 4);
  expect([...recopierHeures(s, GRILLE, {}).heures].sort()).toEqual([1, 3]);
  expect(recopierHeures(s, GRILLE, { 3: {} })).toMatchObject({ heures: [1], manques: {} });
  expect(jourModele(basculerHeure(jours(LUNDI), 'lundi', 1), GRILLE)).toBeNull();
  expect(jourModele(jours(LUNDI, MARDI), GRILLE)).toBeNull();
});

test('le déjà déclaré suit la période et l’état ; une heure prise se décoche', () => {
  const absence = { id_disponibilite: 9, disponible: false, preference: 'neutre', date_debut: '2027-02-01', date_fin: '2027-02-05', creneau: { id_creneau: 1 } };
  const semestre = { id_disponibilite: 8, ...FORM, id_creneau: 3 };
  expect(dejaDeclares(GRILLE, [absence, semestre], FORM)).toEqual({ 3: semestre });
  const semaine = { ...FORM, date_debut: '2027-02-02', date_fin: '2027-02-03' };
  const pris = dejaDeclares(GRILLE, [absence, semestre], semaine);
  expect(pris).toEqual({ 1: absence, 3: semestre });
  expect(retirerPris({ ...SELECTION_VIDE, heures: [1, 2, 3] }, pris).heures).toEqual([2]);
  expect(dejaDeclares(GRILLE, [semestre], { ...FORM, date_debut: '' })).toEqual({});
  expect(dejaDeclares(GRILLE, [semestre], { ...FORM, date_debut: '2027-07-01' })).toEqual({});
});
