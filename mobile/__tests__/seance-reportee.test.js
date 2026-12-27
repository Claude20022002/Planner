// Rôle : régression du 26 déc. (chef, essai sur iPhone) : une séance qui n'a pas lieu à sa date garde sa carte, grisée et dite « Reportée »,
// ni barrée ni rouge, dans la liste, la grille, le mois et la fiche ; le lecteur d'écran le dit ; la carte s'ouvre toujours.
import { contraste } from '../../shared/couleurs.js';

let session = { utilisateur: { id_user: 9 }, role: 'etudiant' };
jest.mock('../src/verre/Feuille', () => require('../aides-test/feuille'));
jest.mock('../src/verre/Verre', () => ({ FondFlou: () => null, Verre: () => null, useMargeOnglets: () => 0 }));
jest.doMock('../src/auth/AuthContext', () => ({ useAuth: () => session }));
jest.doMock('../src/api/client', () => ({ planner: jest.fn(() => Promise.resolve([])), ErreurApi: class extends Error {} }));
const { doublerEcrans, parEtiquette, texteEcrit } = require('../aides-test/ecrans');
const { monter } = doublerEcrans(jest, { routeur: {}, parametres: {} });

const i18n = require('../src/i18n').default;
const { THEMES, fondTeinte, lineColor } = require('../src/theme');
const CarteSeance = require('../src/semaine/CarteSeance').default;
const GrilleSemaine = require('../src/semaine/GrilleSemaine').default;
const VueMois = require('../src/semaine/VueMois').default;
const EnteteSeance = require('../src/seance/EnteteSeance').default;
const InfosSeance = require('../src/seance/InfosSeance').default;
const { estEnCours } = require('../src/semaine/lieu');
const { coursDuJour } = require('../src/semaine/mois');

const SANS_DATE = ['annule', 'a_reprogrammer'];
const MOT = { fr: 'Reportée', en: 'Rescheduled' };
const seance = (extra = {}) => ({
  id: 12, course: 'Cours fictif', courseCode: 'MOD-A', courseType: 'CM', group: 'Groupe TD1', date: '2026-12-09',
  start: new Date(2026, 11, 9, 9, 0), end: new Date(2026, 11, 9, 10, 45), startLabel: '09:00', endLabel: '10:45',
  room: 'B12', teacher: 'M. Essai', teacherId: 7, status: 'planifie', ...extra,
});
const natifs = (rendu) => rendu.root.findAll((n) => typeof n.type === 'string');
/** Tout ce qui se dessine : classes et styles, en un seul texte */
const dessin = (rendu) => natifs(rendu).map((n) => `${n.props.className ?? ''} ${JSON.stringify(n.props.style ?? null)}`).join('\n');
const sansBarreNiRouge = (rendu) => {
  expect(dessin(rendu)).not.toMatch(/line-through|text-annule|bg-annule/);
  for (const { couleurs, statuts } of Object.values(THEMES)) for (const rouge of [couleurs.annule, statuts.annule]) expect(dessin(rendu)).not.toContain(rouge);
};
const semaine = (seances, props = {}) => monter(GrilleSemaine, { lundi: new Date(2026, 11, 7), seances, onSeance: jest.fn(), ...props });

beforeEach(() => {
  session = { utilisateur: { id_user: 9 }, role: 'etudiant' };
  i18n.changeLanguage('fr');
});

describe.each(SANS_DATE)('séance « %s »', (status) => {
  test.each(['fr', 'en'])('carte en %s : une fois le mot, ni barrée ni rouge, dite au lecteur, et elle s’ouvre', async (langue) => {
    i18n.changeLanguage(langue);
    const onPress = jest.fn();
    const rendu = await monter(CarteSeance, { seance: seance({ status }), onPress });
    expect(texteEcrit(rendu).split(MOT[langue])).toHaveLength(2);
    expect(texteEcrit(rendu)).not.toMatch(/Annul|Cancel|Postponed|date à venir/);
    sansBarreNiRouge(rendu);
    const carte = rendu.root.findAll((n) => typeof n.props.onPress === 'function' && new RegExp(`, ${MOT[langue]}$`).test(n.props.accessibilityLabel ?? ''))[0];
    carte.props.onPress();
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  test('grille : le bloc est gris, porte la mention à la place de la salle, et l’étiquette dit l’état', async () => {
    const onSeance = jest.fn();
    const s = seance({ status });
    const rendu = await semaine([s], { onSeance });
    expect(texteEcrit(rendu)).toContain('Reportée');
    expect(texteEcrit(rendu)).not.toContain('B12');
    sansBarreNiRouge(rendu);
    expect(dessin(rendu)).not.toContain('"opacity":0.55');
    const [bloc] = rendu.root.findAll((n) => typeof n.props.onPress === 'function' && /Cours fictif, B12, Reportée$/.test(n.props.accessibilityLabel ?? ''));
    bloc.props.onPress();
    expect(onSeance).toHaveBeenCalledWith(s);
  });

  test('fiche : bandeau « Reportée », nouvelle date à venir, rien de barré, pas de visio', async () => {
    const s = seance({ status, distanciel: true, aDistance: true, lienVisio: 'https://meet.google.com/abc-defg-hij' });
    const entete = await monter(EnteteSeance, { seance: s });
    expect(texteEcrit(entete)).toContain('Reportée');
    expect(texteEcrit(entete)).toContain('Cette séance est reportée. Sa nouvelle date vous sera communiquée.');
    sansBarreNiRouge(entete);
    const infos = await monter(InfosSeance, { seance: s });
    sansBarreNiRouge(infos);
    expect(texteEcrit(infos)).not.toMatch(/Rejoindre|lien de visio/);
  });

  test('jamais « en cours » ; dans le mois, le même cours qui a lieu l’emporte', () => {
    const s = seance({ status });
    expect(estEnCours(s, new Date(2026, 11, 9, 9, 30))).toBe(false);
    const tenue = seance({ id: 13 });
    expect(coursDuJour([s, tenue]).map((x) => x.id)).toEqual([13]);
    expect(coursDuJour([tenue, s]).map((x) => x.id)).toEqual([13]);
    // Un report à une date connue l'emporte toujours
    expect(coursDuJour([s, tenue, seance({ id: 14, status: 'reporte' })]).map((x) => x.id)).toEqual([14]);
  });

  test('mois : le point est gris, et le bilan ne compte pas la séance', async () => {
    const rendu = await monter(VueMois, { mois: new Date(2026, 11, 1), seances: [seance({ status })], jourChoisi: '2026-12-01', choisir: jest.fn(), onSeance: jest.fn() });
    const [point] = natifs(rendu).filter((n) => n.props.testID === 'point-cours');
    const attenuees = Object.values(THEMES).map((theme) => theme.couleurs.lettreAttenuee);
    expect(attenuees).toContain([point.props.style].flat().at(-1).backgroundColor);
    expect(parEtiquette(rendu, /^0 séance/)).toHaveLength(1);
  });

  test('enseignant : aucune action nouvelle, la carte et le bouton restent deux zones', async () => {
    session = { utilisateur: { id_user: 7 }, role: 'enseignant' };
    const rendu = await monter(CarteSeance, { seance: seance({ status }), onPress: jest.fn() });
    expect(natifs(rendu).filter((n) => n.props.accessibilityRole === 'button')).toHaveLength(2);
  });
});

test('une séance ordinaire et un report à une date connue gardent leur aspect dans la grille', async () => {
  const ordinaire = await semaine([seance()]);
  expect(texteEcrit(ordinaire)).toContain('B12');
  expect(parEtiquette(ordinaire, /Cours fictif, B12$/)).toHaveLength(1);
  expect(dessin(ordinaire)).toContain(lineColor('MOD-A'));
  const reportee = await semaine([seance({ status: 'reporte' })]);
  expect(texteEcrit(reportee)).toContain('B12');
  expect(parEtiquette(reportee, /Cours fictif, B12, Reportée$/)).toHaveLength(1);
});

test.each(Object.keys(THEMES))('%s : le texte atténué tient 4,5:1 sur le gris de la carte et sur sa pastille (WCAG AA)', (id) => {
  const theme = THEMES[id];
  const { lettreAttenuee, cellule } = theme.couleurs;
  const gris = fondTeinte(theme, lettreAttenuee);
  expect(gris).not.toBe(cellule);
  expect(contraste(lettreAttenuee, gris)).toBeGreaterThanOrEqual(4.5);
  expect(contraste(lettreAttenuee, cellule)).toBeGreaterThanOrEqual(4.5);
});
