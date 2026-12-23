// Rôle : pastilles de notifications non lues : groupement, « 9+ », libellé entier, identifiants du seul module, échec et hors réseau.
import { identifiantsDuModule, libelleAvecNonLues, moduleDeTuile, moduleDOnglet, moduleDuChemin, nombresParModule, textePastille, totalNonLues } from '../src/alertes/pastilles';

jest.mock('../src/api/donnees', () => ({
  chargerAlertes: jest.fn(),
  marquerNotificationsLues: jest.fn(),
}));
jest.mock('../src/push', () => ({ poserNombreIcone: jest.fn(async () => {}) }));
jest.mock('../src/cache', () => ({ lireCache: jest.fn(async () => null) }));

const { marquerModule, nonLuesCourantes, poserChemin, relireNonLues, viderNonLues } = require('../src/alertes/compteNonLues');
const { chargerAlertes } = require('../src/api/donnees');

const alerte = (id, lien, titre = 'Note') => ({ id_notification: id, lue: false, lien, titre });

beforeEach(() => {
  viderNonLues();
  chargerAlertes.mockReset();
});

test('quatre alertes de trois modules donnent trois nombres, et la cloche en donne la somme', () => {
  const alertes = [
    alerte(1, '/mes-cours/1/2', 'Cours'),
    alerte(2, '/mes-examens', 'Examen'),
    alerte(3, '/absences', 'Absence'),
    alerte(4, '/autre', 'Sans module'),
  ];
  expect(nombresParModule(alertes)).toEqual({ cours: 1, evaluations: 1, presences: 1 });
  expect(totalNonLues(alertes)).toBe(4);
});

test('10 s’écrit « 9+ », et le libellé lu dit le nombre entier ; 0 n’ajoute rien', () => {
  expect(textePastille(10)).toBe('9+');
  expect(textePastille(9)).toBe('9');
  expect(textePastille(0)).toBe('');
  expect(libelleAvecNonLues('fr', 'Mes cours. Vos cours', 10)).toBe('Mes cours. Vos cours, 10 non lues');
  expect(libelleAvecNonLues('fr', 'Mes cours. Vos cours', 1)).toBe('Mes cours. Vos cours, 1 non lue');
  expect(libelleAvecNonLues('fr', 'Mes cours. Vos cours', 0)).toBe('Mes cours. Vos cours');
  expect(libelleAvecNonLues('en', 'Planning', 10)).toBe('Planning, 10 unread');
});

test('Planning est sur l’onglet, pas Annonces ni Activités ; quatre tuiles portent leur module', () => {
  expect(moduleDeTuile('cours')).toBe('cours');
  expect(moduleDeTuile('examens')).toBe('evaluations');
  expect(moduleDeTuile('absences')).toBe('presences');
  expect(moduleDeTuile('documents')).toBe('documents');
  expect(moduleDeTuile('stage')).toBeNull();
  expect(moduleDOnglet('semaine')).toBe('planning');
  expect(moduleDOnglet('index')).toBeNull();
});

test('le chemin /etudes/absences retient les identifiants presences, pas ceux de cours', () => {
  const alertes = [alerte(10, '/absences', 'Absence'), alerte(11, '/mes-cours/3/4', 'Cours')];
  expect(moduleDuChemin('/etudes/absences')).toBe('presences');
  expect(identifiantsDuModule(alertes, moduleDuChemin('/etudes/absences'))).toEqual([10]);
  expect(identifiantsDuModule(alertes, moduleDuChemin('/cours/3-4'))).toEqual([11]);
  expect(moduleDuChemin('/etudes/resultats')).toBeNull();
  expect(moduleDuChemin('/resultats/8')).toBe('activites');
  expect(moduleDuChemin('/annonces')).toBeNull();
  expect(moduleDuChemin('/annonce/4')).toBe('annonces');
  expect(moduleDuChemin('/semaine?date=2026-12-16')).toBe('planning');
});

const remplir = async (alertes) => {
  chargerAlertes.mockResolvedValue(alertes);
  await relireNonLues(4);
};

test('un échec d’envoi, 404 compris, remet les alertes et ne sort pas', async () => {
  await remplir([alerte(10, '/absences', 'Absence'), alerte(11, '/mes-cours/3/4', 'Cours')]);
  const envoyer = jest.fn().mockRejectedValue(Object.assign(new Error('introuvable'), { statut: 404 }));
  await expect(marquerModule('presences', { enLigne: true, envoyer })).resolves.toBe(false);
  expect(envoyer).toHaveBeenCalledWith([10]);
  expect(nonLuesCourantes().map((a) => a.id_notification).sort()).toEqual([10, 11]);
});

test('hors réseau, la liste d’identifiants n’est pas envoyée', async () => {
  await remplir([alerte(10, '/absences', 'Absence')]);
  const envoyer = jest.fn();
  await marquerModule('presences', { enLigne: false, envoyer });
  expect(envoyer).not.toHaveBeenCalled();
  expect(nonLuesCourantes().map((a) => a.id_notification)).toEqual([10]);
});

test('au-delà de 100, le reste part dans un second envoi ; un échec du second garde le premier lot lu', async () => {
  const alertes = Array.from({ length: 101 }, (_, i) => alerte(i + 1, '/mes-cours/1/2', 'Cours'));
  await remplir(alertes);
  const envoyer = jest.fn(async (lot) => {
    if (lot.length === 1) throw Object.assign(new Error('coupure'), { statut: 0, code: 'RESEAU' });
  });
  await marquerModule('cours', { enLigne: true, envoyer });
  expect(envoyer).toHaveBeenCalledTimes(2);
  expect(envoyer.mock.calls[0][0]).toHaveLength(100);
  expect(envoyer.mock.calls[1][0]).toEqual([101]);
  expect(nonLuesCourantes().map((a) => a.id_notification)).toEqual([101]);
});

const planning = [
  alerte(1, '/emploi-du-temps/etudiant', 'Séance reportée'),
  alerte(2, '/emploi-du-temps/etudiant', 'Changement de salle'),
];

/** Attend que la lecture en vol ait bien appelé le serveur. */
const attendreAppel = async (nombre) => {
  for (let i = 0; i < 20 && chargerAlertes.mock.calls.length < nombre; i += 1) {
    await new Promise((r) => setImmediate(r));
  }
};

test('une lecture des non lues partie avant le marquage du Planning ne ramène pas la pastille', async () => {
  await remplir(planning);
  let relacher;
  chargerAlertes.mockReturnValue(new Promise((resolve) => { relacher = resolve; }));
  const enVol = relireNonLues(4);
  await attendreAppel(2);
  await poserChemin('/semaine', { enLigne: true, envoyer: async () => {} });
  expect(nonLuesCourantes()).toHaveLength(0);
  relacher(planning);
  await enVol;
  expect(nombresParModule(nonLuesCourantes()).planning ?? 0).toBe(0);
});
