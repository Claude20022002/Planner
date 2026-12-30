// Rôle : régression du lot 4 de l'audit MOB-15 : cibles d'au moins 44 px, rôle, nom et état lus de chaque élément corrigé.
import fs from 'fs';
import path from 'path';
import { doublerEcrans, parEtiquette, parRole, texteEcrit } from '../aides-test/ecrans';
import { libelleAlerte, libelleCloche } from '../src/alertes/liste';
import { largeurCase } from '../src/semaine/mois';

const { monter } = doublerEcrans(jest, { parametres: { id: '4', classe: '2' } });
jest.doMock('../src/api/donnees', () => ({
  chargerMaFiche: jest.fn(async () => null),
  chargerFilieres: jest.fn(async () => [{ id: 7, nom: 'Génie civil' }]),
  enregistrerMaFiche: jest.fn(),
  partagerStage: jest.fn(),
  chargerDevoir: jest.fn(async () => ({ devoir: { titre: 'Essai', ouvert: true }, questions: [{ type: 'RANGE', enonce: 'Combien ?', min: 0, max: 5 }] })),
}));
jest.doMock('../../shared/fonctions.js', () => ({ ...jest.requireActual('../../shared/fonctions.js'), DEVOIRS_ACTIFS: true }));
jest.doMock('../src/stage/photo', () => ({ choisirPhoto: jest.fn(), formatTaille: () => '5 Mo', PHOTO_MAX_OCTETS: 1, PhotoTropLourde: class extends Error {} }));
jest.doMock('../src/documents/fichiers', () => ({ dejaTelecharge: ({ id }) => id === 'classe-1', formatDe: () => ({ format: 'PDF' }), formatTaille: () => '2,4 Mo' }));

const lire = (...p) => fs.readFileSync(path.join(__dirname, '..', 'src', ...p), 'utf8');
const hautMinimal = (classe) => Math.max(0, ...[...String(classe).matchAll(/min-h-(?:\[(\d+)px\]|(\d+))/g)].map((m) => (m[1] ? Number(m[1]) : Number(m[2]) * 3.5)));
const zone = (n) => n.find((x) => typeof x.props.className === 'string' && x.props.className.includes('min-h'));

describe('alertes (G3-2, G3-13)', () => {
  test('la cloche dit combien sont non lues, et « Notifications » seul quand tout est lu', () => {
    expect(libelleCloche('fr', [{ lue: false }, { lue: false }, { lue: true }])).toBe('Notifications, 2 non lues');
    expect(libelleCloche('fr', [{ lue: false }])).toBe('Notifications, 1 non lue');
    expect(libelleCloche('en', [{ lue: false }])).toBe('Notifications, 1 unread');
    expect(libelleCloche('fr', [{ lue: true }])).toBe('Notifications');
    expect(libelleCloche('fr', null)).toBe('Notifications');
  });

  test('une alerte non lue le dit, une alerte lue non', () => {
    expect(libelleAlerte('fr', { titre: 'Report', message: 'Salle B2.', lue: false })).toBe('Non lue. Report. Salle B2.');
    expect(libelleAlerte('fr', { titre: 'Report', message: 'Salle B2.', lue: true })).toBe('Report. Salle B2.');
  });
});

describe('Planning (G4-3, G4-4, G4-6, G4-8)', () => {
  test('les vues et « Aujourd’hui » font au moins 44 px de haut', async () => {
    const BarreVues = require('../src/semaine/BarreVues').default;
    const rendu = await monter(BarreVues, { vue: 'grille', choisirVue: () => {}, libelle: 'Semaine du 7', actuel: false, avancer: () => {}, revenir: () => {} });
    const onglets = parRole(rendu, 'tab');
    // Semaine et Mois (lot 13n)
    expect(onglets).toHaveLength(2);
    for (const o of onglets) expect(hautMinimal(zone(o).props.className)).toBeGreaterThanOrEqual(44);
    const bouton = parRole(rendu, 'button').find((b) => b.findAll((n) => n.type === 'Text').length);
    expect(hautMinimal(zone(bouton).props.className)).toBeGreaterThanOrEqual(44);
  });

  test('une case du mois fait 44 px de large à 320 px', () => {
    expect(largeurCase(320)).toBeGreaterThanOrEqual(44);
    expect(lire('semaine', 'VueMois.jsx')).toMatch(/marginHorizontal: MARGE_CALENDRIER/);
  });

  test('aucun texte sous 11 px dans le Planning, et les noms des jours en casse normale', () => {
    for (const f of ['VueMois.jsx', 'GrilleSemaine.jsx']) {
      for (const [, n] of lire('semaine', f).matchAll(/text-\[(\d+)px\]/g)) expect(Number(n)).toBeGreaterThanOrEqual(11);
      expect(lire('semaine', f)).not.toMatch(/uppercase/);
    }
  });
});

test('« Tout voir » des annonces fait 44 px de haut (G3-5)', () => {
  const ligne = lire('accueil', 'BlocAVenir.jsx').split('\n').find((l) => l.includes('accessibilityRole="link"'));
  expect(hautMinimal(ligne)).toBeGreaterThanOrEqual(44);
});

test('un support déjà sur le téléphone le dit, à l’écran et au lecteur d’écran (G5-3)', async () => {
  const { LigneSupport } = require('../src/cours/lignesTravail');
  const { textesCours } = require('../src/cours/textes');
  const ligne = (id) => monter(LigneSupport, { support: { id_support: id, titre: `Support ${id}`, type: 'document', type_mime: 'application/pdf', taille: 1 }, tx: textesCours('fr'), onPress: () => {} });
  const rendu = await ligne(1);
  expect(parEtiquette(rendu, 'Support 1, PDF, 2,4 Mo, Sur le téléphone')).toHaveLength(1);
  expect(texteEcrit(rendu)).toContain('Sur le téléphone');
  expect(parEtiquette(await ligne(2), 'Support 2, PDF, 2,4 Mo')).toHaveLength(1);
  expect(texteEcrit(rendu)).not.toContain('✓');
});

test('question à curseur : « Diminuer » et « Augmenter » (G5-9)', async () => {
  const rendu = await monter(require('../src/app/devoir/[id]').default);
  for (const nom of ['Diminuer', 'Augmenter']) expect(parEtiquette(rendu, nom).length).toBeGreaterThan(0);
  expect(lire('app', 'devoir', '[id].jsx')).not.toMatch(/accessibilityLabel="/);
});

describe('onglets de filtre (G5-12, G8-5)', () => {
  test('bibliothèque : une liste d’onglets, des onglets de 44 px', () => {
    const source = lire('app', 'bibliotheque.jsx');
    expect(source).toMatch(/accessibilityRole="tablist"/);
    const onglet = source.slice(source.indexOf('accessibilityRole="tab"'));
    expect(onglet).toMatch(/^[^>]*accessibilityState=\{\{ selected: actif \}\}/);
    expect(hautMinimal(onglet.slice(0, onglet.indexOf('<Text')))).toBeGreaterThanOrEqual(42);
  });

  // Un filtre s'ouvre en liste déroulante (demande du chef, 28 déc.) ; les onglets restent aux vues d'un écran
  test('questions, étudiant et prof : une liste déroulante de 44 px au moins, plus aucun onglet', () => {
    for (const chemin of [['app', 'questions', '[classe]', 'index.jsx'], ['enseignant', 'questions', 'PartieQuestions.jsx']]) {
      const source = lire(...chemin);
      expect(source).toContain('<ListeChoix ');
      expect(/accessibilityRole="tab/.test(source)).toBe(false);
    }
    const champ = lire('ui', 'ChampListe.jsx');
    expect(hautMinimal(champ.slice(champ.indexOf('<Appui'), champ.indexOf('<Text', champ.indexOf('<Appui'))))).toBeGreaterThanOrEqual(42);
  });
});

test('le bouton qui vide la recherche d’offres dit ce qu’il fait (G9-3)', () => {
  const ligne = lire('app', 'stage', 'offres', 'index.jsx').split('\n').find((l) => l.includes("setRecherche('')"));
  expect(ligne).toContain("t('app.bibliotheque.effacer')");
});

describe('retour de stage (G9-13, G9-14)', () => {
  const Partager = () => require('../src/app/stage/partager').default;

  test('la note est un groupe de choix : une étoile choisie se lit', async () => {
    const rendu = await monter(Partager());
    expect(parRole(rendu, 'adjustable')).toEqual([]);
    const coches = () => parRole(rendu, 'radio').map((r) => r.props.accessibilityState.checked);
    expect(coches()).toEqual([false, false, false, false, false]);
    const { act } = require('react-test-renderer');
    await act(async () => { rendu.root.findAll((n) => n.props.accessibilityLabel === '4 sur 5' && n.props.onPress)[0].props.onPress(); });
    expect(coches()).toEqual([false, false, false, true, false]);
  });

  test('chaque interrupteur a un nom', async () => {
    const { Switch } = require('react-native');
    const rendu = await monter(Partager());
    expect(rendu.root.findAllByType(Switch).map((s) => s.props.accessibilityLabel)).toEqual(['Stage rémunéré', expect.stringMatching(/\S/)]);
  });
});

test('fiche d’ancien : filière et situation sont des choix uniques, chacun dans sa liste (G9-22 ; essai du 28 déc.)', async () => {
  const { act } = require('react-test-renderer');
  const rendu = await monter(require('../src/app/stage/anciens/saisie').default);
  expect(parRole(rendu, 'radiogroup')).toEqual([]);
  let lus = 0;
  for (const libelle of ['Filière', 'Situation']) {
    const champ = rendu.root.findAll((n) => typeof n.props.onPress === 'function' && n.props.accessibilityLabel?.startsWith(`${libelle}, liste de choix`))[0];
    await act(async () => { champ.props.onPress(); });
    expect(parRole(rendu, 'radiogroup').map((g) => g.props.accessibilityLabel)).toEqual([libelle]);
    const radios = parRole(rendu, 'radio');
    lus += radios.length;
    for (const r of radios) expect(typeof r.props.accessibilityState.selected).toBe('boolean');
    await act(async () => { rendu.root.findAll((n) => typeof n.props.onPress === 'function' && n.props.accessibilityLabel === 'Fermer')[0].props.onPress(); });
  }
  expect(lus).toBeGreaterThan(3);
});

test('chaque groupe du Compte a son titre, lu comme un titre (G10-7)', () => {
  const compte = lire('app', '(onglets)', 'compte.jsx') + lire('compte', 'GroupeAlertes.jsx');
  expect(compte).toMatch(/accessibilityRole="header">\{t\('app\.tableau\.alertes'\)\}/);
  // Langue et apparence tiennent en une ligne chacune depuis le 28 déc., sous un seul titre
  expect(lire('compte', 'GroupeReglages.jsx')).toMatch(/accessibilityRole="header">\{textes\.reglages\}/);
  for (const [dossier, f] of [['compte', 'GroupeCarriere.jsx'], ['compte', 'GroupeSurLeWeb.jsx']]) expect(lire(dossier, f)).toMatch(/accessibilityRole="header"/);
});
