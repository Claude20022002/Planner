// Rôle : l'écran « Déclarer ses disponibilités » (MOB-23) : plusieurs jours en un envoi, total sur le bouton, créneaux marqués après l'envoi, saisie gardée après un échec, un seul envoi au double appui.
import { AccessibilityInfo } from 'react-native';
import { bouton, doublerEcrans, parEtiquette, parRole, texteEcrit } from '../aides-test/ecrans';

const session = { utilisateur: { id_user: 7, statut: 'vacataire' }, role: 'enseignant' };
const routeur = {};
jest.mock('../src/verre/Feuille', () => require('../aides-test/feuille'));
jest.doMock('../src/auth/AuthContext', () => ({ useAuth: () => session }));
jest.doMock('../src/api/client', () => ({ planner: jest.fn() }));
const { act, monter } = doublerEcrans(jest, { routeur });

const client = require('../src/api/client');
const Ecran = require('../src/app/service/disponibilite').default;
const EnvoiReussi = require('../src/ui/EnvoiReussi').default;
const { fr } = require('../src/enseignant/service/textes');
const { deA } = require('../src/quand');

const creneau = (id_creneau, jour_semaine, debut, fin) => ({ id_creneau, jour_semaine, heure_debut: `${debut}:00`, heure_fin: `${fin}:00`, variante: 'normale' });
const CRENEAUX = [creneau(1, 'lundi', '08:00', '10:00'), creneau(2, 'lundi', '14:00', '16:00'), creneau(3, 'mardi', '08:00', '10:00'), creneau(4, 'samedi', '08:00', '10:00')];
const PERIODE = { date_debut: '2027-01-05', date_fin: '2027-06-30' };
const nom = (jour, debut, fin) => `${fr.jours[jour]}, ${deA(debut, fin, 'fr')}`;
const HUIT = (jour) => nom(jour, '08:00', '10:00');

let existantes;
let reponse;
let lectures;
beforeEach(() => {
  existantes = [];
  lectures = 0;
  reponse = ({ id_creneaux }) => Promise.resolve({ creees: id_creneaux.length, deja: 0, contraires: [] });
  routeur.back.mockClear();
  client.planner.mockReset();
  client.planner.mockImplementation((chemin, options = {}) => {
    if (chemin.startsWith('/creneaux')) return Promise.resolve({ data: CRENEAUX, pagination: { hasNext: false } });
    if (chemin === '/calendrier/annees') return Promise.resolve([{ active: true, periodes: [PERIODE] }]);
    // La relecture qui suit l'envoi échoue : les créneaux doivent être marqués quand même
    if (chemin === '/disponibilites/enseignant/7') { lectures += 1; return lectures === 1 ? Promise.resolve(existantes) : Promise.reject(new Error('coupure')); }
    if (chemin === '/disponibilites/lot') return reponse(options.body);
    return Promise.reject(new Error(`inattendu : ${chemin}`));
  });
});

const envois = () => client.planner.mock.calls.filter(([c]) => c === '/disponibilites/lot').map(([, o]) => o);
const appuyer = async (rendu, libelle) => { await act(async () => { bouton(rendu, libelle).props.onPress(); }); await act(async () => {}); };
const etat = (rendu, libelle) => parEtiquette(rendu, libelle)[0].props.accessibilityState;
const envoyer = (rendu) => parRole(rendu, 'button').find((n) => String(n.props.accessibilityLabel).startsWith(fr.enregistrerCreneaux(0)));

test('trois jours en un seul envoi ; on reste sur l’écran et les créneaux sont marqués', async () => {
  const rendu = await monter(Ecran);
  expect(envoyer(rendu).props.accessibilityState.disabled).toBe(true);
  expect(texteEcrit(rendu)).toContain(fr.jourRequis);
  await appuyer(rendu, fr.jours.lundi);
  expect(texteEcrit(rendu)).toContain(fr.heureRequise);
  await appuyer(rendu, `${fr.jours.lundi}, ${fr.touteLaJournee}`);
  await appuyer(rendu, fr.jours.mardi);
  await appuyer(rendu, fr.jours.samedi);
  await appuyer(rendu, fr.memesHeures('Lundi'));
  expect(texteEcrit(rendu)).toContain(fr.pasDeCreneau(deA('14:00', '16:00', 'fr'), 'Mardi'));
  await appuyer(rendu, fr.enregistrerCreneaux(4));
  expect(envois()).toEqual([{ method: 'POST', body: { id_creneaux: [1, 2, 3, 4], ...PERIODE, disponible: true, preference: 'neutre', raison_indisponibilite: null } }]);
  expect(routeur.back).not.toHaveBeenCalled();
  expect(texteEcrit(rendu)).toContain(fr.bilan(4, 0, 0));
  expect(etat(rendu, `${HUIT('mardi')}, ${fr.dejaDeclare(fr.disponible)}`)).toEqual({ checked: false, disabled: true });
  expect(envoyer(rendu).props.accessibilityState.disabled).toBe(true);
  // La liste se relit à chaque retour (useFocusEffect de Mon service)
  await appuyer(rendu, fr.retour);
  expect(routeur.back).toHaveBeenCalledTimes(1);
});

test('un créneau déjà déclaré le dit, ne se coche pas et reste hors de « Toute la journée »', async () => {
  existantes = [{ id_disponibilite: 11, ...PERIODE, disponible: true, preference: 'eviter', creneau: CRENEAUX[0] }];
  const rendu = await monter(Ecran);
  await appuyer(rendu, fr.jours.lundi);
  expect(etat(rendu, `${HUIT('lundi')}, ${fr.dejaDeclare(`${fr.disponible}, ${fr.voeux.eviter}`)}`).disabled).toBe(true);
  expect(texteEcrit(rendu)).toContain(fr.changerDeclaration);
  await appuyer(rendu, `${fr.jours.lundi}, ${fr.touteLaJournee}`);
  await appuyer(rendu, fr.enregistrerCreneaux(1));
  expect(envois()[0].body.id_creneaux).toEqual([2]);
});

test('un échec garde toute la saisie, et le même bouton renvoie', async () => {
  reponse = () => Promise.reject(Object.assign(new Error('Réseau'), { statut: 0, code: 'RESEAU' }));
  const rendu = await monter(Ecran);
  await appuyer(rendu, fr.jours.lundi);
  await appuyer(rendu, HUIT('lundi'));
  await appuyer(rendu, fr.enregistrerCreneaux(1));
  expect(texteEcrit(rendu)).toContain(fr.horsLigne);
  expect(etat(rendu, HUIT('lundi')).checked).toBe(true);
  reponse = () => Promise.resolve({ creees: 0, deja: 1, contraires: [] });
  await appuyer(rendu, fr.enregistrerCreneaux(1));
  expect(envois()).toHaveLength(2);
  expect(texteEcrit(rendu)).toContain(fr.bilan(0, 1, 0));
});

test('deux appuis de suite : un seul envoi', async () => {
  let finir;
  reponse = () => new Promise((r) => { finir = () => r({ creees: 1, deja: 0, contraires: [] }); });
  const rendu = await monter(Ecran);
  await appuyer(rendu, fr.jours.lundi);
  await appuyer(rendu, HUIT('lundi'));
  const { onPress } = bouton(rendu, fr.enregistrerCreneaux(1)).props;
  await act(async () => { onPress(); onPress(); });
  await act(async () => { finir(); });
  expect(envois()).toHaveLength(1);
});

test('un créneau que le serveur dit contraire n’est pas marqué comme enregistré', async () => {
  reponse = () => Promise.resolve({ creees: 0, deja: 0, contraires: [1] });
  const rendu = await monter(Ecran);
  await appuyer(rendu, fr.jours.lundi);
  await appuyer(rendu, HUIT('lundi'));
  await appuyer(rendu, fr.enregistrerCreneaux(1));
  expect(texteEcrit(rendu)).toContain(fr.bilan(0, 0, 1));
  expect(etat(rendu, HUIT('lundi'))).toEqual({ checked: false, disabled: false });
});

test.each([
  ['enregistré', { creees: 1, deja: 0, contraires: [] }, 1],
  ['déjà déclaré', { creees: 0, deja: 1, contraires: [] }, 0],
  ['déclaré autrement', { creees: 0, deja: 0, contraires: [1] }, 0],
])('%s : la phrase est lue une fois, avec la coche seulement si un créneau est ajouté', async (_nom, bilan, coches) => {
  const annonce = jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => {});
  annonce.mockClear(); // les tests d'avant ont annoncé les mêmes phrases
  reponse = () => Promise.resolve(bilan);
  const rendu = await monter(Ecran);
  await appuyer(rendu, fr.jours.lundi);
  await appuyer(rendu, HUIT('lundi'));
  await appuyer(rendu, fr.enregistrerCreneaux(1));
  const phrase = fr.bilan(bilan.creees, bilan.deja, bilan.contraires.length);
  expect(texteEcrit(rendu)).toContain(phrase);
  expect(rendu.root.findByType(EnvoiReussi).findAll((n) => n.type === 'icone-check')).toHaveLength(coches);
  expect(annonce.mock.calls.filter(([dit]) => dit === phrase)).toHaveLength(1);
  annonce.mockRestore();
});
