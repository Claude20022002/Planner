/** Vérifie la liste « Déjà pris en compte » : sorte de chaque règle, nom et phrase, raison d'une règle sans effet. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { nomDeRegle, phraseDeRegle, raisonDe, sorteDeRegle } from './regles.js';
import { traduction } from './traductionDeTest.js';

const listes = { idsReglables: new Set(['HOR.REGLE.TROUS']), idsReglages: new Set(['HOR.REGLE.MAX_H_JOUR_GROUPE']) };

test('cinq sortes : fixée, réglable, valeur, enseignant (champ modifiable), aucune', () => {
    assert.equal(sorteDeRegle({ id: 'SAL.REGLE.CONFLIT', verrouillee: true, modifiable: 'non' }, listes), 'fixee');
    assert.equal(sorteDeRegle({ id: 'HOR.REGLE.TROUS', verrouillee: false, modifiable: 'etablissement' }, listes), 'reglable');
    assert.equal(sorteDeRegle({ id: 'HOR.REGLE.MAX_H_JOUR_GROUPE', verrouillee: false, modifiable: 'etablissement' }, listes), 'valeur');
    assert.equal(sorteDeRegle({ id: 'PRF.ENS.CRENEAUX_PREFERES', verrouillee: false, modifiable: 'personne' }, listes), 'enseignant');
    assert.equal(sorteDeRegle({ id: 'X.Y.Z', verrouillee: false, modifiable: 'etablissement' }, listes), 'aucune');
});

test('nom et phrase : texte du site, sinon celui du serveur', async () => {
    const t = await traduction('en');
    assert.equal(nomDeRegle({ id: 'GRP.REGLE.CONFLIT', nom: 'Une classe n’a qu’un cours à la fois' }, t), 'One session at a time per group');
    assert.equal(nomDeRegle({ id: 'NOUVELLE.REGLE', nom: 'Règle nouvelle' }, t), 'Règle nouvelle');
    assert.equal(phraseDeRegle({ id: 'HOR.REGLE.TROUS' }, t), 'No empty slot between two sessions of a group; the lunch break does not count.');
});

test('raison : aucune valeur, une condition sur les campus, la modalité, rien pour une règle active', async () => {
    const fr = await traduction('fr');
    const en = await traduction('en');
    assert.equal(raisonDe({ etat: 'sans_effet', raison_code: 'aucune_valeur', conditions: [] }, en), 'No value is entered.');
    const campus = { etat: 'sans_effet', raison_code: 'condition_non_remplie', conditions: [{ parametre: 'ETA.TAILLE.CAMPUS', op: '>=', attendu: 2, actuelle: 1 }] };
    assert.equal(raisonDe(campus, fr), 'Ne s’applique que si nombre de campus : au moins 2 ; votre école : 1.');
    assert.equal(raisonDe(campus, en), 'Only applies if number of campuses: at least 2; your school: 1.');
    const modalite = { etat: 'sans_effet', raison_code: 'condition_non_remplie', conditions: [{ parametre: 'MAT.VOL.MODALITE', op: '=', attendu: 'distanciel', actuelle: 'presentiel' }] };
    assert.equal(raisonDe(modalite, fr), 'Ne s’applique que si modalité des séances : à distance ; votre école : en présentiel.');
    assert.equal(raisonDe({ etat: 'active', raison_code: null }, fr), null);
});

test('raison inconnue : la phrase du serveur', async () => {
    const t = await traduction('en');
    assert.equal(raisonDe({ etat: 'sans_effet', raison_code: 'autre', raison: 'Phrase du serveur.' }, t), 'Phrase du serveur.');
});
