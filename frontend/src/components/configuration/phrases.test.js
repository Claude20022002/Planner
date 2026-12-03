/**
 * Vérifie la phrase des contraintes composée par le site (ADM-02, réponse 6) : en français, mot pour mot
 * celle du serveur (exemples recopiés de backend/tests/utils/contraintesDeclarees.test.js, « MOT-13a :
 * les phrases ») ; en anglais, la même phrase traduite.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { composerPhrase, heure, nomsDesCibles } from './phrases.js';
import { traduction } from './traductionDeTest.js';

const noms = new Map([['groupe:1', '6e A'], ['groupe:2', '6e B'], ['matiere:5', 'Mathématiques'], ['matiere:6', 'Espagnol'], ['matiere:7', 'Allemand'], ['salle:3', 'B12'], ['enseignant:9', 'Mme Martin']]);
const plage = (cibles, jours, debut, fin) => ({ gabarit: 'plage_interdite', cibles, parametres: { jours, debut, fin } });

// [contrainte, phrase du serveur (recopiée), phrase anglaise]
const CAS = [
    [plage([{ type: 'groupe', id: 1 }], ['mercredi'], '12:00', '18:00'), 'Pas de cours pour le groupe 6e A le mercredi, de 12 h à 18 h.', 'No sessions for group 6e A on Wednesday, from 12:00 to 18:00.'],
    [
        { gabarit: 'plage_a_eviter', cibles: [{ type: 'ecole', id: null }], parametres: { jours: ['vendredi', 'samedi'], debut: '16:30', fin: '19:00' } },
        'Éviter les cours pour toute l\'école le vendredi et le samedi, de 16 h 30 à 19 h.',
        'Avoid sessions for the whole school on Friday and Saturday, from 16:30 to 19:00.',
    ],
    [
        { gabarit: 'moment_de_la_journee', cibles: [{ type: 'matiere', id: 5 }, { type: 'groupe', id: 1 }, { type: 'groupe', id: 2 }], parametres: { moment: 'matin' } },
        'Les cours de Mathématiques pour les groupes 6e A et 6e B : plutôt le matin.',
        'Mathématiques sessions for groups 6e A and 6e B: preferably in the morning.',
    ],
    [{ gabarit: 'plafond_par_jour', cibles: [{ type: 'enseignant', id: 9 }], parametres: { quoi: 'seances_a_la_suite', seuil: 1 } }, 'Pas plus de 1 séance à la suite par jour pour Mme Martin.', 'No more than 1 session in a row per day for Mme Martin.'],
    [{ gabarit: 'plafond_par_jour', cibles: [{ type: 'groupe', id: 1 }], parametres: { quoi: 'heures', seuil: 6 } }, 'Pas plus de 6 heures de cours par jour pour le groupe 6e A.', 'No more than 6 hours of sessions per day for group 6e A.'],
    [{ gabarit: 'repartition', cibles: [{ type: 'matiere', id: 5 }], parametres: { ecart_jours: 2 } }, 'Les cours de Mathématiques : au moins 2 jours d\'écart entre deux séances.', 'Mathématiques sessions: at least 2 days between two sessions.'],
    [
        { gabarit: 'ensemble_ou_separe', cibles: [{ type: 'groupe', id: 1 }], parametres: { matieres_a: [6], matieres_b: [7], relation: 'en_meme_temps' } },
        'Espagnol et Allemand en même temps pour le groupe 6e A.',
        'Espagnol and Allemand at the same time for group 6e A.',
    ],
    [plage([{ type: 'salle', id: 3 }], ['lundi'], '08:00', '10:00'), 'Pas de cours pour la salle B12 le lundi, de 8 h à 10 h.', 'No sessions for room B12 on Monday, from 8:00 to 10:00.'],
];

test('en français : chaque exemple du serveur, mot pour mot', async () => {
    const t = await traduction('fr');
    for (const [c, attendu] of CAS) assert.equal(composerPhrase(c, { noms, t, langue: 'fr' }), attendu);
});

test('en anglais : la même phrase traduite', async () => {
    const t = await traduction('en');
    for (const [c, , attendu] of CAS) assert.equal(composerPhrase(c, { noms, t, langue: 'en' }), attendu);
});

test('pluriels et variantes : un jour d’écart, plusieurs séances, jamais le même jour pour toute l’école', async () => {
    const t = await traduction('fr');
    const o = { noms, t, langue: 'fr' };
    assert.equal(composerPhrase({ gabarit: 'repartition', cibles: [{ type: 'matiere', id: 6 }], parametres: { ecart_jours: 1 } }, o), 'Les cours de Espagnol : des séances sur des jours différents.');
    assert.equal(composerPhrase({ gabarit: 'plafond_par_jour', cibles: [{ type: 'groupe', id: 2 }], parametres: { quoi: 'seances', seuil: 3 } }, o), 'Pas plus de 3 séances par jour pour le groupe 6e B.');
    assert.equal(
        composerPhrase({ gabarit: 'ensemble_ou_separe', cibles: [{ type: 'ecole', id: null }], parametres: { matieres_a: [5], matieres_b: [6, 7], relation: 'jamais_le_meme_jour' } }, o),
        'Jamais Mathématiques et Espagnol et Allemand le même jour.'
    );
    const en = await traduction('en');
    assert.equal(composerPhrase({ gabarit: 'plafond_par_jour', cibles: [{ type: 'groupe', id: 2 }], parametres: { quoi: 'heures', seuil: 1 } }, { noms, t: en, langue: 'en' }), 'No more than 1 hour of sessions per day for group 6e B.');
});

test('noms tirés du référentiel : rythme par son libellé, enseignant par son prénom et son nom', async () => {
    const t = await traduction('fr');
    const tires = nomsDesCibles({ rythmes: ['initiale'], enseignants: [{ id_user: 4, user: { prenom: 'Leila', nom: 'Fassi' } }], groupes: [{ id_groupe: 8, nom_groupe: 'G1' }] }, t);
    assert.equal(composerPhrase(plage([{ type: 'rythme', id: 'initiale' }], ['jeudi'], '08:05', '09:00'), { noms: tires, t, langue: 'fr' }), 'Pas de cours pour le rythme « Formation initiale » le jeudi, de 8 h 05 à 9 h.');
    assert.equal(composerPhrase({ gabarit: 'plafond_par_jour', cibles: [{ type: 'enseignant', id: 4 }], parametres: { quoi: 'heures', seuil: 5 } }, { noms: tires, t, langue: 'fr' }), 'Pas plus de 5 heures de cours par jour pour Leila Fassi.');
});

test('une cible supprimée depuis, un modèle inconnu, des heures', async () => {
    const t = await traduction('fr');
    assert.equal(composerPhrase(plage([{ type: 'groupe', id: 12 }], ['lundi'], '08:00', '09:00'), { noms, t, langue: 'fr' }), 'Pas de cours pour le groupe n° 12 le lundi, de 8 h à 9 h.');
    assert.equal(composerPhrase({ gabarit: 'repartition', cibles: [{ type: 'matiere', id: 40 }], parametres: { ecart_jours: 1 } }, { noms, t, langue: 'fr' }), 'Les cours de matière n° 40 : des séances sur des jours différents.');
    assert.equal(composerPhrase({ gabarit: 'ordre', cibles: [] }, { noms, t, langue: 'fr' }), 'Contrainte d’un modèle inconnu.');
    const en = await traduction('en');
    assert.equal(heure('09:30', en), '9:30');
    assert.equal(heure('14:00', t), '14 h');
});
