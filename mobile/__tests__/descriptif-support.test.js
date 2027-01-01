// Rôle : le descriptif d'un support lu par l'étudiant (COU-21, avenant 1) : bloc de la séance, « Travaux et devoirs » et Flux ; le poids reste écrit ; sans descriptif, rien ne change.
import { doublerEcrans, parRole } from '../aides-test/ecrans';

const routeur = {};
const { monter } = doublerEcrans(jest, { routeur, parametres: {} });
jest.doMock('../src/documents/fichiers', () => ({ dejaTelecharge: () => null, formatDe: () => ({ format: 'PDF' }), formatTaille: (o) => (o ? `${Math.round(o / 1024)} Ko` : '') }));
jest.doMock('../src/cours/ouvrirSupport', () => ({ ouvrirSupport: jest.fn(() => Promise.resolve()) }));
let mockEspace = null;
jest.doMock('../src/api/donnees', () => ({ chargerEspaceCours: jest.fn(() => Promise.resolve(mockEspace)) }));


const BlocSupports = require('../src/seance/BlocSupports').default;
const OngletFlux = require('../src/cours/OngletFlux').default;
const { LigneSupport } = require('../src/cours/lignesTravail');
const { textesCours } = require('../src/cours/textes');

const PHRASE = 'À lire avant la séance de lundi.';
const support = (id, titre, plus) => ({ id_support: id, type: 'document', titre, type_mime: 'application/pdf', taille: 2048, createdAt: `2026-12-1${id}T10:00:00Z`, ...plus });
const AVEC = support(2, 'Chapitre 2', { description: PHRASE });
const SANS = support(1, 'Chapitre 1', { description: null });
const tx = textesCours('fr');
const lus = (rendu) => parRole(rendu, 'button').map((n) => n.props.accessibilityLabel);

test('le bloc « Supports » d’une séance : le type et le poids, puis le descriptif', async () => {
  mockEspace = { sections: [{ id_section: 1, supports: [AVEC, SANS] }] };
  const rendu = await monter(BlocSupports, { classe: { idCours: 2, idGroupe: 4 }, nomCours: 'Cours', code: 'C' });
  expect(lus(rendu)).toEqual(expect.arrayContaining([`Chapitre 2, PDF, 2 Ko, ${PHRASE}`, 'Chapitre 1, PDF, 2 Ko']));
});

test('« Travaux et devoirs » : le descriptif sous le titre, avant le type et le poids', async () => {
  const Lignes = () => <>{[AVEC, SANS].map((s) => <LigneSupport key={s.id_support} support={s} quand="12 déc." tx={tx} onPress={() => {}} />)}</>;
  expect(lus(await monter(Lignes))).toEqual([`Chapitre 2, ${PHRASE}, PDF, 2 Ko, 12 déc.`, 'Chapitre 1, PDF, 2 Ko, 12 déc.']);
});

test('le Flux écrit le descriptif d’un support, jamais celui d’un devoir', async () => {
  const donnees = { espaces: [{ classe: { id_groupe: 4, nom_groupe: 'P' }, sections: [{ id_section: 1, supports: [AVEC, SANS] }] }], devoirs: [{ id: 9, titre: 'Rendu', rendu: true, donne_le: '2026-12-01T10:00:00Z', description: 'Consigne longue' }], annonces: [] };
  const rendu = await monter(OngletFlux, { cours: { classes: [] }, prochaine: null, enseignants: [], sondages: [], donnees, vuLe: null, tx, langue: 'fr', ouvrir: {}, rate: null });
  const lignes = lus(rendu);
  expect(lignes.find((l) => l.includes('Chapitre 2'))).toContain(PHRASE);
  expect(lignes.join()).not.toContain('Consigne longue');
});
