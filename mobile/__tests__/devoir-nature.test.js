// Rôle : nature du travail d'un devoir (COU-19) : l'enseignant la choisit, puis peut accepter tous les formats ; l'étudiant lit les formats attendus et n'a que les façons de rendre qui servent ; sans nature, rien ne change.
import { AccessibilityInfo, Alert } from 'react-native';
import { bouton, doublerEcrans, parEtiquette, parRole, texteEcrit } from '../aides-test/ecrans';

const parametres = { id: '7' };
const routeur = {};
jest.doMock('../../shared/fonctions.js', () => ({ ...jest.requireActual('../../shared/fonctions.js'), DEVOIRS_FICHIER_ACTIFS: true }));
jest.doMock('../src/api/client', () => {
  class ErreurApi extends Error {
    constructor(statut, message, code) {
      super(message);
      Object.assign(this, { statut, code });
    }
  }
  return { planner: jest.fn(), ErreurApi, entetesAuthentifies: () => ({}), renouvelerJetons: jest.fn(async () => false) };
});
const mockCopie = { choisirCopie: jest.fn(), envoyerCopie: jest.fn() };
jest.doMock('../src/devoir/copie', () => mockCopie);
const { act, monter } = doublerEcrans(jest, { routeur, parametres });

const client = require('../src/api/client');
const EcranEtudiant = require('../src/app/devoir/[id]').default;
const DonnerDevoir = require('../src/app/classes/[classe]/donner-devoir').default;
const FicheDevoir = require('../src/app/classe-enseignant/devoir/[id]').default;
const { fr, en } = require('../src/enseignant/devoirs/textes');
const remise = require('../src/devoir/textes');
const { NATURES, TYPES_PAR_NATURE, natureLue, typesDeNature } = require('../../shared/devoirs/natures.js');
const { dansJours, instantEcole } = require('../../shared/dates.js');

const TX = fr.devoirsEnseignant;
const JOUR = dansJours(3);
const DEVOIR = { id: 7, titre: 'Rapport fictif', type: 'fichier', id_cours: 3, id_groupe: 10, date_limite: instantEcole(JOUR, '23:59').toISOString(), ouvert: true, regle_retard: 'accepter', points_a_verifier: null, nature: null };
const FICHIER = { ok: true, uri: 'file:///cache/fictif.pdf', nom: 'fictif.pdf', mime: 'application/pdf' };

let detail;
let changement;
const appels = (chemin, methode) => client.planner.mock.calls.filter(([c, o]) => c === chemin && o?.method === methode);
const appuyer = async (rendu, libelle) => {
  const trouves = rendu.root.findAll((n) => typeof n.props.onPress === 'function' && n.props.accessibilityLabel === libelle);
  await act(async () => trouves[trouves.length - 1].props.onPress());
  await act(async () => {});
};
const coche = (rendu, libelle) => parRole(rendu, 'radio').find((n) => n.props.accessibilityLabel === libelle)?.props.accessibilityState.checked;

beforeEach(() => {
  Object.keys(parametres).forEach((k) => delete parametres[k]);
  detail = { devoir: DEVOIR, enonce: null, copie: null, rendu: null, copies: [] };
  changement = () => Promise.resolve({ devoir: DEVOIR });
  client.planner.mockReset().mockImplementation((chemin, options = {}) => {
    if (chemin === '/devoirs/7/fichier') return Promise.resolve(detail);
    if (chemin === '/devoirs/fichiers') return Promise.resolve({ data: [] });
    if (chemin === '/devoirs' && options.method === 'POST') return Promise.resolve({ devoir: DEVOIR });
    if (chemin === '/devoirs/7/nature') return changement();
    if (chemin.endsWith('/supports')) return Promise.resolve({ classe: { nom_cours: 'Réseaux', nom_groupe: 'TD1' }, sections: [] });
    if (chemin.endsWith('/eleves')) return Promise.resolve({ etudiants: [] });
    return Promise.resolve([]);
  });
  mockCopie.choisirCopie.mockReset().mockResolvedValue(FICHIER);
  mockCopie.envoyerCopie.mockReset().mockResolvedValue({ ok: true });
  jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => {});
});
afterEach(() => jest.restoreAllMocks());

describe('table commune', () => {
  test('chaque nature a son nom et ses formats, en français et en anglais', () => {
    for (const nature of NATURES) {
      for (const textes of [fr, en]) expect(textes.devoirsEnseignant.natures[nature]).toBeTruthy();
      for (const textes of [remise.fr, remise.en]) expect(textes.remise.formats[nature]).toBeTruthy();
    }
  });
  test('une nature vide, « autre » ou inconnue se lit comme aucune : tous les formats', () => {
    for (const valeur of [null, undefined, 'autre', 'maquette', 'constructor', 3, ['rapport']]) {
      expect(natureLue(valeur)).toBeNull();
      expect(typesDeNature(natureLue(valeur))).toEqual(TYPES_PAR_NATURE.autre);
    }
    expect(natureLue('rapport')).toBe('rapport');
  });
});

describe('étudiant', () => {
  const ouvrir = (nature) => {
    detail = { ...detail, devoir: { ...DEVOIR, nature } };
    Object.assign(parametres, { id: '7', type: 'fichier' });
    return monter(EcranEtudiant);
  };

  test.each([
    ['rapport', 'À rendre en PDF ou Word (.docx).'],
    ['presentation', 'À rendre en PowerPoint (.pptx) ou PDF.'],
  ])('%s : les formats se lisent avant le choix, et le bouton ouvre tout de suite les fichiers', async (nature, phrase) => {
    const rendu = await ouvrir(nature);
    expect(texteEcrit(rendu)).toContain(phrase);
    let choisi;
    mockCopie.choisirCopie.mockImplementationOnce(() => new Promise((resoudre) => { choisi = resoudre; }));
    await appuyer(rendu, 'Rendre ma copie');
    expect(mockCopie.choisirCopie).toHaveBeenCalledWith(nature);
    expect(bouton(rendu, 'Prendre une photo')).toBeUndefined();
    expect(bouton(rendu, 'Choisir une photo')).toBeUndefined();
    expect(parEtiquette(rendu, 'Rendre ma copie')[0].props.accessibilityState).toEqual({ busy: true, disabled: true });
    await act(async () => choisi(FICHIER));
    expect(mockCopie.envoyerCopie).toHaveBeenCalledTimes(1);
    expect(texteEcrit(rendu)).toContain('Votre copie est arrivée.');
  });

  test('travail écrit à la main : la photo et le fichier', async () => {
    const rendu = await ouvrir('manuscrit');
    expect(texteEcrit(rendu)).toContain('À rendre en photo ou PDF.');
    await appuyer(rendu, 'Rendre ma copie');
    expect(bouton(rendu, 'Prendre une photo')).toBeDefined();
    await appuyer(rendu, 'Choisir un fichier');
    expect(mockCopie.choisirCopie).toHaveBeenCalledWith('manuscrit');
  });

  test('renoncer au choix : rien ne part, le bouton revient', async () => {
    mockCopie.choisirCopie.mockResolvedValueOnce({ ok: false, raison: 'annule' });
    const rendu = await ouvrir('rapport');
    await appuyer(rendu, 'Rendre ma copie');
    expect(mockCopie.envoyerCopie).not.toHaveBeenCalled();
    expect(parEtiquette(rendu, 'Rendre ma copie')[0].props.accessibilityState.disabled).toBe(false);
  });

  test('un mauvais fichier : la phrase dit ce que le devoir attend', async () => {
    mockCopie.choisirCopie.mockResolvedValueOnce({ ok: false, raison: 'signature' });
    const rendu = await ouvrir('rapport');
    await appuyer(rendu, 'Rendre ma copie');
    expect(texteEcrit(rendu)).toContain('Ce devoir se rend en PDF ou Word (.docx). Choisissez un autre fichier.');
    expect(mockCopie.envoyerCopie).not.toHaveBeenCalled();
  });

  test.each([['sans nature', null], ['serveur plus ancien', undefined], ['serveur plus récent', 'maquette']])('%s : l’écran d’avant', async (_nom, nature) => {
    const rendu = await ouvrir(nature);
    expect(texteEcrit(rendu)).not.toContain('À rendre en');
    await appuyer(rendu, 'Rendre ma copie');
    for (const facon of ['Prendre une photo', 'Choisir une photo', 'Choisir un fichier']) expect(bouton(rendu, facon)).toBeDefined();
  });

  test('copie déjà traitée : plus de format à lire', async () => {
    detail = { ...detail, rendu: { note: 14, rendu_le: '2026-12-20T10:00:00Z', mode_rendu: 'fichier' } };
    expect(texteEcrit(await ouvrir('rapport'))).not.toContain('À rendre en');
  });
});

describe('enseignant, nouveau devoir', () => {
  const ouvrir = () => {
    parametres.classe = '3-10';
    return monter(DonnerDevoir);
  };
  const publier = async (rendu) => {
    const titre = rendu.root.findAll((n) => typeof n.props.onChangeText === 'function' && n.props.accessibilityLabel === TX.titre)[0];
    await act(async () => titre.props.onChangeText('Rapport fictif'));
    const date = rendu.root.findAll((n) => typeof n.props.onChoisir === 'function' && String(n.props.libelle).startsWith(TX.dateLimite))[0];
    await act(async () => date.props.onChoisir(JOUR));
    await appuyer(rendu, TX.publier);
  };
  const corps = () => appels('/devoirs', 'POST')[0][1].body;

  test('« Autre travail » est déjà choisi : rien de plus ne part, et rien n’est à perdre', async () => {
    const rendu = await ouvrir();
    expect(coche(rendu, 'Autre travail')).toBe(true);
    expect(texteEcrit(rendu)).toContain('Formats acceptés : PDF, Word (.docx), PowerPoint (.pptx) ou photo.');
    expect(routeur.retenue).toBeNull();
    await publier(rendu);
    expect(corps()).not.toHaveProperty('nature');
  });

  test('une nature choisie montre ses formats, part avec le devoir, et compte comme une saisie', async () => {
    const rendu = await ouvrir();
    await appuyer(rendu, 'Présentation');
    expect([coche(rendu, 'Présentation'), coche(rendu, 'Autre travail')]).toEqual([true, false]);
    expect(texteEcrit(rendu)).toContain('Formats acceptés : PowerPoint (.pptx) ou PDF.');
    expect(routeur.retenue).not.toBeNull();
    await publier(rendu);
    expect(corps().nature).toBe('presentation');
  });
});

describe('enseignant, devoir publié', () => {
  const ouvrir = (nature) => {
    detail = { ...detail, devoir: { ...DEVOIR, nature } };
    parametres.id = '7';
    return monter(FicheDevoir);
  };

  test('accepter tous les formats se confirme, puis l’écran le dit', async () => {
    const alerte = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    const rendu = await ouvrir('rapport');
    expect(texteEcrit(rendu)).toContain('Formats acceptés : PDF ou Word (.docx).');
    await appuyer(rendu, TX.accepterFormats);
    expect(alerte.mock.calls[0][1]).toContain('Vous ne pourrez pas revenir à « Rapport ».');
    expect(appels('/devoirs/7/nature', 'PUT')).toHaveLength(0);
    detail = { ...detail, devoir: DEVOIR };
    await act(async () => alerte.mock.calls[0][2][1].onPress());
    expect(appels('/devoirs/7/nature', 'PUT')[0][1].body).toEqual({ nature: 'autre' });
    expect(texteEcrit(rendu)).toContain(TX.formatsOuverts);
    expect(bouton(rendu, TX.accepterFormats)).toBeUndefined();
  });

  test('réponse perdue : l’écran le dit, la nature reste', async () => {
    jest.spyOn(Alert, 'alert').mockImplementation((_titre, _message, boutons) => boutons[1].onPress());
    changement = () => Promise.reject(new client.ErreurApi(500, 'Refus fictif'));
    const rendu = await ouvrir('rapport');
    await appuyer(rendu, TX.accepterFormats);
    expect(texteEcrit(rendu)).toContain(TX.formatsNonConfirmes);
    expect(bouton(rendu, TX.accepterFormats)).toBeDefined();
  });

  test('un devoir sans nature ne propose rien', async () => {
    const rendu = await ouvrir(null);
    expect(texteEcrit(rendu)).not.toContain(TX.nature);
    expect(bouton(rendu, TX.accepterFormats)).toBeUndefined();
  });
});
