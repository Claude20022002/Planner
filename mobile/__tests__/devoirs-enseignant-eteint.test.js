// Rôle : devoirs de l'enseignant interrupteur éteint (MOB-16, lot 5a ; réponse 3 du chef) : la page de la classe reste sans « Devoirs », les adresses qui les demandent y reviennent, la fiche d'un devoir renvoie à l'accueil, et rien n'est demandé au serveur.
import { doublerEcrans, texteEcrit } from '../aides-test/ecrans';

const routeur = {};
const parametres = {};
jest.doMock('../src/api/client', () => ({ planner: jest.fn(), ErreurApi: class extends Error {}, entetesAuthentifies: () => ({}), renouvelerJetons: jest.fn() }));
jest.doMock('../../shared/fonctions.js', () => ({ ...jest.requireActual('../../shared/fonctions.js'), DEVOIRS_FICHIER_ACTIFS: false }));
const { monter } = doublerEcrans(jest, { routeur, parametres });

const client = require('../src/api/client');
const UneClasse = require('../src/app/classes/[classe]/index').default;
const DevoirsClasse = require('../src/app/classes/[classe]/devoirs').default;
const DonnerDevoir = require('../src/app/classes/[classe]/donner-devoir').default;
const FicheDevoir = require('../src/app/classe-enseignant/devoir/[id]').default;
const { fr } = require('../src/enseignant/devoirs/textes');

beforeEach(() => {
  client.planner.mockReset();
  client.planner.mockImplementation((chemin) => {
    if (chemin.endsWith('/supports')) return Promise.resolve({ classe: { nom_cours: 'Réseaux', nom_groupe: 'TD1' }, sections: [] });
    if (chemin.endsWith('/eleves')) return Promise.resolve({ etudiants: [] });
    return Promise.resolve([]);
  });
});

test('pas de ligne « Devoirs », même demandée par l’adresse, et aucun appel aux devoirs', async () => {
  Object.assign(parametres, { classe: '3-10', partie: 'devoirs' });
  const rendu = await monter(UneClasse);
  expect(texteEcrit(rendu)).toContain('Supports');
  expect(texteEcrit(rendu)).not.toContain(fr.devoirsEnseignant.partie);
  for (const Ecran of [DevoirsClasse, DonnerDevoir]) {
    const ecran = await monter(Ecran);
    expect(ecran.root.findAll((n) => n.props.href)[0].props.href).toBe('/classes/3-10');
  }
  expect(client.planner.mock.calls.some(([c]) => String(c).startsWith('/devoirs'))).toBe(false);
});

test('la fiche d’un devoir ne s’ouvre pas', async () => {
  Object.assign(parametres, { id: '77' });
  const rendu = await monter(FicheDevoir);
  expect(rendu.toJSON()).toBeNull();
  expect(client.planner).not.toHaveBeenCalled();
});
