// Rôle : vérifie « Absences » quand le dépôt de justificatifs est éteint (MOB-31) : lire sans rien cocher, et le repli d'un serveur plus ancien.
import { ScrollView } from 'react-native';
import { doublerEcrans, texteEcrit } from '../aides-test/ecrans';
import { ErreurApi } from '../src/api/client';
import { en, fr } from '../src/etudes/textes';

jest.mock('../src/api/client', () => ({ ...jest.requireActual('../src/api/client'), planner: jest.fn() }));
jest.mock('../src/verre/Feuille', () => require('../aides-test/feuille'));
jest.mock('../src/etudes/FiltreAnneeSemestre', () => ({ __esModule: true, default: () => null }));

const routeur = {};
const { act, monter } = doublerEcrans(jest, { routeur });
const { planner } = require('../src/api/client');
const i18n = require('../src/i18n').default;
const Ecran = () => require('../src/app/etudes/absences').default;
const { lireAbsences } = require('../src/justificatifs/api');
const { dureeLisible } = require('../src/etudes/absences');

const LIGNES = [
  { id_affectation: 1, date: '2026-12-10', heure_debut: '13:30', heure_fin: '15:15', cours: 'Algorithmique', type_seance: 'TD', etat: null },
  { id_affectation: 2, date: '2026-12-03', heure_debut: '08:00', heure_fin: '09:45', cours: 'Réseaux', type_seance: 'CM', etat: 'justifiee' },
];
const repondre = (table) => planner.mockImplementation(async (chemin) => {
  const cle = Object.keys(table).find((debut) => String(chemin).startsWith(debut));
  // Le 404 exact d'un serveur qui ne connaît pas la route (backend/middleware/errorHandler.js)
  if (!cle) throw new ErreurApi(404, 'absente', 'INTROUVABLE');
  if (table[cle] instanceof Error) throw table[cle];
  return table[cle];
});
const chemins = () => planner.mock.calls.map(([chemin]) => chemin);
const ecrit = (rendu) => texteEcrit(rendu).replace(/\u00a0/g, ' ');
const cases = (rendu) => rendu.root.findAll((n) => n.props.accessibilityRole === 'checkbox');
const abs = fr.etudes.absences;

beforeEach(async () => {
  planner.mockReset();
  await act(async () => { i18n.changeLanguage('fr'); });
});

test('dépôt éteint : le nombre, la durée, les lignes et la phrase de la scolarité, rien à cocher', async () => {
  repondre({ '/presences/absences': { depot_ouvert: false, data: LIGNES } });
  const rendu = await monter(Ecran());
  const lu = ecrit(rendu);
  expect(lu).toContain('3 h 30');
  expect(lu).toContain(abs.dureeTotale);
  expect(lu).toContain('Dont 1 h 45 justifiées');
  expect(lu).toContain('13 h 30 à 15 h 15');
  expect(lu).toContain(abs.versScolarite);
  expect(lu.split(abs.etats.justifiee)).toHaveLength(2);
  expect(lu).not.toContain(abs.etats.a_justifier);
  expect(lu).not.toContain(abs.intro);
  expect(lu).not.toContain(abs.aucunDepot);
  expect(cases(rendu)).toHaveLength(0);
  expect(chemins()).toEqual(['/presences/absences']);
  const nom = rendu.root.findAll((n) => n.props.accessible && String(n.props.accessibilityLabel).includes('Algorithmique'))[0].props.accessibilityLabel;
  expect(nom.replace(/\u00a0/g, ' ')).toMatch(/de 13 h 30 à 15 h 15, Algorithmique, TD$/);
});

test('les diagrammes viennent après la liste', async () => {
  repondre({ '/presences/absences': { depot_ouvert: false, data: LIGNES } });
  const lu = ecrit(await monter(Ecran()));
  expect(lu.indexOf(abs.parCours)).toBeGreaterThan(lu.lastIndexOf('8 h à 9 h 45'));
});

test('dépôt ouvert : les cases et « Mes dépôts » reviennent', async () => {
  repondre({
    '/presences/absences': { depot_ouvert: true, data: [{ ...LIGNES[0], etat: 'a_justifier', peut_deposer: true }] },
    '/justificatifs/mes': { data: [] },
  });
  const rendu = await monter(Ecran());
  expect(cases(rendu).length).toBeGreaterThan(0);
  expect(ecrit(rendu)).toContain(abs.aucunDepot);
  expect(ecrit(rendu)).not.toContain(abs.versScolarite);
});

test('serveur plus ancien : la route du dépôt sert encore ; fermée elle aussi, l’écran le dit', async () => {
  repondre({ '/justificatifs/absences': { data: [{ ...LIGNES[0], etat: 'a_justifier', peut_deposer: true }] }, '/justificatifs/mes': { data: [] } });
  expect(await lireAbsences({ du: '2026-09-01', au: '2027-01-15' })).toMatchObject({ depotOuvert: true, absences: [{ id_affectation: 1 }] });
  expect(chemins()).toEqual(['/presences/absences?du=2026-09-01&au=2027-01-15', '/justificatifs/absences?du=2026-09-01&au=2027-01-15']);
  repondre({ '/justificatifs/absences': new ErreurApi(404, 'éteinte') });
  expect(ecrit(await monter(Ecran()))).toContain(abs.eteinte);
});

test('une panne n’est pas prise pour un serveur ancien', async () => {
  repondre({ '/presences/absences': new ErreurApi(500, 'panne') });
  await expect(lireAbsences()).rejects.toMatchObject({ statut: 500 });
  expect(chemins()).toEqual(['/presences/absences']);
});

test('une réponse sans liste est une lecture ratée, pas « aucune absence »', async () => {
  for (const vide of [null, {}, { depot_ouvert: true }, { data: [] }, { depot_ouvert: 'true', data: [] }]) {
    repondre({ '/presences/absences': vide });
    await expect(lireAbsences()).rejects.toMatchObject({ code: 'REPONSE_ILLISIBLE' });
  }
  repondre({ '/justificatifs/absences': {} });
  await expect(lireAbsences()).rejects.toMatchObject({ code: 'REPONSE_ILLISIBLE' });
});

const DEPOSABLE = { depot_ouvert: true, data: [{ ...LIGNES[0], etat: 'a_justifier', peut_deposer: true }] };
const relire = (rendu) => act(async () => { rendu.root.findAll((n) => n.props.onChoix)[0].props.onIndisponible(new ErreurApi(500, 'sans filtre')); });

test('le dépôt s’éteint entre les deux lectures : les absences restent, sans case ni dépôt', async () => {
  repondre({ '/presences/absences': DEPOSABLE, '/justificatifs/mes': { data: [] } });
  const rendu = await monter(Ecran());
  await act(async () => { cases(rendu).find((n) => n.props.onPress).props.onPress(); });
  let lectures = 0;
  planner.mockImplementation(async (chemin) => {
    if (chemin.startsWith('/justificatifs/')) throw new ErreurApi(404, 'éteinte');
    lectures += 1;
    return lectures === 1 ? DEPOSABLE : { depot_ouvert: false, data: LIGNES };
  });
  await relire(rendu);
  expect(lectures).toBe(2);
  expect(ecrit(rendu)).toContain('Algorithmique');
  expect(ecrit(rendu)).toContain(abs.versScolarite);
  expect(ecrit(rendu)).not.toContain(abs.aucunDepot);
  expect(ecrit(rendu)).not.toContain(abs.deposer);
  expect(cases(rendu)).toHaveLength(0);
});

test('une relecture ratée le dit, garde la liste et laisse réessayer', async () => {
  repondre({ '/presences/absences': { depot_ouvert: false, data: LIGNES } });
  const rendu = await monter(Ecran());
  for (const panne of [new ErreurApi(500, 'panne'), new ErreurApi(0, 'coupé', 'RESEAU')]) {
    repondre({ '/presences/absences': panne });
    await relire(rendu);
    expect(ecrit(rendu)).toContain(abs.nonRelue);
    expect(ecrit(rendu)).toContain('Algorithmique');
  }
  repondre({ '/presences/absences': { depot_ouvert: false, data: [LIGNES[1]] } });
  await act(async () => { rendu.root.findAll((n) => n.props.accessibilityLabel === abs.reessayer && n.props.onPress)[0].props.onPress(); });
  expect(ecrit(rendu)).not.toContain(abs.nonRelue);
  expect(ecrit(rendu)).not.toContain('Algorithmique');
});

test('une ancienne réponse « ouvert » n’efface pas la nouvelle « éteint »', async () => {
  let finir;
  let lectures = 0;
  planner.mockImplementation(async (chemin) => {
    if (chemin.startsWith('/justificatifs/')) return { data: [] };
    lectures += 1;
    return lectures === 1 ? new Promise((resoudre) => { finir = () => resoudre(DEPOSABLE); }) : { depot_ouvert: false, data: LIGNES };
  });
  const rendu = await monter(Ecran());
  await relire(rendu);
  await act(async () => { finir(); });
  expect(cases(rendu)).toHaveLength(0);
  expect(ecrit(rendu)).toContain(abs.versScolarite);
});

test('aucune absence, puis hors connexion : une phrase, aucun chiffre', async () => {
  repondre({ '/presences/absences': { depot_ouvert: false, data: [] } });
  const vide = ecrit(await monter(Ecran()));
  expect(vide).toContain(abs.vide);
  expect(vide).not.toContain(abs.dureeTotale);
  expect(vide).not.toContain(abs.versScolarite);
  repondre({ '/presences/absences': new ErreurApi(0, 'coupé', 'RESEAU') });
  const coupe = await monter(Ecran());
  expect(ecrit(coupe)).toContain(abs.listeHorsLigne);
  expect(coupe.root.findAllByType(ScrollView).length).toBeGreaterThan(0);
});

test('la durée se lit en heures et minutes, dans les deux langues', () => {
  const lire = (...a) => dureeLisible(...a).replace(/\u00a0/g, ' ');
  expect([lire(450, 'fr'), lire(120, 'fr'), lire(45, 'fr'), lire(65, 'fr'), lire(0, 'fr')]).toEqual(['7 h 30', '2 h', '45 min', '1 h 05', '0 min']);
  expect(lire(450, 'en')).toBe('7 h 30 min');
  expect(Object.keys(en.etudes.absences)).toEqual(Object.keys(fr.etudes.absences));
});
