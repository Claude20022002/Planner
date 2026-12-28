// Rôle : logique de Mon service (MOB-23, lot 2) : sections et compte à traiter, heures, créneaux et tri, période proposée, contrôles du formulaire repris du site, corps envoyés, clés d'échec.
import {
  cleEchec, corpsDeclaration, creneauxParJour, declarationVide, erreursAbsence, erreursDeclaration, heuresService, nombreATraiter,
  periodeProposee, sectionsServices, trierDeclarations,
} from '../src/enseignant/service/regles';
import { fr, en, libelleCreneau } from '../src/enseignant/service/textes';
import { deA } from '../src/quand';

const service = (statut, extra = {}) => ({ id_enseignement: Math.random(), statut_service: statut, enseignement: { heures_prevues: 30, groupes: [] }, ...extra });

test('les services se rangent en Proposés, Acceptés, Refusés ; une section vide est absente', () => {
  const sections = sectionsServices([service('accepte'), service('propose'), service('propose')]);
  expect(sections.map((s) => [s.statut, s.liste.length])).toEqual([['propose', 2], ['accepte', 1]]);
  expect(nombreATraiter([service('propose'), service('refuse')])).toBe(1);
  expect(sectionsServices(null)).toEqual([]);
});

test('les heures sont la part de l’enseignant, sinon les heures prévues', () => {
  expect(heuresService(service('propose', { heures: 12 }))).toBe(12);
  expect(heuresService(service('propose'))).toBe(30);
});

test('les créneaux de la grille normale se groupent par jour et se trient par heure', () => {
  const jours = creneauxParJour([
    { id_creneau: 3, jour_semaine: 'mardi', heure_debut: '10:00:00', heure_fin: '12:00:00' },
    { id_creneau: 1, jour_semaine: 'lundi', heure_debut: '10:00:00', heure_fin: '12:00:00', variante: 'normale' },
    { id_creneau: 2, jour_semaine: 'lundi', heure_debut: '08:00:00', heure_fin: '10:00:00' },
    { id_creneau: 4, jour_semaine: 'lundi', heure_debut: '08:00:00', heure_fin: '09:30:00', variante: 'ramadan' },
  ]);
  expect(jours.map((j) => [j.jour, j.liste.map((c) => c.id_creneau)])).toEqual([['lundi', [2, 1]], ['mardi', [3]]]);
});

test('les déclarations se trient par jour, heure puis début, comme le tableau du site', () => {
  const d = (id, jour, heure, debut) => ({ id_disponibilite: id, date_debut: debut, creneau: { jour_semaine: jour, heure_debut: heure } });
  expect(trierDeclarations([d(1, 'mardi', '08:00', '2027-01-01'), d(2, 'lundi', '10:00', '2027-01-01'), d(3, 'lundi', '10:00', '2026-12-01')]).map((x) => x.id_disponibilite)).toEqual([3, 2, 1]);
});

test('la période proposée est la première de l’année active qui n’est pas finie', () => {
  const annees = [
    { active: false, periodes: [{ date_debut: '2027-02-01', date_fin: '2027-06-30' }] },
    { active: true, periodes: [{ date_debut: '2026-09-01', date_fin: '2026-12-20' }, { date_debut: '2027-01-05', date_fin: '2027-06-30' }] },
  ];
  expect(periodeProposee(annees, '2026-12-25')).toEqual({ date_debut: '2027-01-05', date_fin: '2027-06-30' });
  expect(periodeProposee([], '2026-12-25')).toBeNull();
});

test('le formulaire vide est « disponible » pour un vacataire, « indisponible » sinon', () => {
  expect(declarationVide('vacataire', null).disponible).toBe(true);
  expect(declarationVide('permanent', null).disponible).toBe(false);
  expect(declarationVide(undefined, { date_debut: '2027-01-05', date_fin: '2027-06-30' })).toMatchObject({ date_debut: '2027-01-05', date_fin: '2027-06-30' });
});

test('contrôles du site seulement : créneau, dates, fin au plus tôt le début', () => {
  expect(erreursDeclaration({ jour: 'lundi', id_creneau: null, date_debut: '2027-01-05', date_fin: '2027-01-05' })).toEqual({ creneau: 'heureRequise' });
  expect(erreursDeclaration({ id_creneau: null, date_debut: '', date_fin: '' })).toEqual({ creneau: 'jourRequis', debut: 'dateRequise', fin: 'dateRequise' });
  expect(erreursDeclaration({ id_creneau: 2, date_debut: '2027-01-10', date_fin: '2027-01-05' })).toEqual({ fin: 'finAvantDebut' });
  expect(erreursDeclaration({ id_creneau: 2, date_debut: '2027-01-05', date_fin: '2027-01-05' })).toEqual({});
});

test('le vœu ne part que pour « disponible », la raison que pour « indisponible »', () => {
  const base = { id_creneau: '2', date_debut: '2027-01-05', date_fin: '2027-06-30', preference: 'eviter', raison_indisponibilite: '  jury  ' };
  expect(corpsDeclaration({ ...base, disponible: true })).toEqual({ id_creneau: 2, date_debut: '2027-01-05', date_fin: '2027-06-30', disponible: true, preference: 'eviter', raison_indisponibilite: null });
  expect(corpsDeclaration({ ...base, disponible: false })).toEqual({ id_creneau: 2, date_debut: '2027-01-05', date_fin: '2027-06-30', disponible: false, preference: 'neutre', raison_indisponibilite: 'jury' });
  expect(corpsDeclaration({ ...base, disponible: false, raison_indisponibilite: '  ' }).raison_indisponibilite).toBeNull();
});

test('l’absence exige ses dates dans l’ordre et un motif', () => {
  expect(erreursAbsence({ date_debut: '2027-01-05', date_fin: '2027-01-04', motif: ' ' })).toEqual({ fin: 'finAvantDebut', motif: 'motifRequis' });
  expect(erreursAbsence({ date_debut: '2027-01-05', date_fin: '2027-01-06', motif: 'Maladie' })).toEqual({});
});

test('chaque échec a sa phrase, dans les deux langues', () => {
  const cles = [{ code: 'RESEAU' }, { statut: 400 }, { statut: 403 }, { statut: 404 }, { statut: 429 }, { statut: 500 }].map(cleEchec);
  expect(cles).toEqual(['horsLigne', 'refuse400', 'refuse403', 'refuse404', 'trop', 'echec']);
  for (const tx of [fr, en]) for (const cle of cles) expect(typeof tx[cle]).toBe('string');
});

test('les deux paquets de textes ont les mêmes clés', () => {
  const cles = (o) => Object.keys(o).sort();
  expect(cles(en)).toEqual(cles(fr));
  const lundi = { jour_semaine: 'lundi', heure_debut: '08:00:00', heure_fin: '10:00:00' };
  expect(libelleCreneau(lundi, fr, 'fr')).toBe(`Lundi ${deA('08:00', '10:00', 'fr')}`);
  expect(libelleCreneau(lundi, en, 'en')).toBe(`Monday ${deA('08:00', '10:00', 'en')}`);
  expect(libelleCreneau(lundi, fr, 'fr')).not.toMatch(/–/);
});
