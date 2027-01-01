/** MOB-02 : les routes de l'appel, et la semaine qui suit le rôle du compte connecté. */
jest.mock('../src/api/client', () => ({ planner: jest.fn() }));

const { planner } = require('../src/api/client');
const { chargerAppel, chargerCodeAppel, chargerSeances, fermerAppel, marquerEtudiant, ouvrirAppel, poserRoleDuCompte, roleDuCompte, versSeance } = require('../src/api/donnees');

beforeEach(() => {
  planner.mockReset();
  planner.mockResolvedValue({ seances: [] });
  poserRoleDuCompte('etudiant');
});

test("l'appel d'une séance : lecture, ouverture, marque d'un étudiant, fermeture", async () => {
  await chargerAppel(12);
  expect(planner).toHaveBeenLastCalledWith('/presences/seances/12');
  await ouvrirAppel(12);
  expect(planner).toHaveBeenLastCalledWith('/presences/seances/12/ouvrir', { method: 'POST' });
  await chargerCodeAppel(12);
  expect(planner).toHaveBeenLastCalledWith('/presences/seances/12/code');
  await marquerEtudiant(12, 48, 'retard');
  expect(planner).toHaveBeenLastCalledWith('/presences/seances/12/etudiants/48', { method: 'PUT', body: { statut: 'retard' } });
  await fermerAppel(12);
  expect(planner).toHaveBeenLastCalledWith('/presences/seances/12/fermer', { method: 'POST' });
});

test("l'identifiant est encodé, jamais collé tel quel dans le chemin", async () => {
  await chargerAppel('12/../admin');
  expect(planner).toHaveBeenLastCalledWith('/presences/seances/12%2F..%2Fadmin');
});

test('la semaine suit le rôle : chaque compte lit sa route', async () => {
  await chargerSeances(new Date(2026, 11, 7), new Date(2026, 11, 13));
  expect(planner.mock.calls[0][0]).toBe('/emplois-du-temps/moi?du=2026-12-07&au=2026-12-13');
  poserRoleDuCompte('enseignant');
  expect(roleDuCompte()).toBe('enseignant');
  await chargerSeances(new Date(2026, 11, 7), new Date(2026, 11, 13));
  expect(planner.mock.calls[1][0]).toBe('/emplois-du-temps/enseignant/moi?du=2026-12-07&au=2026-12-13');
});

test("un rôle inconnu reste étudiant : la route de l'enseignant ne s'ouvre pas par erreur", () => {
  poserRoleDuCompte('administrateur');
  expect(roleDuCompte()).toBe('etudiant');
});

test('le droit d’appel vient du serveur, et de lui seul', () => {
  expect(versSeance({ peut_appeler: true }).peutAppeler).toBe(true);
  expect(versSeance({}).peutAppeler).toBe(false);
  expect(versSeance({ peut_appeler: 'oui' }).peutAppeler).toBe(false);
});