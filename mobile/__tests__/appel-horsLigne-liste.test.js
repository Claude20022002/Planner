// Rôle : écran des appels hors ligne (MOB-08) : la liste lue dans le coffre, l'envoi au retour du réseau, les séances à préparer et les entrées de la fiche de séance.
import { bouton, doublerEcrans, parEtiquette, parRole, texteEcrit } from '../aides-test/ecrans';

const routeur = {};
const parametres = {};
const mockDonnees = { chargerTableau: jest.fn() };
const mockFile = { preparations: jest.fn(), synchroniser: jest.fn(), envoyer: jest.fn() };
const mockSeance = { seance: null };
let auth = { utilisateur: { id_user: 7 }, etat: 'connecte' };
jest.doMock('../src/api/donnees', () => mockDonnees);
jest.doMock('../src/appel/horsLigne/file', () => mockFile);
jest.doMock('../src/auth/AuthContext', () => ({ useAuth: () => auth }));
jest.doMock('../src/seance/donnees', () => ({
  retrouverSeance: jest.fn(async () => mockSeance.seance),
  classeDeLaSeance: jest.fn(() => null),
}));
jest.doMock('../src/seance/EnteteSeance', () => () => null);
jest.doMock('../src/seance/InfosSeance', () => () => null);
jest.doMock('../src/seance/BlocAFaire', () => () => null);
jest.doMock('../src/seance/BlocQuestions', () => () => null);
jest.doMock('../src/seance/BlocSupports', () => () => null);
const { act, monter } = doublerEcrans(jest, { routeur, parametres });

const ecran = () => require('../src/app/appel/horsLigne/index').default;
const simple = (rendu) => texteEcrit(rendu).replace(/\u00a0/g, ' ');
const toucher = async (rendu, libelle) => {
  const cible = bouton(rendu, libelle);
  expect(cible).toBeDefined();
  await act(async () => {
    await cible.props.onPress();
  });
};
const dansJours = (n) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const seance = (extra = {}) => ({
  id: 12,
  cours: 'Analyse fictive',
  date: dansJours(2),
  heure_debut: '09:00',
  heure_fin: '10:30',
  salle: 'B12',
  groupe: 'Groupe A',
  peutAppeler: true,
  status: 'planifie',
  ...extra,
});
const prep = (extra = {}) => ({
  id: '12',
  etat: 'brouillon',
  expire_le: Date.now() + 5 * 86_400_000,
  modifie_le: new Date(2026, 11, 20, 8, 30).getTime(),
  recu_le: null,
  code: null,
  seance: seance(),
  choisis: { 1: { statut: 'present' } },
  ...extra,
});

beforeEach(() => {
  jest.clearAllMocks();
  auth = { utilisateur: { id_user: 7 }, etat: 'connecte' };
  mockFile.synchroniser.mockResolvedValue([]);
  mockFile.preparations.mockResolvedValue([prep()]);
  mockFile.envoyer.mockResolvedValue({ etat: 'envoye' });
  mockDonnees.chargerTableau.mockResolvedValue({ seances: [] });
});

test('la liste lue dans le coffre : le cours, son détail, l’état et le dernier choix', async () => {
  const rendu = await monter(ecran());
  expect(mockFile.synchroniser).toHaveBeenCalledWith(7);
  expect(mockFile.preparations).toHaveBeenCalledWith(7);
  const texte = simple(rendu);
  expect(texte).toContain('Analyse fictive');
  expect(texte).toContain('B12');
  expect(texte).toContain('Groupe A');
  expect(texte).toContain('Brouillon');
  expect(texte).toContain('Dernier choix à');
  expect(parEtiquette(rendu, 'Analyse fictive, Brouillon')).toHaveLength(1);
});

test('les coches provisoires après redémarrage sont signalées dans la liste', async () => {
  mockFile.preparations.mockResolvedValue([
    prep({ repere_rompu: true, choisis: { 1: { statut: 'present', provisoire: true } } }),
  ]);
  const rendu = await monter(ecran());
  expect(simple(rendu)).toContain('Coches provisoires');
  expect(parEtiquette(rendu, 'Analyse fictive, Brouillon, Coches provisoires')).toHaveLength(1);
});

test('une préparation partie au retour du réseau s’annonce et montre son état', async () => {
  mockFile.synchroniser.mockResolvedValue([{ id: '12', etat: 'envoye', recu_le: '2026-12-20T09:10:00.000Z' }]);
  mockFile.preparations.mockResolvedValue([prep({ etat: 'envoye', recu_le: '2026-12-20T09:10:00.000Z' })]);
  const rendu = await monter(ecran());
  expect(parRole(rendu, 'alert')).toHaveLength(1);
  const texte = simple(rendu);
  expect(texte).toContain('L’appel est enregistré. Les noms ont été effacés de ce téléphone.');
  expect(texte).toContain('Envoyé');
  expect(texte).toContain('Enregistré à');
});

test('un appel en attente s’envoie d’un toucher, puis la liste est relue', async () => {
  const enAttente = prep({ etat: 'attente', code: 'RESEAU', expire_le: Date.now() + 3 * 86_400_000 });
  mockFile.preparations.mockResolvedValueOnce([enAttente]).mockResolvedValue([prep({ etat: 'envoye', recu_le: '2026-12-20T09:10:00.000Z' })]);
  const rendu = await monter(ecran());
  expect(simple(rendu)).toContain('En attente d’envoi');
  expect(simple(rendu)).toContain('À envoyer avant');
  await toucher(rendu, 'Envoyer maintenant');
  expect(mockFile.envoyer).toHaveBeenCalledWith(enAttente);
  expect(mockFile.preparations).toHaveBeenCalledTimes(2);
  expect(simple(rendu)).toContain('Envoyé');
});

test('les séances des sept prochains jours non préparées sont proposées, les autres non', async () => {
  mockDonnees.chargerTableau.mockResolvedValue({
    seances: [
      seance({ id: 12, cours: 'Déjà prête' }),
      seance({ id: 13, cours: 'Cours futur' }),
      seance({ id: 14, cours: 'Trop loin', date: dansJours(9) }),
      seance({ id: 15, cours: 'Pas à moi', peutAppeler: false }),
      seance({ id: 16, cours: 'Annulée', status: 'annule' }),
    ],
  });
  mockFile.preparations.mockResolvedValue([prep()]);
  const rendu = await monter(ecran());
  expect(mockDonnees.chargerTableau).toHaveBeenCalledWith(7, expect.any(Date), 'enseignant');
  const texte = simple(rendu);
  expect(texte).toContain('À préparer');
  expect(texte).toContain('Cours futur');
  expect(texte).not.toContain('Déjà prête');
  expect(texte).not.toContain('Trop loin');
  expect(texte).not.toContain('Pas à moi');
  expect(texte).not.toContain('Annulée');
  const cible = bouton(rendu, 'Cours futur, Préparer hors ligne');
  expect(cible).toBeDefined();
  await act(async () => {
    cible.props.onPress();
  });
  expect(routeur.push).toHaveBeenLastCalledWith('/appel/horsLigne/13');
});

test('sans coffre chiffré, l’écran le dit et ne propose rien à préparer', async () => {
  mockFile.preparations.mockRejectedValue(new Error('COFFRE_NON_CHIFFRE'));
  mockDonnees.chargerTableau.mockResolvedValue({ seances: [seance({ id: 13 })] });
  const rendu = await monter(ecran());
  expect(simple(rendu)).toContain('L’appel hors ligne n’est pas disponible sur cette version de l’application.');
  expect(simple(rendu)).toContain('Faites l’appel en ligne.');
  expect(simple(rendu)).not.toContain('À préparer');
});

test('une lecture en échec dit pourquoi, propose de réessayer et relit le coffre', async () => {
  mockFile.preparations.mockRejectedValueOnce(new Error('LECTURE')).mockResolvedValue([prep()]);
  const rendu = await monter(ecran());
  expect(simple(rendu)).toContain('La liste des préparations n’a pas pu être lue sur ce téléphone. Réessayez.');
  const cible = bouton(rendu, 'Réessayer');
  expect(cible).toBeDefined();
  await act(async () => {
    await cible.props.onPress();
  });
  expect(mockFile.preparations).toHaveBeenCalledTimes(2);
  expect(simple(rendu)).toContain('Analyse fictive');
});

test('sans compte retrouvé, l’écran invite à se reconnecter et ne lit pas le coffre', async () => {
  auth = { utilisateur: null, etat: 'connecte' };
  const rendu = await monter(ecran());
  expect(mockFile.preparations).not.toHaveBeenCalled();
  expect(simple(rendu)).toContain('Reconnectez-vous en ligne une fois pour retrouver vos appels préparés sur ce téléphone.');
});

test('aucune préparation et rien à préparer : la phrase de la liste vide', async () => {
  mockFile.preparations.mockResolvedValue([]);
  const rendu = await monter(ecran());
  expect(simple(rendu)).toContain('Aucune séance préparée. Préparez une séance de la semaine quand vous avez du réseau.');
});

test('la fiche de séance propose de préparer hors ligne une séance de la semaine, et la liste', async () => {
  const AccesAppel = require('../src/appel/AccesAppel').default;
  const rendu = await monter(AccesAppel, { seance: seance({ id: 12 }) });
  await toucher(rendu, 'Préparer hors ligne');
  expect(routeur.push).toHaveBeenLastCalledWith('/appel/horsLigne/12');
  await toucher(rendu, 'Appels hors ligne');
  expect(routeur.push).toHaveBeenLastCalledWith('/appel/horsLigne');
});

test('une séance sans droit ou hors fenêtre ne propose pas de préparation, mais garde la liste', async () => {
  const AccesAppel = require('../src/appel/AccesAppel').default;
  const rendu = await monter(AccesAppel, { seance: { id: 12, peutAppeler: false } });
  expect(bouton(rendu, 'Préparer hors ligne')).toBeUndefined();
  await toucher(rendu, 'Appels hors ligne');
  expect(routeur.push).toHaveBeenLastCalledWith('/appel/horsLigne');
});

test('compte gardé hors réseau : la liste lit le coffre avec cet identifiant sans inviter à se reconnecter', async () => {
  auth = { utilisateur: null, compte: 7, etat: 'connecte' };
  mockFile.preparations.mockResolvedValue([]);
  const rendu = await monter(ecran());
  expect(mockFile.preparations).toHaveBeenCalledWith(7);
  expect(simple(rendu)).not.toContain('Reconnectez-vous en ligne une fois');
});

test('AccesAppel sans appel possible le jour même ne montre que la préparation et la liste', async () => {
  const AccesAppel = require('../src/appel/AccesAppel').default;
  const rendu = await monter(AccesAppel, { seance: seance({ id: 12 }), appelPossible: false });
  expect(bouton(rendu, 'Faire l’appel')).toBeUndefined();
  await toucher(rendu, 'Préparer hors ligne');
  expect(routeur.push).toHaveBeenLastCalledWith('/appel/horsLigne/12');
  await toucher(rendu, 'Appels hors ligne');
  expect(routeur.push).toHaveBeenLastCalledWith('/appel/horsLigne');
});

test('la fiche d’une séance future propose « Préparer hors ligne » sans « Faire l’appel »', async () => {
  auth = { utilisateur: { id_user: 7 }, role: 'enseignant', etat: 'connecte' };
  Object.assign(parametres, { id: '12' });
  mockSeance.seance = seance({ id: 12, date: dansJours(2) });
  const DetailSeance = require('../src/app/seance/[id]').default;
  const rendu = await monter(DetailSeance);
  expect(bouton(rendu, 'Préparer hors ligne')).toBeDefined();
  expect(bouton(rendu, 'Faire l’appel')).toBeUndefined();
  await toucher(rendu, 'Préparer hors ligne');
  expect(routeur.push).toHaveBeenLastCalledWith('/appel/horsLigne/12');
});

test('la fiche d’une séance du jour garde « Faire l’appel » et propose la préparation', async () => {
  auth = { utilisateur: { id_user: 7 }, role: 'enseignant', etat: 'connecte' };
  Object.assign(parametres, { id: '12' });
  mockSeance.seance = { ...seance({ id: 12, date: dansJours(0) }), start: new Date() };
  const DetailSeance = require('../src/app/seance/[id]').default;
  const rendu = await monter(DetailSeance);
  expect(bouton(rendu, 'Faire l’appel')).toBeDefined();
  expect(bouton(rendu, 'Préparer hors ligne')).toBeDefined();
  await toucher(rendu, 'Faire l’appel');
  expect(routeur.push).toHaveBeenLastCalledWith('/appel/12');
});
