// Rôle : la liste déroulante des filtres et des formulaires (essai du 28 déc.) : elle s'ouvre, montre le choix courant, choisit et se ferme ; dans un panneau de filtres, choisir ne ferme que la liste.
import { bouton, doublerEcrans, parRole, texteEcrit } from '../aides-test/ecrans';

const mockApi = { chargerAnciens: jest.fn(async () => ({ total: 4 })) };
jest.doMock('../src/api/donnees', () => mockApi);
const { act, monter } = doublerEcrans(jest, {});
const ListeChoix = require('../src/formulaire/ListeChoix').default;

const OPTIONS = [{ id: null, nom: 'Toutes' }, { id: 1, nom: 'Informatique' }, { id: 2, nom: 'Réseaux' }];
const toucher = async (rendu, libelle) => act(async () => { bouton(rendu, libelle).props.onPress(); });
/** Touche un choix de la liste ouverte, et non le champ qui montre la même valeur */
const prendre = async (rendu, nom) => act(async () => { rendu.root.findAll((n) => typeof n.props.onPress === 'function' && n.props.accessibilityRole === 'radio' && n.props.accessibilityLabel === nom)[0].props.onPress(); });
const choix = (rendu) => parRole(rendu, 'radio').map((r) => [r.props.accessibilityLabel, r.props.accessibilityState.selected]);

test('fermée, elle montre et dit la valeur ; ouverte, les choix, le courant coché ; choisir la ferme', async () => {
  const onChoisir = jest.fn();
  const rendu = await monter(ListeChoix, { libelle: 'Filière', options: OPTIONS, valeur: '1', onChoisir });
  expect(texteEcrit(rendu)).toContain('Informatique');
  expect(texteEcrit(rendu)).not.toContain('Réseaux');
  await toucher(rendu, 'Filière, liste de choix, Informatique');
  expect(choix(rendu)).toEqual([['Toutes', false], ['Informatique', true], ['Réseaux', false]]);
  await prendre(rendu, 'Réseaux');
  expect(onChoisir).toHaveBeenCalledTimes(1);
  expect(onChoisir).toHaveBeenCalledWith(2);
  expect(choix(rendu)).toEqual([]);
});

test('« Fermer » ne choisit rien ; un choix vide se lit et se choisit comme les autres', async () => {
  const onChoisir = jest.fn();
  const rendu = await monter(ListeChoix, { libelle: 'Filière', options: OPTIONS, valeur: '', onChoisir });
  await toucher(rendu, 'Filière, liste de choix, Toutes');
  await toucher(rendu, 'Fermer');
  expect(choix(rendu)).toEqual([]);
  expect(onChoisir).not.toHaveBeenCalled();
  await toucher(rendu, 'Filière, liste de choix, Toutes');
  await prendre(rendu, 'Toutes');
  expect(onChoisir).toHaveBeenCalledWith(null);
});

test('sans valeur, le champ invite à choisir ; son erreur est écrite et reliée à lui ; il donne sa place', async () => {
  const surPlace = jest.fn();
  const rendu = await monter(ListeChoix, { libelle: 'Cours', options: OPTIONS.slice(1), valeur: '', onChoisir: jest.fn(), erreur: 'Choisissez un cours.', surPlace });
  const champ = bouton(rendu, 'Cours, liste de choix, Choisir');
  expect(champ.props.accessibilityHint).toBe('Choisissez un cours.');
  expect(texteEcrit(rendu)).toContain('Choisissez un cours.');
  expect(rendu.root.findAll((n) => n.type === 'View' && n.props.onLayout === surPlace)).toHaveLength(1);
});

test('une longue liste défile et laisse voir l’écran derrière ; une courte ne défile pas', async () => {
  const longue = Array.from({ length: 40 }, (_, i) => ({ id: i, nom: `Filière ${i}` }));
  const rendu = await monter(ListeChoix, { libelle: 'Filière', options: longue, valeur: 0, onChoisir: jest.fn() });
  await toucher(rendu, 'Filière, liste de choix, Filière 0');
  const defilant = () => rendu.root.findAll((n) => typeof n.props.onContentSizeChange === 'function' && 'scrollEnabled' in n.props)[0];
  const mesurer = (contenu) => act(async () => {
    defilant().props.onLayout({ nativeEvent: { layout: { height: 500 } } });
    defilant().props.onContentSizeChange(320, contenu);
  });
  await mesurer(1920);
  expect(defilant().props.scrollEnabled).toBe(true);
  await mesurer(144);
  expect(defilant().props.scrollEnabled).toBe(false);
  expect(rendu.root.findAll((n) => n.type === 'View' && [n.props.style].flat(5).some((s) => s?.maxHeight === '88%'))).toHaveLength(1);
});

test('dans les filtres de l’annuaire, choisir une filière ferme la liste et garde le panneau ouvert', async () => {
  const FiltresAnciens = require('../src/stage/FiltresAnciens').default;
  const [fermer, appliquer] = [jest.fn(), jest.fn()];
  const rendu = await monter(FiltresAnciens, { filtres: { recherche: '', promotion: '', filiere: '', secteur: '' }, filieres: [{ id: 3, nom: 'Informatique' }], appliquer, fermer });
  await toucher(rendu, 'Filière, liste de choix, Toutes');
  await prendre(rendu, 'Informatique');
  expect(choix(rendu)).toEqual([]);
  expect(fermer).not.toHaveBeenCalled();
  expect(bouton(rendu, 'Filière, liste de choix, Informatique')).toBeTruthy();
});

test.each([
  ['offres', () => require('../src/stage/PanneauFiltres').default, { villes: ['Ville A'], niveaux: [], ville: null, niveau: null, periode: 'toutes', tri: 'recente', nombre: 2 }, 'Ville, liste de choix, Toutes les villes', 'Ville A', 'onVille', 'Ville A'],
  ['bibliothèque', () => require('../src/bibliotheque/PanneauFiltres').default, { filieres: [{ id: 3, nom: 'Informatique' }], type: null, idFiliere: null, nombre: 2 }, 'Filière, liste de choix, Toutes les filières', 'Informatique', 'onFiliere', 3],
])('filtres %s : des listes, dans le panneau ; un filtre à un seul choix reste caché', async (_nom, charger, props, champ, option, rappel, attendu) => {
  const rappels = Object.fromEntries(['onVille', 'onNiveau', 'onPeriode', 'onTri', 'onType', 'onFiliere', 'onEffacer', 'fermer'].map((c) => [c, jest.fn()]));
  const rendu = await monter(charger(), { visible: true, ...props, ...rappels });
  expect(choix(rendu)).toEqual([]);
  expect(texteEcrit(rendu)).not.toContain('Tous les niveaux');
  await toucher(rendu, champ);
  await prendre(rendu, option);
  expect(rappels[rappel]).toHaveBeenCalledWith(attendu);
  expect(rappels.fermer).not.toHaveBeenCalled();
});

test('la liste est dans le contenu du panneau : elle s’ouvre par-dessus lui, pas à côté', async () => {
  const Panneau = require('../src/bibliotheque/PanneauFiltres').default;
  const Feuille = require('../src/verre/Feuille').default;
  const rendu = await monter(Panneau, { visible: true, filieres: [], type: null, idFiliere: null, nombre: 0, fermer: jest.fn(), onType: jest.fn(), onFiliere: jest.fn(), onEffacer: jest.fn() });
  await toucher(rendu, 'Type, liste de choix, Tous les types');
  const feuilles = rendu.root.findAllByType(Feuille);
  expect(feuilles.map((f) => f.props.titre)).toEqual(['Filtres', 'Type']);
  // La recherche compte aussi le panneau lui-même
  expect(feuilles[0].findAllByType(Feuille)).toHaveLength(2);
});
