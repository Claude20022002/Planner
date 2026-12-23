// Régression MOB-23 lot 7a : dates, texte libre, référence, création fermée, impression, langues.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { configurerHorloge, oublierHorloge } from '../../../../shared/dates.js';
import {
  LIBELLES_IMPRESSION, corpsDepotEnseignant, depotOuvert, impressionPermise, langueDocument,
  periodeRefusee, referenceCreation, texteLibreRefuse,
} from './reglesEnseignant.js';

const HORLOGE = { fuseau: 'UTC', decalages: [{ depuis: '1970-01-01T00:00:00.000Z', minutes: 0 }] };
const MAINTENANT = new Date('2026-12-23T12:00:00Z');

test('des dates hors bornes sont refusées', () => {
  configurerHorloge(HORLOGE);
  assert.equal(periodeRefusee('2026-12-23', '2026-12-23', MAINTENANT), 'veille');
  assert.equal(periodeRefusee('2025-01-01', '2026-12-22', MAINTENANT), 'duree');
  assert.equal(periodeRefusee('2026-12-10', '2026-12-01', MAINTENANT), 'ordre');
  assert.equal(periodeRefusee('2026-12-01', '2026-12-22', MAINTENANT), null);
  oublierHorloge();
});

test('un texte libre trop long est refusé', () => {
  assert.equal(texteLibreRefuse('a'.repeat(301)), 'tropLong');
  assert.equal(texteLibreRefuse('   '), 'vide');
  assert.equal(texteLibreRefuse('Attestation pour un dossier de visa'), null);
});

test('une relance reprend la même référence de création', () => {
  const reference = referenceCreation();
  const premier = corpsDepotEnseignant({
    code: 'demande_libre', texte: 'Besoin d’une attestation interne', reference, maintenant: MAINTENANT,
  });
  const relance = corpsDepotEnseignant({
    code: 'demande_libre', texte: 'Besoin d’une attestation interne', reference, maintenant: MAINTENANT,
  });
  assert.equal(premier.reference_creation, reference);
  assert.deepEqual(relance, premier);
});

test('la création fermée laisse le suivi ouvert', () => {
  assert.equal(depotOuvert({ creation_active: false }), false);
  assert.equal(depotOuvert({ creation_active: true }), true);
});

test('l’impression est refusée pour un document révoqué', () => {
  assert.equal(impressionPermise({ code: 'ABCD-EFGH-JKLM', statut: 'revoque' }), false);
  assert.equal(impressionPermise({ code: 'ABCD-EFGH-JKLM', statut: 'delivre' }), true);
});

test('les libellés d’impression existent en français et en anglais', () => {
  assert.equal(langueDocument('en'), 'en');
  assert.equal(LIBELLES_IMPRESSION.fr.code, 'Code de vérification');
  assert.equal(LIBELLES_IMPRESSION.en.code, 'Verification code');
  const source = readFileSync(new URL('../DocumentsPdf.jsx', import.meta.url), 'utf8');
  assert.match(source, /bdi dir="ltr"/);
  assert.match(source, /unicode-bidi: isolate/);
  assert.match(source, /DOCUMENT_REVOQUE/);
  assert.match(source, /libelles.langue/);
});
