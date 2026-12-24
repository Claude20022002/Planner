/**
 * Issue de publication d'une séance créée (EDT-09 E9) : l'aide lit `publication`,
 * construit l'adresse du mois, et la page des séances appelle cette aide.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dossier = dirname(fileURLToPath(import.meta.url));

test('echec demande l\'alerte ; faite, sans_objet et un champ absent ne la demandent pas', async () => {
    const { demandeAlerteEchec } = await import('./publicationCreation.js');
    assert.equal(demandeAlerteEchec('echec'), true);
    assert.equal(demandeAlerteEchec('faite'), false);
    assert.equal(demandeAlerteEchec('sans_objet'), false);
    assert.equal(demandeAlerteEchec(undefined), false);
    assert.equal(demandeAlerteEchec(null), false);
});

test('l\'adresse du mois reprend date_seance et id_groupe ; sans groupe, le lien n\'a pas de groupe', async () => {
    const { adresseMois } = await import('./publicationCreation.js');
    assert.equal(
        adresseMois('2026-03-15', 12),
        '/emploi-du-temps/mensuel?mois=2026-03&groupe=12',
    );
    assert.equal(
        adresseMois('2026-03-15T08:00:00', 12),
        '/emploi-du-temps/mensuel?mois=2026-03&groupe=12',
    );
    assert.equal(
        adresseMois('2026-03-15', null),
        '/emploi-du-temps/mensuel?mois=2026-03',
    );
    assert.equal(
        adresseMois('2026-03-15', ''),
        '/emploi-du-temps/mensuel?mois=2026-03',
    );
});

test('la page des séances appelle l\'aide et rend AlertePublicationEchec', () => {
    const source = readFileSync(join(dossier, '../../pages/gestion/Affectations.jsx'), 'utf8');
    assert.match(source, /publicationCreation/);
    assert.match(source, /AlertePublicationEchec/);
});

test('les dictionnaires de l\'alerte portent les mêmes clés en français, anglais et arabe', async () => {
    const fr = (await import('../../i18n/publicationSeance.fr.js')).default;
    const en = (await import('../../i18n/publicationSeance.en.js')).default;
    const ar = (await import('../../i18n/publicationSeance.ar.js')).default;
    const cles = (objet) => Object.keys(objet).sort();
    assert.deepEqual(cles(en), cles(fr));
    assert.deepEqual(cles(ar), cles(fr));
    for (const dico of [fr, en, ar]) {
        for (const valeur of Object.values(dico)) {
            assert.equal(typeof valeur, 'string');
            assert.ok(valeur.trim().length > 0);
        }
    }
    assert.match(fr.echec, /n'a pas pu être mis à jour/);
    assert.match(en.echec, /could not be updated/);
    assert.match(ar.echec, /تعذّر تحديث جدول الحصص المنشور/);
});
