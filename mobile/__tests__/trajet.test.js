// Rôle : le temps jusqu'au campus suivant. Rien si le campus est le même, inconnu, ou si l'appel ne part pas.
import fs from 'fs';
import path from 'path';
import { minutesEntreCampus, minutesJusquAuSuivant, seanceSuivante, TRAJET_ACTIF } from '../src/etudes/trajet';

const src = path.join(__dirname, '..', 'src');
const lire = (...morceaux) => fs.readFileSync(path.join(src, ...morceaux), 'utf8');

const seance = (id, heure, code) => ({
  id,
  start: new Date(`2026-12-09T${heure}:00`),
  status: 'planifie',
  raw: { salle: { campus: code ? { code } : null } },
});

const REFERENTIEL = {
  defaut_minutes: 30,
  trajets: [{ minutes: 20, campus_a: { code: 'N' }, campus_b: { code: 'S' } }],
};

test('la séance suivante ignore le passé, l’annulation et celle qui attend une date', () => {
  const courante = seance(2, '10:00', 'N');
  const liste = [
    seance(1, '08:00', 'S'),
    { ...seance(3, '11:00', 'S'), status: 'annule' },
    { ...seance(4, '12:00', 'S'), status: 'a_reprogrammer' },
    seance(5, '14:00', 'S'),
  ];
  expect(seanceSuivante(courante, liste).id).toBe(5);
  expect(seanceSuivante(seance(9, '18:00', 'N'), liste)).toBeNull();
});

test('même campus ou campus inconnu : pas de ligne', () => {
  expect(minutesEntreCampus('N', 'N', REFERENTIEL)).toBeNull();
  expect(minutesEntreCampus('', 'S', REFERENTIEL)).toBeNull();
  expect(minutesEntreCampus('N', '', REFERENTIEL)).toBeNull();
  const ici = seance(1, '10:00', 'N');
  expect(minutesJusquAuSuivant(ici, [seance(2, '12:00', 'N')], REFERENTIEL)).toBeNull();
  expect(minutesJusquAuSuivant(ici, [seance(2, '12:00', '')], REFERENTIEL)).toBeNull();
});

test('deux campus : la paire du serveur, dans les deux sens, sinon le défaut', () => {
  expect(minutesEntreCampus('N', 'S', REFERENTIEL)).toBe(20);
  expect(minutesEntreCampus('S', 'N', REFERENTIEL)).toBe(20);
  expect(minutesEntreCampus('N', 'O', REFERENTIEL)).toBe(30);
  expect(minutesEntreCampus('N', 'O', { trajets: [] })).toBeNull();
  const ici = seance(1, '10:00', 'N');
  expect(minutesJusquAuSuivant(ici, [seance(2, '12:00', 'S')], REFERENTIEL)).toBe(20);
});

test('trajet masqué : pas de ligne et pas d’appel', () => {
  expect(TRAJET_ACTIF).toBe(false);
  const ligne = lire('etudes', 'LigneTrajet.jsx');
  const garde = ligne.indexOf('if (!TRAJET_ACTIF) return undefined');
  expect(garde).toBeGreaterThan(ligne.indexOf('useEffect'));
  expect(garde).toBeLessThan(ligne.indexOf('getNetworkStateAsync()'));
  expect(garde).toBeLessThan(ligne.indexOf('chargerSeances('));
  expect(garde).toBeLessThan(ligne.indexOf('chargerTrajets()'));
  expect(ligne).toMatch(/if \(!TRAJET_ACTIF \|\| minutes == null\) return null/);
});

test('hors connexion la ligne ne part pas, et elle est sous la salle', () => {
  const ligne = lire('etudes', 'LigneTrajet.jsx');
  const bloc = lire('etudes', 'BlocSalle.jsx');
  const garde = ligne.indexOf('if (reseauCoupe');
  const appel = ligne.indexOf('chargerTrajets()');
  expect(garde).toBeGreaterThan(-1);
  expect(appel).toBeGreaterThan(garde);
  expect(ligne).not.toMatch(/Animated\.View/);
  expect(bloc).toMatch(/LigneTrajet/);
  expect(bloc).not.toMatch(/Animated\.View/);
});
