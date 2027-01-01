// Rôle : l'écran de dépôt des supports (COU-21, avenant 1), monté en entier : fichiers et lien mêlés, descriptif, destination, refus, arrêt et retour à la liste.
import { bouton, doublerEcrans, parEtiquette, texteEcrit } from '../aides-test/ecrans';

const routeur = {};
const mockPlanner = jest.fn();
jest.doMock('../src/api/client', () => {
  class ErreurApi extends Error {
    constructor(statut, message, code) { super(message); Object.assign(this, { statut, code }); }
  }
  return { planner: mockPlanner, ErreurApi, entetesAuthentifies: () => ({}), renouvelerJetons: jest.fn() };
});
jest.doMock('expo-status-bar', () => ({ StatusBar: () => null }));
jest.doMock('expo-file-system', () => ({ Directory: class {}, File: class { exists = false; }, Paths: { cache: { uri: 'file:///cache' } } }));
jest.doMock('../src/classes/choix', () => ({ choisirFichiersSupports: jest.fn() }));
jest.doMock('../src/classes/depot', () => ({ ...jest.requireActual('../src/classes/depot'), deposerFichier: jest.fn() }));
const { act, monter } = doublerEcrans(jest, { routeur, parametres: { classe: '2-10' } });

const i18n = require('../src/i18n').default;
const { ErreurApi } = require('../src/api/client');
const { choisirFichiersSupports } = require('../src/classes/choix');
const { BrouillonNonMasque, deposerFichier } = require('../src/classes/depot');
const Deposer = require('../src/app/classes/[classe]/deposer').default;
const Supports = require('../src/app/classes/[classe]/supports').default;

const t = (cle, options) => i18n.t(`app.classes.${cle}`, options);
const fichiers = ['cours.pdf', 'plan.pdf', 'tp.docx'].map((nom) => ({ uri: `file:///cache/${nom}`, nom, type: 'application/pdf', octets: 2048 }));
const SECTIONS = [{ id_section: 3, titre: 'Cours', supports: [] }, { id_section: 4, titre: 'TP', supports: [] }];
let sections;
let ecrits;
let rendu;

const toucher = async (nom) => {
  const cible = bouton(rendu, nom);
  expect(cible).toBeTruthy();
  await act(async () => { await cible.props.onPress(); });
};
const ecrire = (nom, valeur) => act(async () => parEtiquette(rendu, nom).find((n) => n.props.onChangeText).props.onChangeText(valeur));
const choisir = async (combien) => {
  choisirFichiersSupports.mockResolvedValueOnce(fichiers.slice(0, combien));
  await toucher(t('ajouterSupport'));
  await toucher(t('desFichiers'));
};
const poserLien = async (url, titre = '') => {
  await toucher(t('ajouterSupport'));
  await toucher(t('unLien'));
  await ecrire(t('adresseLien'), url);
  if (titre) await ecrire(t('titreLien'), titre);
  await toucher(t('poserLien'));
};

beforeEach(async () => {
  sections = SECTIONS;
  ecrits = [];
  routeur.back.mockClear();
  deposerFichier.mockReset().mockResolvedValue({ id_support: 12, id_section: 3, visible: true });
  mockPlanner.mockReset().mockImplementation(async (chemin, { method, body } = {}) => {
    if (!method) return chemin.endsWith('/supports') ? { classe: { nom_cours: 'Algorithmique', nom_groupe: 'TD1' }, sections } : [];
    ecrits.push([method, chemin, body]);
    return { id_support: 30, id_section: 3, visible: body.visible !== false, ...body };
  });
  rendu = await monter(Deposer);
});

test('un fichier et un lien avec descriptif : publiés, puis la liste reprend avec le reçu', async () => {
  expect(parEtiquette(rendu, t('publierSupports')).at(-1).props.accessibilityState.disabled).toBe(true);
  expect(texteEcrit(rendu)).toContain(t('depotVide'));
  await choisir(1);
  await poserLien('exemple.org/tris', 'Animation');
  expect(texteEcrit(rendu)).toContain('PDF, 2 Ko');
  expect(texteEcrit(rendu)).toContain('Lien, exemple.org');
  await toucher(t('ajouterDescriptifA', { nom: 'cours.pdf' }));
  await ecrire(t('descriptifLibelle'), ' Exercices 1 à 4. ');
  await toucher(t('enregistrerDescriptif'));
  expect(texteEcrit(rendu)).toContain('Exercices 1 à 4.');
  await toucher('Publier les 2 supports');
  expect(deposerFichier).toHaveBeenCalledWith(expect.objectContaining({ idCours: 2, idGroupe: 10, idSection: 3, nom: 'cours.pdf', publier: true }));
  expect(ecrits).toEqual([
    ['PUT', '/supports-cours/12', { description: 'Exercices 1 à 4.' }],
    ['POST', '/sections-cours/3/liens', { titre: 'Animation', url: 'https://exemple.org/tris' }],
  ]);
  expect(routeur.back).toHaveBeenCalledTimes(1);
  expect(routeur.retenue).toBeNull();
  const liste = await monter(Supports);
  expect(texteEcrit(liste)).toContain('2 supports publiés dans « Cours ».');
});

test('classe vide : le dossier s’appelle « Général », et la section reçue sert à la suite', async () => {
  sections = [];
  rendu = await monter(Deposer);
  await choisir(3);
  expect(texteEcrit(rendu)).toContain('Général');
  await toucher(t('retirerNomFichier', { nom: 'plan.pdf' }));
  await toucher('Publier les 2 supports');
  expect(deposerFichier.mock.calls.map(([p]) => [p.idSection, p.nom])).toEqual([[null, 'cours.pdf'], [3, 'tp.docx']]);
});

test.each([
  [{ visible: false }, 'sectionMasquee'],
  [{ visible: true, visible_du: '2999-01-01' }, 'sectionProgrammee'],
  [{ visible: true, visible_jusqu_au: '2000-01-01' }, 'sectionFermee'],
])('la destination change, signale son ouverture, et le brouillon part au bon endroit (%j)', async (reglage, cle) => {
  sections = [SECTIONS[0], { ...SECTIONS[1], ...reglage }];
  rendu = await monter(Deposer);
  await choisir(1);
  await toucher(t('changerSection'));
  const option = rendu.root.findAll((n) => typeof n.props.onPress === 'function' && /^TP\. /.test(n.props.accessibilityLabel ?? ''))[0];
  await act(async () => option.props.onPress());
  expect(texteEcrit(rendu)).toContain(t(cle, { date: '' }).slice(0, 20));
  await toucher(t('brouillon'));
  expect(deposerFichier).toHaveBeenCalledWith(expect.objectContaining({ idSection: 4, publier: false }));
});

test('descriptif perdu : le support reste déposé, et seul son descriptif repart', async () => {
  await choisir(1);
  await toucher(t('ajouterDescriptifA', { nom: 'cours.pdf' }));
  await ecrire(t('descriptifLibelle'), 'Chapitre 1');
  await toucher(t('enregistrerDescriptif'));
  mockPlanner.mockRejectedValueOnce(new ErreurApi(0, 'Réseau', 'RESEAU'));
  await toucher(t('publierSupports', { count: 1 }));
  expect(texteEcrit(rendu)).toContain(t('descriptifEchoue'));
  expect(routeur.back).not.toHaveBeenCalled();
  expect(routeur.retenue).toBeTruthy();
  await toucher(t('reprendreDescriptif'));
  await toucher(t('enregistrerDescriptif'));
  expect(ecrits).toEqual([['PUT', '/supports-cours/12', { description: 'Chapitre 1' }]]);
  expect(deposerFichier).toHaveBeenCalledTimes(1);
  expect(routeur.back).toHaveBeenCalledTimes(1);
});

test('serveur ancien, qui ne garde pas le descriptif : l’écran le dit au lieu de conclure', async () => {
  await choisir(1);
  await toucher(t('ajouterDescriptifA', { nom: 'cours.pdf' }));
  await ecrire(t('descriptifLibelle'), 'Chapitre 1');
  await toucher(t('enregistrerDescriptif'));
  mockPlanner.mockResolvedValueOnce({ id_support: 12, visible: true });
  await toucher(t('publierSupports', { count: 1 }));
  expect(texteEcrit(rendu)).toContain(t('descriptifEchoue'));
});

test('une adresse ou un descriptif refusé se dit avant l’envoi, et la saisie reste', async () => {
  await toucher(t('ajouterSupport'));
  await toucher(t('unLien'));
  await ecrire(t('adresseLien'), 'bonjour');
  await toucher(t('poserLien'));
  expect(texteEcrit(rendu)).toContain(t('lienInvalide'));
  await ecrire(t('adresseLien'), 'exemple.org');
  await toucher(t('poserLien'));
  await toucher(t('ajouterDescriptifA', { nom: 'https://exemple.org' }));
  await ecrire(t('descriptifLibelle'), '<b>Lisez</b>');
  await toucher(t('enregistrerDescriptif'));
  expect(texteEcrit(rendu)).toContain(t('descriptifBalise'));
});

test('lien refusé : il se corrige et repart ; quitter avant demande une confirmation', async () => {
  await poserLien('exemple.org/a');
  expect(routeur.retenue).toBeTruthy();
  mockPlanner.mockRejectedValueOnce(new ErreurApi(400, 'Adresse invalide'));
  await toucher(t('publierSupports', { count: 1 }));
  expect(texteEcrit(rendu)).toContain(t('lienInvalide'));
  await toucher(t('corrigerLien'));
  await ecrire(t('adresseLien'), 'exemple.org/b');
  await toucher(t('enregistrerLien'));
  await toucher(t('reprendreDepot'));
  expect(ecrits).toEqual([['POST', '/sections-cours/3/liens', { titre: '', url: 'https://exemple.org/b' }]]);
  expect(routeur.back).toHaveBeenCalledTimes(1);
});

test('réponse perdue : le fichier reste à vérifier et ne repart pas avec la reprise', async () => {
  await choisir(2);
  deposerFichier.mockRejectedValueOnce(new ErreurApi(0, 'Coupure', 'RESEAU'));
  await toucher('Publier les 2 supports');
  expect(texteEcrit(rendu)).toContain(t('envoiIncertain'));
  await toucher(t('reprendreDepot'));
  expect(deposerFichier.mock.calls.map(([p]) => p.nom)).toEqual(['cours.pdf', 'plan.pdf']);
  expect(routeur.back).not.toHaveBeenCalled();
  await toucher(t('voirSupports'));
  expect(routeur.back).toHaveBeenCalledTimes(1);
});

test('le brouillon resté visible se masque par son identifiant, sans renvoyer le fichier', async () => {
  await choisir(1);
  deposerFichier.mockRejectedValueOnce(new BrouillonNonMasque(76, 3));
  await toucher(t('brouillon'));
  expect(texteEcrit(rendu)).toContain(t('masqueEchoue'));
  await toucher(t('masquerFichier'));
  expect(ecrits).toEqual([['PUT', '/supports-cours/76', { visible: false }]]);
  expect(deposerFichier).toHaveBeenCalledTimes(1);
});

test('Arrêter apparaît après dix secondes, même si le corps est déjà parti', async () => {
  await choisir(2);
  jest.useFakeTimers();
  try {
    deposerFichier.mockImplementationOnce(({ signal, surProgression }) => new Promise((_, rejeter) => {
      surProgression(100);
      signal.addEventListener('abort', () => rejeter(Object.assign(new Error('Arrêt'), { name: 'AbortError' })));
    }));
    let envoi;
    await act(async () => { envoi = bouton(rendu, 'Publier les 2 supports').props.onPress(); });
    await act(async () => jest.advanceTimersByTime(9999));
    expect(bouton(rendu, i18n.t('app.envoi.arreter'))).toBeUndefined();
    await act(async () => jest.advanceTimersByTime(1));
    await toucher(i18n.t('app.envoi.arreter'));
    await act(async () => envoi);
    expect(texteEcrit(rendu)).toContain(t('fichierAVerifier'));
    expect(texteEcrit(rendu)).toContain(t('fichierEnAttente'));
  } finally {
    jest.useRealTimers();
  }
});
