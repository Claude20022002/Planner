/**
 * Règles d’écran de Mon stage (STA-05) : formats par emplacement, préconditions, reprise du reçu
 * et clés de répétition du fil. Données fictives seulement.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
    MAX_REMISE, acceptes, cleClient, conditionDepot, erreurMonStage, mimeRemise, resoudreDepot,
} from './modeleMonStage.js';

const pdf = { name: 'Rapport.pdf', type: 'application/pdf', size: 12, arrayBuffer: async () => new Uint8Array([1, 2, 3]).buffer };
const pptx = { name: 'Soutenance.pptx', type: '', size: 20 };

test('le rapport n’accepte que le PDF, la présentation que le PPTX', () => {
    assert.equal(mimeRemise(pdf, 'rapport'), 'application/pdf');
    assert.equal(mimeRemise(pptx, 'presentation'), 'application/vnd.openxmlformats-officedocument.presentationml.presentation');
    assert.equal(mimeRemise(pdf, 'presentation'), null);
    assert.equal(mimeRemise(pptx, 'rapport'), null);
    assert.equal(acceptes('rapport'), '.pdf');
    assert.equal(acceptes('presentation'), '.pptx');
    assert.equal(MAX_REMISE, 20 * 1024 * 1024);
});

test('le premier dépôt envoie If-None-Match, le remplacement If-Match de la version lue', () => {
    assert.deepEqual(conditionDepot({ version: 0 }), { 'If-None-Match': '*' });
    assert.deepEqual(conditionDepot({ version: 2 }), { 'If-Match': '"2"' });
});

test('après une coupure, le reçu n’est confirmé que si l’empreinte du fichier relu correspond', async () => {
    const fichier = new File([new Uint8Array([37, 80, 68, 70])], 'Rapport.pdf', { type: 'application/pdf' });
    const empreinte = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', await fichier.arrayBuffer())),
        (octet) => octet.toString(16).padStart(2, '0')).join('');
    const avant = { version: 0 };
    const apres = { version: 1, canal: 'numerique', fichier: { taille: fichier.size, empreinte } };
    assert.equal(await resoudreDepot(avant, apres, fichier), true);
    assert.equal(await resoudreDepot(avant, { ...apres, version: 0 }, fichier), false);
    assert.equal(await resoudreDepot(avant, { ...apres, canal: 'papier' }, fichier), false);
});

test('la clé de répétition tient dans l’alphabet du contrat', () => {
    const cle = cleClient();
    assert.match(cle, /^[A-Za-z0-9._-]{8,64}$/);
});

test('un refus d’écran reprend le code du serveur, sinon le statut', () => {
    assert.equal(erreurMonStage({ status: 404 }, 'depot'), 'ficheAbsente');
    assert.equal(erreurMonStage({ status: 412 }, 'depot'), 'versionPerimee');
    assert.equal(erreurMonStage({ status: 409, code: 'REMISES_CLOSES' }, 'depot'), 'remisesCloses');
});
