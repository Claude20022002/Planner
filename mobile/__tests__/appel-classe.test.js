// Rôle : ligne « Appel » de la page d'une classe (MOB-30, avenant 1) : toujours là, elle ouvre l'appel du jour ou dit la prochaine séance ; le droit vient du serveur.
import { bouton, doublerEcrans, parEtiquette, parRole } from '../aides-test/ecrans';

const routeur = {};
const parametres = {};
const mockPlanner = jest.fn();
jest.doMock('../src/api/client', () => ({ planner: (...a) => mockPlanner(...a), ErreurApi: class extends Error {}, entetesAuthentifies: () => ({}), renouvelerJetons: jest.fn() }));
const { act, monter } = doublerEcrans(jest, { routeur, parametres });

const UneClasse = require('../src/app/classes/[classe]/index').default;
const { HORIZON_JOURS, etatAppel, seancesDeLaClasse } = require('../src/classes/prochaineSeance');
const { fr, en } = require('../src/classes/textesAppel');
const { jour } = require('../src/quand');
const { aujourdhui, dansJours } = require('../../shared/dates.js');

const seance = (id, date, champs = {}) => ({
  id_affectation: id, date_seance: date, statut: 'planifie', peut_appeler: true,
  cours: { id_cours: 2, nom_cours: 'Algèbre' }, groupe: { id_groupe: 10, nom_groupe: 'G1' }, salle: { nom_salle: 'B12' },
  creneau: { heure_debut: '08:00:00', heure_fin: '10:00:00' }, ...champs,
});
const APRES_MIDI = { creneau: { heure_debut: '14:00:00', heure_fin: '16:00:00' }, salle: { nom_salle: 'C3' } };

let seances;
beforeEach(() => {
  seances = [];
  routeur.push.mockClear();
  Object.assign(parametres, { classe: '2-10' });
  mockPlanner.mockReset().mockImplementation((chemin) => {
    if (chemin.startsWith('/emplois-du-temps/')) return typeof seances === 'function' ? seances() : Promise.resolve({ seances });
    if (chemin.endsWith('/supports')) return Promise.resolve({ classe: { nom_cours: 'Algèbre', nom_groupe: 'G1' }, sections: [] });
    return Promise.resolve([]);
  });
});
const ligne = (rendu) => parEtiquette(rendu, /^Appel/)[0];
const lue = (rendu) => ligne(rendu).props.accessibilityLabel;
const toucher = (rendu, libelle) => act(async () => { await bouton(rendu, libelle).props.onPress(); });

describe('le jour d’une séance', () => {
  test('la ligne dit l’horaire et ouvre l’appel', async () => {
    seances = [seance(5, aujourdhui()), seance(6, dansJours(2))];
    const rendu = await monter(UneClasse);
    expect(lue(rendu)).toMatch(/^Appel, Aujourd’hui de 8\sh à 10\sh$/);
    await toucher(rendu, lue(rendu));
    expect(routeur.push).toHaveBeenCalledWith('/appel/5');
  });

  test('elle vient avant toutes les autres lignes', async () => {
    seances = [seance(5, aujourdhui())];
    const rendu = await monter(UneClasse);
    const libelles = parRole(rendu, 'button').map((n) => n.props.accessibilityLabel).filter((l) => l !== 'Retour');
    expect(libelles[0]).toBe(lue(rendu));
    expect(libelles[1]).toMatch(/^Étudiants/);
  });

  test('un cours commun à deux groupes s’appelle aussi depuis la page du second', async () => {
    Object.assign(parametres, { classe: '2-11' });
    seances = [seance(5, aujourdhui(), { id_groupes: [10, 11] }), seance(6, aujourdhui(), { id_groupes: [10] })];
    const rendu = await monter(UneClasse);
    await toucher(rendu, lue(rendu));
    expect(routeur.push).toHaveBeenCalledWith('/appel/5');
  });

  test('deux séances : le prof choisit laquelle', async () => {
    seances = [seance(8, aujourdhui(), APRES_MIDI), seance(5, aujourdhui())];
    const rendu = await monter(UneClasse);
    expect(lue(rendu)).toBe('Appel, 2 séances aujourd’hui');
    await toucher(rendu, lue(rendu));
    expect(routeur.push).not.toHaveBeenCalled();
    const choix = parRole(rendu, 'radio').map((n) => n.props.accessibilityLabel);
    expect(choix.map((c) => c.replace(/\s/g, ' '))).toEqual(['de 8 h à 10 h, B12', 'de 14 h à 16 h, C3']);
    await toucher(rendu, choix[1]);
    expect(routeur.push).toHaveBeenCalledWith('/appel/8');
  });

  test('sans le droit du serveur, la ligne le dit et n’ouvre rien', async () => {
    seances = [seance(5, aujourdhui(), { peut_appeler: false })];
    const rendu = await monter(UneClasse);
    expect(lue(rendu)).toBe(`Appel, ${fr.sansDroit}`);
    expect(ligne(rendu).props.accessibilityRole).toBeUndefined();
    expect(bouton(rendu, lue(rendu))).toBeUndefined();
  });

  test.each([['annulée', 'annule'], ['reportée sans date', 'a_reprogrammer']])('une séance %s ne s’appelle pas', async (_, statut) => {
    seances = [seance(5, aujourdhui(), { statut }), seance(6, dansJours(3))];
    const rendu = await monter(UneClasse);
    expect(lue(rendu)).toContain(`Appel, Prochaine séance le ${jour(dansJours(3), 'fr')}`);
    expect(bouton(rendu, lue(rendu))).toBeUndefined();
  });
});

describe('les autres jours', () => {
  test('la prochaine séance, et aucune à venir', async () => {
    seances = [seance(6, dansJours(4)), seance(7, dansJours(9))];
    expect(lue(await monter(UneClasse))).toContain(`Prochaine séance le ${jour(dansJours(4), 'fr')}`);
    seances = [];
    expect(lue(await monter(UneClasse))).toBe(`Appel, ${fr.aucune(HORIZON_JOURS)}`);
  });

  test.each([['un autre cours', { cours: { id_cours: 3 } }], ['un autre groupe', { groupe: { id_groupe: 100 } }]])('la séance de %s ne compte pas', async (_, champs) => {
    seances = [seance(5, aujourdhui(), champs)];
    expect(lue(await monter(UneClasse))).toBe(`Appel, ${fr.aucune(HORIZON_JOURS)}`);
  });
});

test('sans réseau : la ligne reste, un appui relit, et rien de faux ne s’affiche', async () => {
  seances = () => Promise.reject(new Error('réseau'));
  const rendu = await monter(UneClasse);
  expect(lue(rendu)).toBe(`Appel, ${fr.illisible}`);
  seances = [seance(5, aujourdhui())];
  await toucher(rendu, lue(rendu));
  expect(lue(rendu)).toContain('Aujourd’hui');
});

test('la lecture part sur la route du prof, pour deux semaines', async () => {
  await monter(UneClasse);
  const chemins = mockPlanner.mock.calls.map(([c]) => c).filter((c) => c.startsWith('/emplois-du-temps/'));
  expect(chemins).toEqual([`/emplois-du-temps/enseignant/moi?du=${aujourdhui()}&au=${dansJours(HORIZON_JOURS)}`]);
});

test('règles : sans séance, sans identifiants, et mêmes clés dans les deux langues', () => {
  expect(seancesDeLaClasse(undefined, 2, 10)).toEqual([]);
  expect(seancesDeLaClasse([{ start: new Date(), status: 'planifie' }], 2, 10)).toEqual([]);
  expect(etatAppel([], new Date())).toEqual({ aAppeler: [], sansDroit: false, prochaine: null });
  expect(Object.keys(en)).toEqual(Object.keys(fr));
});
