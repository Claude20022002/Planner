// Rôle : vérifier quels fichiers un lot de supports envoie, garde et efface selon la réponse.
import { BrouillonNonMasque, cleRefusDepot, reponsePerdue } from '../src/classes/depot';
import { ajouterFichiers, ajouterLien, corrigerLien, creerLot, executerLot, peutReprendre, toutDepose } from '../src/enseignant/supports/lotDepot';

jest.mock('../src/config', () => ({}));
jest.mock('../src/api/client', () => ({}));
jest.mock('../src/justificatifs/lecture', () => ({}));

const fichier = (nom) => ({ nom: nom + '.pdf', uri: nom });
const creer = () => ajouterFichiers(creerLot(), ['a', 'b', 'c'].map(fichier));
const reponse = { id_support: 12, id_section: 3, visible: true };
const refus = (statut, messageServeur, code) => Object.assign(new Error('Erreur'), { statut, messageServeur, code });
const etats = (lot) => lot.lignes.map((ligne) => ligne.etat);

const outils = () => ({
  deposer: jest.fn().mockResolvedValue(reponse),
  decrire: jest.fn().mockResolvedValue({}),
  relire: jest.fn(),
  liberer: jest.fn(),
  modifier: jest.fn(),
  publier: true,
  signal: new AbortController().signal,
});

test('le premier succès fixe la section et chaque copie confirmée est libérée avant la suivante', async () => {
  const o = outils();
  o.deposer.mockResolvedValueOnce(reponse).mockImplementationOnce(async (document, options) => {
    expect(o.liberer.mock.calls).toEqual([['a']]);
    options.surProgression(50);
    return reponse;
  });
  const fini = await executerLot(creer(), o);
  expect(etats(fini)).toEqual(['publie', 'publie', 'publie']);
  expect(o.deposer.mock.calls.map(([, cible]) => cible.idSection)).toEqual([null, 3, 3]);
  expect(o.modifier.mock.calls.some(([lot]) => lot.lignes[1].progression === 50)).toBe(true);
  expect(o.liberer.mock.calls).toEqual([['a'], ['b'], ['c']]);
  expect(o.relire).toHaveBeenCalledTimes(1);
});

test.each([400, 413, 415])('le refus %i libère seulement cette copie et laisse passer les suivantes', async (statut) => {
  const o = outils();
  o.deposer.mockRejectedValueOnce(refus(statut, 'Choisissez un autre fichier.'));
  const fini = await executerLot(creer(), o);
  expect(etats(fini)).toEqual(['refuse', 'publie', 'publie']);
  expect(fini.lignes[0]).toMatchObject({ message: 'Choisissez un autre fichier.', fichier: null });
  expect(o.deposer.mock.calls.map(([, cible]) => cible.idSection)).toEqual([null, null, 3]);
  expect(o.liberer.mock.calls).toEqual([['a'], ['b'], ['c']]);
});

test.each([
  [408, 'Connexion interrompue.', 'DELAI_LECTURE_DEPOT'],
  [429, 'Réessayez dans une heure.', undefined],
  [429, 'Réessayez dans une minute.', 'DEPOTS_EN_COURS'],
  [429, 'Attendez la fin du premier dépôt.', 'DEPOT_DEJA_EN_COURS'],
  [503, 'Stockage indisponible.', undefined],
])('le refus %i (%s) garde le fichier et conserve le message du serveur', async (statut, message, code) => {
  const o = outils();
  o.deposer.mockResolvedValueOnce(reponse).mockRejectedValueOnce(refus(statut, message, code));
  const pause = await executerLot(creer(), o);
  expect(etats(pause)).toEqual(['publie', 'attente', 'attente']);
  expect(pause.lignes[1]).toMatchObject({ message, fichier: fichier('b') });
  expect(o.liberer.mock.calls).toEqual([['a']]);
  expect(peutReprendre(pause)).toBe(true);
  const fini = await executerLot(pause, o);
  expect(etats(fini)).toEqual(['publie', 'publie', 'publie']);
  expect(o.deposer.mock.calls.map(([ligne]) => ligne.fichier.uri)).toEqual(['a', 'b', 'b', 'c']);
  expect(o.deposer.mock.calls[2][1].idSection).toBe(3);
});

test.each([
  refus(0, '', 'RESEAU'),
  refus(500),
  refus(502),
  refus(504),
  Object.assign(new Error('arret'), { name: 'AbortError' }),
])('le résultat incertain (%j) déclenche une relecture et ne repart jamais avec la reprise', async (erreur) => {
  const o = outils();
  o.deposer.mockRejectedValueOnce(erreur);
  o.relire.mockReturnValue({ sections: [{ id_section: 3, supports: [{ titre: 'a', id_support: 100 }] }] });
  const pause = await executerLot(creer(), o);
  expect(o.deposer).toHaveBeenCalledTimes(1);
  expect(o.relire).toHaveBeenCalledTimes(1);
  expect(o.liberer).not.toHaveBeenCalled();
  expect(etats(pause)).toEqual(['aVerifier', 'attente', 'attente']);
  expect(pause.lignes[0].fichier).toEqual(fichier('a'));
  const fini = await executerLot(pause, o);
  expect(o.deposer.mock.calls.map(([ligne]) => ligne.fichier.uri)).toEqual(['a', 'b', 'c']);
  expect(etats(fini)).toEqual(['aVerifier', 'publie', 'publie']);
});

test('un arrêt entre deux fichiers ne rend pas le suivant incertain', async () => {
  const abort = new AbortController();
  const o = { ...outils(), signal: abort.signal, laisserReagir: () => abort.abort() };
  const pause = await executerLot(creer(), o);
  expect(pause.pause).toBe('arretLot');
  expect(etats(pause)).toEqual(['publie', 'attente', 'attente']);
  expect(o.deposer).toHaveBeenCalledTimes(1);
});

test('le brouillon resté visible garde son identifiant, libère sa copie et suspend la reprise', async () => {
  const o = { ...outils(), publier: false };
  o.deposer.mockRejectedValueOnce(new BrouillonNonMasque(12, 3));
  const pause = await executerLot(creer(), o);
  expect(pause).toMatchObject({ section: 3, publier: false, etat: 'pause' });
  expect(pause.lignes[0]).toMatchObject({ idAMasquer: 12, etat: 'aVerifier', fichier: null });
  expect(o.liberer.mock.calls).toEqual([['a']]);
  expect(o.relire).toHaveBeenCalledTimes(1);
  expect(peutReprendre(pause)).toBe(false);
});

test('un succès sans identifiant laisse le résultat à vérifier', async () => {
  const o = outils();
  o.deposer.mockResolvedValueOnce(null);
  const pause = await executerLot(creer(), o);
  expect(etats(pause)).toEqual(['aVerifier', 'attente', 'attente']);
  expect(o.relire).toHaveBeenCalledTimes(1);
});

const LIEN = { titre: 'Animation', url: 'https://exemple.test/tris' };

test('un refus dit ce qui est à corriger, selon que c’est un fichier ou un lien', () => {
  expect(cleRefusDepot({ statut: 400 }, 'lien')).toBe('app.classes.lienInvalide');
  for (const statut of [400, 415]) expect(cleRefusDepot({ statut }, 'fichier')).toBe('app.classes.fichierRefuse');
  expect(cleRefusDepot({ statut: 413 }, 'fichier')).toBe('app.classes.tropLourd');
  expect(cleRefusDepot({ statut: 503 }, 'fichier')).toBe('app.classes.stockage');
  expect(cleRefusDepot({ statut: 403 }, 'lien')).toBe('app.classes.depotEchec');
  expect(cleRefusDepot({ statut: 502 }, 'fichier')).toBe('app.classes.depotNonConfirme');
  expect([503, 400].map((statut) => reponsePerdue({ statut }))).toEqual([false, false]);
});

test('un lot mêle fichiers et lien : chacun part à son tour, le descriptif suit le support reçu', async () => {
  const o = outils();
  const lot = ajouterLien(ajouterFichiers(creerLot(3, 'TD'), [fichier('a')]), LIEN);
  lot.lignes[1].description = 'À regarder avant jeudi.';
  o.deposer.mockResolvedValueOnce({ ...reponse, id_support: 20 }).mockResolvedValueOnce({ ...reponse, id_support: 21 });
  const fini = await executerLot(lot, o);
  expect(o.deposer.mock.calls.map(([ligne]) => ligne.lien ?? ligne.fichier.uri)).toEqual(['a', LIEN]);
  expect(o.decrire.mock.calls).toEqual([[21, 'À regarder avant jeudi.']]);
  expect(o.liberer.mock.calls).toEqual([['a']]);
  expect(toutDepose(fini)).toBe(true);
});

test('un descriptif perdu laisse le support déposé, ne bloque pas la suite et ne renvoie pas le fichier', async () => {
  const o = outils();
  const lot = creer();
  lot.lignes[0].description = 'Chapitre 1';
  o.decrire.mockRejectedValueOnce(refus(0, '', 'RESEAU'));
  const fini = await executerLot(lot, o);
  expect(etats(fini)).toEqual(['publie', 'publie', 'publie']);
  expect(fini.lignes[0]).toMatchObject({ idADecrire: 12, raison: 'descriptifEchoue', message: null, fichier: null });
  expect(o.deposer).toHaveBeenCalledTimes(3);
  expect(toutDepose(fini)).toBe(false);
  expect(peutReprendre(fini)).toBe(false);
});

test('un lien refusé se corrige et attend de nouveau son tour, sans renvoyer le reste', async () => {
  const o = outils();
  o.deposer.mockRejectedValueOnce(refus(400, 'Adresse invalide'));
  const fini = await executerLot(ajouterFichiers(ajouterLien(creerLot(3, 'TD'), LIEN), [fichier('a')]), o);
  expect(etats(fini)).toEqual(['refuse', 'publie']);
  const corrige = corrigerLien(fini, 0, { ...LIEN, url: 'https://exemple.test/bon' });
  expect(peutReprendre(corrige)).toBe(true);
  expect(toutDepose(await executerLot(corrige, o))).toBe(true);
  expect(o.deposer.mock.calls.map(([ligne]) => ligne.lien?.url ?? ligne.fichier.uri)).toEqual([LIEN.url, 'a', 'https://exemple.test/bon']);
});

test('un ajout après un retrait garde des clés distinctes ; un lot vide n’est jamais « déposé »', () => {
  const lot = creer();
  const reste = ajouterLien({ ...lot, lignes: lot.lignes.slice(0, 1) }, LIEN);
  expect(reste.lignes.map((l) => l.cle)).toEqual([0, 3]);
  expect(toutDepose({ ...creerLot(), etat: 'termine' })).toBe(false);
});
