/**
 * Compléments de la version C : tuile, motif, hors connexion.
 * L'envoi lui-même est couvert par les tests du socle (main).
 */
jest.mock('../src/justificatifs/api', () => ({ lireAbsences: jest.fn() }));

const { ErreurApi } = require('../src/api/client');
const { lireAbsences } = require('../src/justificatifs/api');
const { SEANCES_MAX, TAILLE_MAX_OCTETS } = require('../src/justificatifs/regles');
const { rubriquesEtudesVisibles } = require('../src/navigation/rubriques');
const {
  envoiBloque, motifAffiche, reseauCoupe, sonderAbsences, supplementJustificatifs,
} = require('../src/etudes/justificatifsC');

beforeEach(() => {
  lireAbsences.mockReset();
});

test('le motif ne s’affiche que pour une absence refusée', () => {
  expect(motifAffiche({ etat: 'refusee', motif_refus: 'Illisible' })).toBe('Illisible');
  expect(motifAffiche({ etat: 'en_attente', motif_refus: 'Illisible' })).toBe('');
  expect(motifAffiche({ etat: 'refusee' })).toBe('');
});

test('hors connexion, l’envoi est bloqué avant le choix et le fichier', () => {
  expect(reseauCoupe({ isConnected: false, isInternetReachable: true })).toBe(true);
  expect(reseauCoupe({ isConnected: true, isInternetReachable: false })).toBe(true);
  expect(reseauCoupe({ isConnected: true, isInternetReachable: true })).toBe(false);
  const fichier = { uri: 'file:///cache/a.pdf', octets: 100 };
  expect(envoiBloque({ ids: [1], fichier, coupe: true })).toBe('horsLigne');
});

test('sans réseau coupé : trop d’absences, aucune, pas de fichier, fichier trop lourd', () => {
  const trop = Array.from({ length: SEANCES_MAX + 1 }, (_, i) => i + 1);
  expect(envoiBloque({ ids: trop, fichier: { uri: 'a', octets: 1 }, coupe: false })).toBe('plafond');
  expect(envoiBloque({ ids: [], fichier: { uri: 'a', octets: 1 }, coupe: false })).toBe('choix');
  expect(envoiBloque({ ids: [1], fichier: null, coupe: false })).toBe('fichier');
  expect(envoiBloque({ ids: [1], fichier: { uri: 'a', octets: TAILLE_MAX_OCTETS + 1 }, coupe: false })).toBe('taille');
  expect(envoiBloque({ ids: [1], fichier: { uri: 'a', octets: TAILLE_MAX_OCTETS }, coupe: false })).toBe(null);
});

test('la tuile disparaît seulement si le serveur répond 404 sans code, et la sonde n’est pas rejouée', async () => {
  lireAbsences.mockResolvedValueOnce([]);
  expect(await sonderAbsences()).toBe(true);
  expect(lireAbsences).toHaveBeenCalledTimes(1);

  lireAbsences.mockRejectedValueOnce(new ErreurApi(404, 'absente'));
  expect(await sonderAbsences()).toBe(false);
  expect(lireAbsences).toHaveBeenCalledTimes(2);

  lireAbsences.mockRejectedValueOnce(new ErreurApi(404, 'autre', 'AUTRE'));
  expect(await sonderAbsences()).toBe(true);

  expect(rubriquesEtudesVisibles(false).some((r) => r.cle === 'absences')).toBe(false);
  expect(rubriquesEtudesVisibles(true).some((r) => r.cle === 'absences')).toBe(true);
});

test('les phrases propres à C existent en français et en anglais', () => {
  for (const langue of ['fr', 'en']) {
    const plus = supplementJustificatifs(langue);
    expect(plus.titre).toBeTruthy();
    expect(plus.parCours).toBeTruthy();
    expect(plus.parSemaine).toBeTruthy();
    expect(plus.listeHorsLigne).toBeTruthy();
  }
  expect(supplementJustificatifs('en').parCours).not.toBe(supplementJustificatifs('fr').parCours);
});
