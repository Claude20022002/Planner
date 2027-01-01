// Rôle : logique des outils du prof (MOB-30) : tirage sans répétition, groupes équilibrés, minuteur juste après une veille, mémoire vidée à la déconnexion.
import { bornerDuree, ecrireReste, etatDe, lancer, pret, resteA, suspendre } from '../src/enseignant/outils/minuteur';
import { deplacer, nombreDeGroupes, repartir, texteGroupes } from '../src/enseignant/outils/groupes';
import { BANDE_MAX, TOUR_VIDE, bandeDesNoms, basculerAbsent, doitDefiler, restants, tirer } from '../src/enseignant/outils/tirage';
import { CORPS_MAX, dejaEnvoyee, empreinteGroupes, tropLong } from '../src/enseignant/outils/envoiGroupes';
import { classesDesOutils } from '../src/enseignant/outils/classes';
import { garder, garderListe, lancerMinuteur, lireOutils, reglerMinuteur, viderOutils } from '../src/enseignant/outils/memoire';

jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
jest.mock('../src/api/client', () => ({ planner: jest.fn() }));
jest.mock('../src/notifications', () => ({ Notifications: null }));
const { Vibration } = require('react-native');

const classe = (n) => Array.from({ length: n }, (_, i) => ({ id_user: i + 1, nom: `Nom${i + 1}`, prenom: `P${i + 1}` }));

describe('tirage au sort', () => {
  test('chacun passe une fois avant qu’un nom revienne', () => {
    const eleves = classe(12);
    let tour = TOUR_VIDE;
    for (let i = 0; i < 12; i += 1) tour = tirer(eleves, tour);
    expect(new Set(tour.passes).size).toBe(12);
    expect(restants(eleves, tour)).toHaveLength(0);
    const suite = tirer(eleves, tour);
    expect(suite.passes).toHaveLength(1);
    expect(suite.courant).not.toBe(tour.courant);
  });
  test('un absent n’est jamais tiré, puis revient quand on le remet', () => {
    const eleves = classe(3);
    let tour = basculerAbsent(TOUR_VIDE, 2);
    for (let i = 0; i < 20; i += 1) {
      tour = tirer(eleves, tour);
      expect(tour.courant).not.toBe(2);
    }
    expect(restants(eleves, basculerAbsent({ ...tour, passes: [1, 3] }, 2)).map((e) => e.id_user)).toEqual([2]);
  });
  test('la personne tirée puis marquée absente quitte l’écran', () => {
    const tour = tirer(classe(2), TOUR_VIDE, () => 0);
    expect(basculerAbsent(tour, tour.courant)).toEqual({ passes: [], absents: [1], courant: null });
  });
  test('un seul étudiant se retire ; aucun présent ne donne personne', () => {
    const seul = tirer(classe(1), tirer(classe(1), TOUR_VIDE));
    expect(seul.courant).toBe(1);
    expect(tirer([], TOUR_VIDE).courant).toBeNull();
    expect(tirer(classe(1), basculerAbsent(TOUR_VIDE, 1)).courant).toBeNull();
  });
  test('le nom montré en dernier est celui qui a été tiré ; un seul présent ne défile pas', () => {
    expect(doitDefiler(['A'])).toBe(false);
    expect(doitDefiler(['A', 'B'])).toBe(true);
    const bande = bandeDesNoms(['A', 'B', 'C'], 'B');
    expect(bande[bande.length - 1]).toBe('B');
    expect(bande.length).toBeGreaterThan(3);
  });
  test.each([2, 40, 200])('bande de %i étudiants : 30 noms au plus, tiré en dernier, jamais deux fois de suite à la fin', (n) => {
    const noms = Array.from({ length: n }, (_, i) => `N${i + 1}`);
    const tire = noms[0];
    const bande = bandeDesNoms(noms, tire);
    expect(bande.length).toBeLessThanOrEqual(BANDE_MAX);
    expect(bande.length).toBe(BANDE_MAX);
    expect(bande[bande.length - 1]).toBe(tire);
    expect(bande[bande.length - 2]).not.toBe(tire);
  });
});

describe('groupes', () => {
  test.each([[10, 'nombre', 4, 4], [10, 'taille', 4, 3], [3, 'nombre', 9, 3], [0, 'nombre', 4, 0], [5, 'nombre', 0, 0], [5, 'taille', 2.5, 0]])('%i étudiants, %s %d : %i groupes', (total, mode, valeur, attendu) => {
    expect(nombreDeGroupes(total, mode, valeur)).toBe(attendu);
  });
  test('tous placés une fois, une personne d’écart au plus', () => {
    const groupes = repartir(classe(23), 5);
    const tailles = groupes.map((g) => g.length);
    expect(new Set(groupes.flat().map((e) => e.id_user)).size).toBe(23);
    expect(Math.max(...tailles) - Math.min(...tailles)).toBeLessThanOrEqual(1);
  });
  test('déplacer ne perd ni ne double personne', () => {
    const groupes = repartir(classe(4), 2, () => 0);
    const id = groupes[0][0].id_user;
    const apres = deplacer(groupes, id, 1);
    expect(apres[1].map((e) => e.id_user)).toContain(id);
    expect(apres.flat()).toHaveLength(4);
    expect(deplacer(groupes, id, 0)[0]).toHaveLength(2);
    expect(deplacer(groupes, 99, 1)).toBe(groupes);
    expect(deplacer(groupes, id, 7)).toBe(groupes);
  });
  test('la liste partagée porte les noms, sans identifiant', () => {
    expect(texteGroupes([classe(1), []], (n) => `Groupe ${n}`)).toBe('Groupe 1\n- P1 Nom1\n\nGroupe 2');
  });
  test('une liste trop longue pour une annonce est refusée avant l’envoi', () => {
    expect(tropLong('ok')).toBe(false);
    expect(tropLong('x'.repeat(CORPS_MAX + 1))).toBe(true);
  });
  test('une liste envoyée ne repart pas ; une retouche change l’empreinte', () => {
    const liste = [classe(1), classe(1)];
    const groupes = { liste, envoi: { etat: 'ok', empreinte: empreinteGroupes(liste) } };
    expect(dejaEnvoyee(groupes)).toBe(true);
    expect(dejaEnvoyee({ liste: [classe(2)], envoi: groupes.envoi })).toBe(false);
  });
});

describe('minuteur', () => {
  test('juste après une mise en veille : le reste vient de l’heure de fin', () => {
    const m = lancer(pret(300), 1000);
    expect(resteA(m, 1000 + 120_000)).toBe(180_000);
    expect(etatDe(m, 1000 + 999_000)).toBe('fini');
  });
  test('pause et reprise gardent le temps restant', () => {
    const pause = suspendre(lancer(pret(60), 0), 20_000);
    expect(etatDe(pause, 500_000)).toBe('pause');
    expect(resteA(lancer(pause, 500_000), 510_000)).toBe(30_000);
  });
  test.each([[0, 0], [-5, 0], ['x', 0], [9, 9], [999_999, 10_800], [90, 90]])('durée %p ramenée à %i s', (demande, attendu) => {
    expect(bornerDuree(demande)).toBe(attendu);
    expect(lancer(pret(demande), 1000).fin).toBe(attendu < 10 ? null : 1000 + attendu * 1000);
  });
  test('une pause immédiate reste une pause et les dernières secondes reprennent', () => {
    const marche = lancer(pret(10), 1000);
    expect(etatDe(suspendre(marche, 1000), 1000)).toBe('pause');
    const pause = suspendre(marche, 9000);
    expect(lancer(pause, 20_000).fin).toBe(22_000);
  });
  test.each([[300_000, '05:00'], [59_001, '01:00'], [3_900_000, '1:05:00'], [0, '00:00']])('%i ms s’écrit %s', (ms, attendu) => expect(ecrireReste(ms)).toBe(attendu));
});

describe('mémoire', () => {
  beforeEach(() => { jest.useFakeTimers(); jest.spyOn(Vibration, 'vibrate').mockClear(); viderOutils(); });
  afterEach(() => { viderOutils(); jest.useRealTimers(); jest.restoreAllMocks(); });
  test('il vibre une fois à la fin, même hors de son écran', () => {
    reglerMinuteur(10);
    lancerMinuteur();
    jest.advanceTimersByTime(9_900);
    expect(Vibration.vibrate).not.toHaveBeenCalled();
    jest.advanceTimersByTime(60_000);
    expect(Vibration.vibrate).toHaveBeenCalledTimes(1);
  });
  test('la déconnexion efface les noms et arrête le minuteur', () => {
    garder({ classes: [{ id: '1-2' }], derniere: '1-2' });
    garderListe('1-2', { eleves: classe(3) });
    lancerMinuteur();
    const { session } = lireOutils();
    viderOutils();
    expect(lireOutils()).toMatchObject({ classes: null, derniere: null, listes: {} });
    expect(lireOutils().session).not.toBe(session);
    jest.advanceTimersByTime(600_000);
    expect(Vibration.vibrate).not.toHaveBeenCalled();
  });
});

test('deux cours du même groupe font une seule classe', () => {
  expect(classesDesOutils([{ id_cours: 1, id_groupe: 9, nom_cours: 'Algèbre', nom_groupe: 'G1' }, { id_cours: 2, id_groupe: 9, nom_cours: 'Analyse', nom_groupe: 'G1' }]))
    .toEqual([{ id: '1-9', id_cours: 1, id_groupe: 9, nom: 'G1 · Algèbre, Analyse' }]);
  expect(classesDesOutils(null)).toEqual([]);
});
