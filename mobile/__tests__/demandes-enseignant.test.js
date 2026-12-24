// Rôle : dépôt enseignant, cache sans texte libre, impression et création fermée (MOB-23, lot 7a).
import { readFileSync } from 'fs';
import { join } from 'path';
import { configurerHorloge, oublierHorloge } from '../../shared/dates.js';
import { CODES_CATALOGUE_ENSEIGNANT } from '../../shared/catalogueDemandes.js';
import {
  CODES_ENSEIGNANT, cacheDossierEnseignant, cacheListeEnseignant, corpsDepotEnseignant, depotOuvert, documentRevoque,
  periodeRefusee, texteLibreRefuse, textesEnseignant,
} from '../src/documents/demandesEnseignant';

const HORLOGE = { fuseau: 'UTC', decalages: [{ depuis: '1970-01-01T00:00:00.000Z', minutes: 0 }] };
const MAINTENANT = new Date('2026-12-23T12:00:00Z');

afterEach(() => oublierHorloge());

test('des dates hors bornes sont refusées', () => {
  configurerHorloge(HORLOGE);
  expect(periodeRefusee('2026-12-23', '2026-12-23', MAINTENANT)).toBe('veille');
  expect(periodeRefusee('2025-01-01', '2026-12-22', MAINTENANT)).toBe('duree');
  expect(periodeRefusee('2026-12-01', '2026-12-22', MAINTENANT)).toBeNull();
});

test('un texte libre trop long est refusé', () => {
  expect(texteLibreRefuse('x'.repeat(301))).toBe('tropLong');
  expect(corpsDepotEnseignant({ code: 'demande_libre', texte: 'x'.repeat(301), reference: '11111111-1111-4111-8111-111111111111' })).toBeNull();
});

test('une relance reprend la même référence', () => {
  const reference = '11111111-1111-4111-8111-111111111111';
  const corps = corpsDepotEnseignant({ code: 'demande_libre', texte: 'Dossier interne', reference });
  expect(corps.reference_creation).toBe(reference);
  expect(corpsDepotEnseignant({ code: 'demande_libre', texte: 'Dossier interne', reference })).toEqual(corps);
});

test('la création fermée se lit sur le catalogue', () => {
  expect(depotOuvert({ creation_active: false })).toBe(false);
});

test('un document révoqué ne s’imprime pas', () => {
  expect(documentRevoque({ statut: 'revoque' })).toBe(true);
  expect(documentRevoque({ statut_document: 'revoque' })).toBe(true);
});

test('les textes existent en français et en anglais', () => {
  expect(textesEnseignant('fr').attestation).toBe('Attestation de travail');
  expect(textesEnseignant('en').attestation).toBe('Employment letter');
  expect(textesEnseignant('ar').attestation).toBe('شهادة عمل');
});

test('les codes du catalogue enseignant viennent de shared', () => {
  expect(CODES_ENSEIGNANT).toEqual([...CODES_CATALOGUE_ENSEIGNANT]);
  const source = readFileSync(join(__dirname, '../src/documents/demandesEnseignant.js'), 'utf8');
  expect(source).toMatch(/shared\/catalogueDemandes\.js/);
  expect(source).not.toMatch(/\['attestation_travail', 'demande_libre'\]/);
});

test('le cache du dossier enseignant ne garde ni texte libre ni motif', () => {
  const cache = cacheDossierEnseignant({
    id: 4, etat: 'bloquee', cree_le: '2026-12-01', code_catalogue: 'demande_libre',
    texte: 'Texte secret du dossier', motif_texte: 'Motif interne', motif_code: 'autre',
    etapes: [{ etat: 'bloquee', le: '2026-12-02', motif_texte: 'Motif interne' }],
  });
  expect(cache.texte).toBeUndefined();
  expect(cache.motif_texte).toBeUndefined();
  expect(JSON.stringify(cache)).not.toMatch(/Texte secret|Motif interne/);
  expect(cache.etapes).toEqual([{ etat: 'bloquee', le: '2026-12-02' }]);
  expect(cacheListeEnseignant([{ id: 4, etat: 'envoyee', texte: 'Libre' }])[0].texte).toBeUndefined();
});
