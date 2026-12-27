/**
 * Formulaires (MOB-15, lot 6) : chaque erreur paraît sous son champ et la saisie reste ; un bouton
 * n'est grisé qu'avec sa raison écrite ; un échec d'envoi se lit près du bouton.
 */
import { doublerEcrans, texteEcrit, parEtiquette, bouton } from '../aides-test/ecrans';

jest.mock('../src/verre/Verre', () => ({ FondFlou: () => null, Verre: () => null, useMargeOnglets: () => 0 }));

const mockApi = {
  chargerFilieres: jest.fn(async () => [{ id: 4, code: 'GI', nom: 'Génie informatique' }]),
  deposerIdee: jest.fn(),
  chargerConvention: jest.fn(),
  creerConvention: jest.fn(),
  modifierConvention: jest.fn(),
  chargerMaFiche: jest.fn(async () => null),
  enregistrerMaFiche: jest.fn(),
  retirerMaFiche: jest.fn(),
  chargerAnciens: jest.fn(async () => ({ fiches: [], suite: false, total: 12 })),
  partagerStage: jest.fn(),
  chargerTableauJeu: jest.fn(),
  proposerAuTableau: jest.fn(),
};
jest.mock('../src/api/donnees', () => mockApi);
jest.mock('../src/stage/photo', () => ({ choisirPhoto: jest.fn(), formatTaille: () => '5 Mo', PHOTO_MAX_OCTETS: 1, PhotoTropLourde: class extends Error {} }));
const mockPush = { pushActive: true, notificationsActives: jest.fn(async () => false), etatAutorisation: jest.fn(async () => 'refusee'), inscrireAuxNotifications: jest.fn(), desinscrireDesNotifications: jest.fn() };
jest.mock('../src/push', () => mockPush);
const mockDemander = jest.fn();
jest.mock('../src/documents/demandesApi', () => ({
  envoyerDemande: (...a) => mockDemander(...a),
  envoyerDemandeEnseignant: jest.fn(),
  lireCatalogueEnseignant: jest.fn(async () => ({ data: [], creation_active: true })),
}));

const routeur = {};
const { act, monter } = doublerEcrans(jest, { routeur });

const champ = (rendu, libelle) => rendu.root.findAll((n) => typeof n.props.onChangeText === 'function' && n.props.accessibilityLabel === libelle)[0];
const ecrire = (rendu, libelle, valeur) => act(async () => champ(rendu, libelle).props.onChangeText(valeur));
const toucher = (rendu, libelle) => act(async () => bouton(rendu, libelle).props.onPress());
const grise = (rendu, libelle) => Boolean(parEtiquette(rendu, libelle)[0].props.accessibilityState?.disabled);
/** Ce que le champ dit sous lui : son aide, ou son erreur */
const sous = (rendu, libelle) => champ(rendu, libelle).props.accessibilityHint;

beforeEach(() => jest.clearAllMocks());

test('idée : toutes les erreurs d\'un coup, chacune sous son champ, et la saisie reste', async () => {
  const rendu = await monter(require('../src/app/idee').default);
  await ecrire(rendu, 'Titre', 'Abc');
  await ecrire(rendu, 'Durée en semaines', '99');
  await toucher(rendu, 'Publier l’idée');
  expect(sous(rendu, 'Titre')).toBe('Le titre compte de 5 à 150 caractères.');
  expect(sous(rendu, 'Description')).toBe('La description compte de 30 à 2 000 caractères.');
  expect(sous(rendu, 'Durée en semaines')).toBe('La durée va de 2 à 52 semaines.');
  expect(texteEcrit(rendu)).toContain('Corrigez les 3 champs indiqués.');
  expect(champ(rendu, 'Titre').props.value).toBe('Abc');
  expect(mockApi.deposerIdee).not.toHaveBeenCalled();

  // Corriger un champ n'efface que son erreur
  await ecrire(rendu, 'Titre', 'Un vrai titre');
  expect(sous(rendu, 'Titre')).toBeUndefined();
  expect(texteEcrit(rendu)).toContain('Corrigez les 2 champs indiqués.');
});

test('convention : les dates se choisissent, et chaque manque se lit sous le champ en cause', async () => {
  const rendu = await monter(require('../src/app/stage/moi/saisie').default);
  await toucher(rendu, 'Enregistrer');
  const lu = texteEcrit(rendu);
  expect(lu).toContain('Choisissez la date de début.');
  expect(lu).toContain('Choisissez la date de fin.');
  expect(lu).not.toContain('AAAA-MM-JJ');
  await toucher(rendu, 'Début, Choisir une date');
  // Le calendrier ouvre un mois, dont le 15 est toujours un jour
  const quinze = parEtiquette(rendu, / 15 /)[0];
  await toucher(rendu, quinze.props.accessibilityLabel);
  expect(texteEcrit(rendu)).not.toContain('Choisissez la date de début.');
  expect(texteEcrit(rendu)).toMatch(/15 \S+ \d{4}/);
});

test('convention : une fin avant le début se lit sous la fin ; l\'e-mail et le téléphone du tuteur ont leur clavier', async () => {
  const { erreursConvention } = require('../src/stage/convention');
  const bonne = { entreprise: 'Atelier Démo', ville: 'Ville', poste: 'Stagiaire', missions: 'Vingt caractères au moins ici.', date_debut: '2027-02-03', date_fin: '2027-05-03', tuteur: { nom: 'Tuteur Démo', fonction: '', email: '', telephone: '' } };
  expect(erreursConvention(bonne)).toEqual({});
  expect(erreursConvention({ ...bonne, date_fin: '2027-01-03' })).toEqual({ date_fin: 'dates' });
  expect(erreursConvention({ ...bonne, date_fin: '' })).toEqual({ date_fin: 'date_fin' });
  expect(erreursConvention({ ...bonne, tuteur: { ...bonne.tuteur, email: 'sans-arobase', telephone: '12' } })).toEqual({ tuteur_email: 'tuteur_email', tuteur_telephone: 'tuteur_telephone' });
  const rendu = await monter(require('../src/app/stage/moi/saisie').default);
  const claviers = rendu.root.findAll((n) => typeof n.props.onChangeText === 'function').map((n) => n.props.keyboardType);
  expect(claviers).toContain('email-address');
  expect(claviers).toContain('phone-pad');
});

test('retour de stage : « Publier » reste actif et dit tout ce qui manque', async () => {
  const rendu = await monter(require('../src/app/stage/partager').default);
  expect(grise(rendu, 'Publier')).toBe(false);
  expect(sous(rendu, 'Votre retour (missions, encadrement, conseils)')).toBe('20 caractères au moins.');
  expect(texteEcrit(rendu)).toContain('0 / 3000');
  await toucher(rendu, 'Publier');
  const lu = texteEcrit(rendu);
  expect(lu).toContain('Choisissez une note, de 1 à 5 étoiles.');
  expect(lu).toContain('Votre accord est nécessaire pour publier ce retour.');
  expect(lu).toContain('Corrigez les 4 champs indiqués.');
  expect(mockApi.partagerStage).not.toHaveBeenCalled();
});

test('fiche d\'ancien : un échec d\'envoi parle de l\'envoi, pas de la lecture de l\'annuaire', async () => {
  mockApi.enregistrerMaFiche.mockRejectedValueOnce(new Error('500'));
  mockApi.chargerMaFiche.mockResolvedValueOnce({ fiche: { promotion: 2024, situation: 'en_poste' }, retire: true, nom_complet: false });
  const rendu = await monter(require('../src/app/stage/anciens/saisie').default);
  await toucher(rendu, 'Publier ma fiche');
  expect(texteEcrit(rendu)).toContain('Le consentement est nécessaire pour paraître dans l’annuaire.');
  const accord = rendu.root.findAll((n) => typeof n.props.onValueChange === 'function' && /J’accepte/.test(n.props.accessibilityLabel ?? ''))[0];
  await act(async () => accord.props.onValueChange(true));
  await toucher(rendu, 'Publier ma fiche');
  expect(texteEcrit(rendu)).toContain('Votre fiche n’a pas été publiée. Réessayez.');
  expect(champ(rendu, 'Promotion').props.value).toBe('2024');
});

test('annuaire : la touche du clavier cherche ; les filtres s\'appliquent ensemble, avec leur nombre', async () => {
  jest.useFakeTimers();
  try {
    const rendu = await monter(require('../src/app/stage/anciens/index').default);
    await ecrire(rendu, 'Recherche', 'atelier ');
    await act(async () => champ(rendu, 'Recherche').props.onSubmitEditing());
    expect(mockApi.chargerAnciens).toHaveBeenLastCalledWith(expect.objectContaining({ recherche: 'atelier', page: 1 }));
    await toucher(rendu, 'Filtres');
    await ecrire(rendu, 'Promotion', '20');
    await toucher(rendu, 'Voir les fiches');
    expect(sous(rendu, 'Promotion')).toBe('La promotion est une année entre 2000 et cette année.');
    await ecrire(rendu, 'Promotion', '2024');
    await act(async () => { jest.advanceTimersByTime(500); });
    await toucher(rendu, 'Voir 12 fiches');
    expect(mockApi.chargerAnciens).toHaveBeenLastCalledWith(expect.objectContaining({ recherche: 'atelier', promotion: '2024', page: 1 }));
    expect(bouton(rendu, 'Filtres actifs, 2024')).toBeTruthy();
  } finally {
    jest.useRealTimers();
  }
});

test('demande de document : grisé tant que rien n\'est choisi, avec la raison ; puis actif', async () => {
  const rendu = await monter(require('../src/app/documents/demander').default);
  const { textesDemandes } = require('../src/documents/demandes');
  const tx = textesDemandes('fr');
  expect(grise(rendu, tx.envoyer)).toBe(true);
  expect(texteEcrit(rendu)).toContain(tx.choisirAvant);
  const champ = parEtiquette(rendu, /Document demandé/)[0];
  await toucher(rendu, champ.props.accessibilityLabel);
  await toucher(rendu, 'Attestation de scolarité');
  expect(grise(rendu, tx.envoyer)).toBe(false);
  expect(texteEcrit(rendu)).not.toContain(tx.choisirAvant);
});

test('alertes refusées par le téléphone : l\'écran le dit et ouvre les réglages', async () => {
  const { Linking } = require('react-native');
  const ouvrir = jest.spyOn(Linking, 'openSettings').mockResolvedValue();
  const rendu = await monter(require('../src/compte/GroupeAlertes').default);
  expect(texteEcrit(rendu)).toContain('Les notifications sont coupées dans les réglages du téléphone.');
  await toucher(rendu, 'Ouvrir les réglages');
  expect(ouvrir).toHaveBeenCalled();
});

describe('connexion : le mot de passe', () => {
  const mockConnexion = jest.fn();
  class ErreurConnexion extends Error {
    constructor(cle) {
      super(cle);
      this.cle = cle;
    }
  }
  const monterConnexion = () => {
    jest.doMock('../src/auth/AuthContext', () => ({ ErreurConnexion, useAuth: () => ({ utilisateur: null, connexion: mockConnexion, verifierCode: jest.fn() }) }));
    jest.doMock('../src/config', () => ({ ...jest.requireActual('../src/config'), origine: () => 'https://ecole.exemple.org' }));
    return monter(require('../src/app/connexion').default);
  };
  const tenter = async (erreur) => {
    mockConnexion.mockRejectedValueOnce(new ErreurConnexion(erreur));
    const rendu = await monterConnexion();
    await ecrire(rendu, 'Identifiant', 'demo');
    await ecrire(rendu, 'Mot de passe', 'secret-demo');
    await toucher(rendu, 'Se connecter');
    return champ(rendu, 'Mot de passe').props.value;
  };

  test('reste après une panne de réseau', async () => {
    expect(await tenter('app.connexion.erreurReseau')).toBe('secret-demo');
  });
  test('s\'efface après un refus', async () => {
    expect(await tenter('app.connexion.erreurIdentifiants')).toBe('');
  });
  test('l’œil reste dans le champ : le texte peut rétrécir, le bouton non', async () => {
    const { StyleSheet } = require('react-native');
    const { CIBLE_TACTILE } = require('../src/theme');
    const rendu = await monterConnexion();
    const saisie = StyleSheet.flatten(champ(rendu, 'Mot de passe').props.style);
    const oeil = StyleSheet.flatten(parEtiquette(rendu, 'Afficher le mot de passe')[0].props.style);
    expect(saisie.minWidth).toBe(0);
    expect(oeil.flexShrink).toBe(0);
    expect(oeil.width).toBe(CIBLE_TACTILE + 4);
    expect(oeil.height).toBe(CIBLE_TACTILE + 4);
  });
});

test('chaque formulaire garde ses champs dans un seul bloc, en tête de ce qui défile : la place mesurée est la bonne', async () => {
  for (const ecran of [require('../src/app/idee'), require('../src/app/stage/partager'), require('../src/app/stage/moi/saisie'), require('../src/app/stage/anciens/saisie')]) {
    const rendu = await monter(ecran.default);
    const natif = (n) => { let p = n.parent; while (p && typeof p.type !== 'string') p = p.parent; return p; };
    const defilant = rendu.root.findAll((n) => n.type === 'RCTScrollView')[0];
    const places = defilant.findAll((n) => n.type === 'View' && typeof n.props.onLayout === 'function' && natif(n) !== defilant);
    expect(places.length).toBeGreaterThan(4);
    const blocs = new Set(places.map(natif));
    expect(blocs.size).toBe(1);
    expect(natif(natif([...blocs][0]))).toBe(defilant);
  }
});
