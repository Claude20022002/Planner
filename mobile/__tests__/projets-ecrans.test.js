// Rôle : écrans Projets (lot 13m) : liste vide, hors réseau avec et sans copie, « Voir plus », carte lue en une fois qui ouvre la fiche ; fiche sans encadrant ni pièce, jalons passés, pièce « Télécharger (poids) » sur données mobiles, projet retiré ; données fictives.
import { bouton, doublerEcrans, parEtiquette, texteEcrit } from '../aides-test/ecrans';

const routeur = {};
const mockReseau = { mode: 'auto' };
const { act, monter } = doublerEcrans(jest, { routeur, parametres: { id: '9' } });
jest.doMock('../src/projets/api', () => ({ chargerProjets: jest.fn(), chargerProjet: jest.fn() }));
jest.doMock('../src/projets/fichiers', () => ({
  copieFichierProjet: jest.fn(() => null),
  routeApercuProjet: (id, piece) => ({ pathname: '/apercu', params: { source: 'projet', id: String(id), rang: String(piece.rang) } }),
}));
jest.doMock('../src/apercu/reseau', () => ({ useModeTelechargement: () => mockReseau.mode }));

const api = require('../src/projets/api');
const Projets = require('../src/app/projets/index').default;
const Projet = require('../src/app/projet/[id]').default;

const CAPTEUR = {
  id: 9,
  titre: 'Capteur de température',
  rattachement: { type: 'cours', nom: 'Électronique numérique' },
  prochainJalon: { titre: 'Présenter le prototype', date: '2099-03-16' },
};
const ROBOT = { id: 8, titre: 'Robot suiveur', rattachement: { type: 'annuel', nom: 'Robotique' }, prochainJalon: null };
const page = (projets, suite = false, extra = {}) => ({ projets, page: 1, suite, garde: null, ...extra });
/** Le composant appuyable dont l'étiquette lue correspond */
const appuyable = (rendu, motif) => rendu.root.findAll((n) => typeof n.props.onPress === 'function' && motif.test(n.props.accessibilityLabel ?? ''))[0];
const horsLigne = Object.assign(new Error('réseau'), { statut: 0, code: 'RESEAU' });

beforeEach(() => {
  api.chargerProjets.mockReset();
  api.chargerProjet.mockReset();
  routeur.push.mockClear();
  mockReseau.mode = 'auto';
});

describe('liste', () => {
  test('vide : une phrase, sans carte', async () => {
    api.chargerProjets.mockResolvedValueOnce(page([]));
    expect(texteEcrit(await monter(Projets))).toContain('Les projets apparaîtront ici quand l’école en publiera pour vos groupes.');
  });

  test('une carte par projet, lue en une fois, qui ouvre la fiche', async () => {
    api.chargerProjets.mockResolvedValueOnce(page([CAPTEUR, ROBOT]));
    const rendu = await monter(Projets);
    expect(texteEcrit(rendu)).toContain('Projet annuel : Robotique');
    expect(texteEcrit(rendu)).toContain('Aucun jalon à venir');
    expect(texteEcrit(rendu)).toMatch(/Projets de vos cours .*Capteur de température.* Projets de l’année .*Robot suiveur/);
    const carte = parEtiquette(rendu, /^Capteur de température\. Électronique numérique\. Prochain jalon : Présenter le prototype, /);
    expect(carte).toHaveLength(1);
    await act(async () => appuyable(rendu, /^Capteur de température\. /).props.onPress());
    expect(routeur.push).toHaveBeenLastCalledWith('/projet/9');
  });

  test('« Voir plus » ajoute la page suivante', async () => {
    api.chargerProjets.mockResolvedValueOnce(page([CAPTEUR], true)).mockResolvedValueOnce({ projets: [ROBOT], page: 2, suite: false, garde: null });
    const rendu = await monter(Projets);
    await act(async () => bouton(rendu, 'Voir plus de projets').props.onPress());
    expect(api.chargerProjets).toHaveBeenLastCalledWith(2);
    expect(texteEcrit(rendu)).toContain('Robot suiveur');
    expect(texteEcrit(rendu)).not.toContain('Voir plus de projets');
  });

  test('hors réseau : la liste gardée avec son heure ; sans copie, le message hors connexion', async () => {
    api.chargerProjets.mockResolvedValueOnce(page([CAPTEUR], false, { garde: '2026-12-14T08:30:00' }));
    const gardee = texteEcrit(await monter(Projets));
    expect(gardee).toContain('Gardé sur ce téléphone, mis à jour à');
    expect(gardee).toContain('Capteur de température');

    api.chargerProjets.mockRejectedValueOnce(horsLigne);
    expect(texteEcrit(await monter(Projets))).toContain('Vous êtes hors connexion. Réessayez en ligne pour voir vos projets.');
  });
});

describe('fiche', () => {
  const FICHE = {
    id: 9,
    titre: 'Capteur de température',
    rattachement: { type: 'cours', nom: 'Électronique numérique' },
    description: 'Préparer un prototype.',
    encadrant: { nom: 'Martin', prenom: 'Léa' },
    jalons: [
      { id: 3, titre: 'Cahier des charges', date: '2000-01-10', consigne: 'Deux pages' },
      { id: 5, titre: 'Soutenance', date: '2099-05-20', consigne: '' },
    ],
    pieces: [{ rang: 1, nom: 'Consignes.pdf', type: 'application/pdf', taille: 2048 }],
  };

  test('titre, encadrant, description, jalons dans l’ordre, le passé le dit', async () => {
    api.chargerProjet.mockResolvedValueOnce({ projet: FICHE, garde: null });
    const rendu = await monter(Projet);
    expect(api.chargerProjet).toHaveBeenCalledWith('9');
    const texte = texteEcrit(rendu);
    expect(texte).toContain('Encadrant : Léa Martin');
    expect(texte).toContain('Préparer un prototype.');
    expect(texte.indexOf('Cahier des charges')).toBeLessThan(texte.indexOf('Soutenance'));
    expect(parEtiquette(rendu, /Cahier des charges\. Deux pages\. passé$/)).toHaveLength(1);
    expect(parEtiquette(rendu, /Soutenance$/)).toHaveLength(1);
  });

  test('sur données mobiles, la pièce non gardée dit « Télécharger (poids) » ; touchée, elle ouvre l’aperçu', async () => {
    mockReseau.mode = 'appui';
    api.chargerProjet.mockResolvedValueOnce({ projet: FICHE, garde: null });
    const rendu = await monter(Projet);
    const piece = parEtiquette(rendu, /^Consignes\.pdf, .*Télécharger \(2 Ko\)$/);
    expect(piece).toHaveLength(1);
    await act(async () => appuyable(rendu, /^Consignes\.pdf, /).props.onPress());
    expect(routeur.push).toHaveBeenLastCalledWith({ pathname: '/apercu', params: { source: 'projet', id: '9', rang: '1' } });
  });

  test('sans encadrant ni pièce ni jalon : seulement ce qui existe', async () => {
    api.chargerProjet.mockResolvedValueOnce({ projet: { ...FICHE, encadrant: null, jalons: [], pieces: [] }, garde: null });
    const texte = texteEcrit(await monter(Projet));
    expect(texte).not.toContain('Encadrant');
    expect(texte).not.toContain('Jalons');
    expect(texte).not.toContain('Pièces jointes');
  });

  test('un projet retiré dit qu’il n’est plus disponible', async () => {
    api.chargerProjet.mockResolvedValueOnce({ projet: null, garde: null });
    expect(texteEcrit(await monter(Projet))).toContain('Ce projet n’est plus disponible.');
  });
});
