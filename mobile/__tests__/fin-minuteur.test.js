// Rôle : vérifier le cycle de vie de la notification locale et le repli du minuteur.
import { Platform, Vibration } from 'react-native';
import { annulerMinuteur, lancerMinuteur, lireOutils, nommerMinuteur, reglerMinuteur, suspendreMinuteur, viderOutils } from '../src/enseignant/outils/memoire';
import { resteA } from '../src/enseignant/outils/minuteur';
import { annoncer } from '../src/ui/annoncer';

const mockNotifications = {
  getPermissionsAsync: jest.fn(),
  requestPermissionsAsync: jest.fn(),
  setNotificationChannelAsync: jest.fn(),
  scheduleNotificationAsync: jest.fn(),
  cancelScheduledNotificationAsync: jest.fn(),
  dismissNotificationAsync: jest.fn(),
  SchedulableTriggerInputTypes: { DATE: 'date' },
  AndroidImportance: { HIGH: 4 },
};
let mockDisponible;
jest.mock('../src/notifications', () => ({ get Notifications() { return mockDisponible ? mockNotifications : null; } }));
jest.mock('../src/ui/haptique', () => ({ haptiqueActif: () => true }));
jest.mock('../src/ui/annoncer', () => ({ annoncer: jest.fn() }));

const ID = 'minuteur-fin';
const DEPART = new Date('2027-01-01T12:00:00Z').getTime();
const EN_ATTENTE = { status: 'undetermined', canAskAgain: true };
const ACCORDEE = { status: 'granted' };
let programmees;

beforeEach(async () => {
  jest.useFakeTimers({ now: DEPART });
  mockDisponible = true;
  await viderOutils();
  jest.clearAllMocks();
  jest.replaceProperty(Platform, 'OS', 'ios');
  jest.spyOn(Vibration, 'vibrate').mockImplementation(() => {});
  programmees = new Map();
  mockNotifications.getPermissionsAsync.mockResolvedValue(ACCORDEE);
  mockNotifications.requestPermissionsAsync.mockResolvedValue(ACCORDEE);
  mockNotifications.scheduleNotificationAsync.mockImplementation(async (notice) => { programmees.set(notice.identifier, notice); return notice.identifier; });
  mockNotifications.cancelScheduledNotificationAsync.mockImplementation(async (id) => { programmees.delete(id); });
  reglerMinuteur(60);
});

afterEach(async () => {
  delete process.env.EXPO_PUBLIC_NOTIFICATIONS_PUSH;
  await viderOutils();
  jest.restoreAllMocks();
  jest.useRealTimers();
});

test('une notification avec le son du téléphone est prévue à l’heure de fin, même hors de l’écran', async () => {
  expect(mockNotifications.getPermissionsAsync).not.toHaveBeenCalled();
  await lancerMinuteur('fr');
  expect(programmees.get(ID)).toEqual({
    identifier: ID, content: { title: 'Minuteur terminé', sound: 'default', data: { lien: '/outils/minuteur' } }, trigger: { date: DEPART + 60_000, type: 'date' },
  });
  jest.setSystemTime(DEPART + 63_000);
  expect(resteA(lireOutils().minuteur, Date.now())).toBe(0);
  jest.runOnlyPendingTimers();
  expect(Vibration.vibrate).not.toHaveBeenCalled();
  expect(annoncer).not.toHaveBeenCalled();
});

test('la notification dit le nom du minuteur, 40 caractères au plus ; la déconnexion l’oublie', async () => {
  nommerMinuteur(`  Exercice 3${'x'.repeat(60)}`);
  await lancerMinuteur('fr');
  expect(programmees.get(ID).content).toMatchObject({ title: 'Minuteur terminé', body: `Exercice 3${'x'.repeat(28)}` });
  await annulerMinuteur();
  nommerMinuteur('   ');
  await lancerMinuteur('fr');
  expect(programmees.get(ID).content).not.toHaveProperty('body');
  nommerMinuteur('Exposé');
  await viderOutils();
  expect(lireOutils().nomMinuteur).toBe('');
});

test('Android sans autorisation d’alerter dans l’application : rien n’est demandé, et la fin vibre', async () => {
  jest.replaceProperty(Platform, 'OS', 'android');
  process.env.EXPO_PUBLIC_NOTIFICATIONS_PUSH = '0';
  await lancerMinuteur('fr');
  expect(lireOutils().notificationMinuteur).toBe('indisponible');
  expect(mockNotifications.requestPermissionsAsync).not.toHaveBeenCalled();
  expect(programmees.size).toBe(0);
  jest.advanceTimersByTime(60_000);
  expect(Vibration.vibrate).toHaveBeenCalledTimes(1);
});

test('pause, reprise, annulation et déconnexion retirent ou replacent la même notification', async () => {
  await lancerMinuteur('fr');
  jest.advanceTimersByTime(20_000);
  await suspendreMinuteur();
  expect(programmees.size).toBe(0);
  jest.advanceTimersByTime(120_000);
  await lancerMinuteur('fr');
  expect(programmees.get(ID).trigger.date).toBe(DEPART + 180_000);
  await annulerMinuteur();
  expect(programmees.size).toBe(0);
  await lancerMinuteur('fr');
  await viderOutils();
  expect(programmees.size).toBe(0);
  expect(mockNotifications.cancelScheduledNotificationAsync).toHaveBeenCalledTimes(3);
});

test('deux appuis rapides gardent la première échéance et programment une seule fois', async () => {
  const premier = lancerMinuteur('fr');
  jest.advanceTimersByTime(20);
  const second = lancerMinuteur('fr');
  await Promise.all([premier, second]);
  expect(mockNotifications.scheduleNotificationAsync).toHaveBeenCalledTimes(1);
  expect(programmees.get(ID).trigger.date).toBe(DEPART + 60_000);
});

test('annuler pendant la programmation retire la notification dès que le téléphone l’a inscrite', async () => {
  let debut;
  let achever;
  const commence = new Promise((resoudre) => { debut = resoudre; });
  mockNotifications.scheduleNotificationAsync.mockImplementationOnce((notice) => new Promise((resoudre) => {
    achever = () => { programmees.set(ID, notice); resoudre(ID); };
    debut();
  }));
  const lancement = lancerMinuteur('fr');
  await commence;
  const retrait = annulerMinuteur();
  achever();
  await Promise.all([lancement, retrait]);
  expect(programmees.size).toBe(0);
  expect(lireOutils().minuteur.fin).toBeNull();
});

test('le premier départ demande l’autorisation, puis un refus garde un seul signal de repli', async () => {
  mockNotifications.getPermissionsAsync.mockResolvedValue(EN_ATTENTE);
  mockNotifications.requestPermissionsAsync.mockResolvedValue({ status: 'denied', canAskAgain: false });
  expect(mockNotifications.requestPermissionsAsync).not.toHaveBeenCalled();
  await lancerMinuteur('fr');
  expect(mockNotifications.requestPermissionsAsync).toHaveBeenCalledTimes(1);
  expect(lireOutils().notificationMinuteur).toBe('refusee');
  expect(programmees.size).toBe(0);
  jest.advanceTimersByTime(120_000);
  expect(Vibration.vibrate).toHaveBeenCalledTimes(1);
  expect(annoncer).toHaveBeenCalledTimes(1);
  await annulerMinuteur();
  await lancerMinuteur('fr');
  expect(mockNotifications.requestPermissionsAsync).toHaveBeenCalledTimes(1);
});

test('Android programme sur le canal avec son et Expo Go Android garde le repli', async () => {
  Platform.OS = 'android';
  await lancerMinuteur('en');
  expect(mockNotifications.setNotificationChannelAsync).toHaveBeenCalledWith(ID, expect.objectContaining({ sound: 'default' }));
  expect(programmees.get(ID)).toMatchObject({ content: { title: 'Timer has ended' }, trigger: { channelId: ID } });
  await annulerMinuteur();
  mockDisponible = false;
  await lancerMinuteur('en');
  expect(lireOutils().notificationMinuteur).toBe('indisponible');
  expect(mockNotifications.scheduleNotificationAsync).toHaveBeenCalledTimes(1);
  jest.advanceTimersByTime(60_000);
  expect(Vibration.vibrate).toHaveBeenCalledTimes(1);
});
