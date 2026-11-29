/** Vérifie la contrainte de l'assistant : natures permises (cas du serveur), cibles, refus par champ, place, contradictions. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { ajusterNature, basculerEcole, contrainteVide, estComplete, naturesPossibles, pourLeServeur, poserCibles, refusParChamp, texteDeLaContradiction, texteDuManque } from './contraintes.js';
import { traduction } from './traductionDeTest.js';

const PLAFOND = { code: 'plafond_par_jour', natures: ['souhait', 'impossible'], champs: [{ cle: 'quoi', obligatoire: true }, { cle: 'seuil', obligatoire: true }] };
const ENSEMBLE = { code: 'ensemble_ou_separe', natures: ['souhait', 'impossible'], champs: [] };
const PLAGE = { code: 'plage_interdite', natures: ['impossible'], champs: [{ cle: 'jours', obligatoire: true }, { cle: 'debut', obligatoire: true }, { cle: 'fin', obligatoire: true }] };

test('natures permises : les cas de natureAdmise du serveur (contraintesDeclarees.test.js)', () => {
    assert.deepEqual(naturesPossibles(PLAFOND, { quoi: 'heures' }), ['souhait', 'impossible']);
    assert.deepEqual(naturesPossibles(PLAFOND, { quoi: 'seances' }), ['souhait']);
    assert.deepEqual(naturesPossibles(ENSEMBLE, { relation: 'en_meme_temps' }), ['souhait', 'impossible']);
    assert.deepEqual(naturesPossibles(ENSEMBLE, { relation: 'jamais_a_la_suite' }), ['souhait']);
    assert.deepEqual(naturesPossibles(PLAGE, {}), ['impossible']);
});

test('contrainte vide, nature ajustée quand les champs changent', () => {
    assert.deepEqual(contrainteVide(PLAGE), { gabarit: 'plage_interdite', cibles: [], parametres: {}, nature: 'impossible', insistance: null });
    assert.equal(contrainteVide(PLAFOND).insistance, 'normal');
    const obligatoire = { ...contrainteVide(PLAFOND), parametres: { quoi: 'heures', seuil: 6 }, nature: 'impossible', insistance: null };
    assert.deepEqual(ajusterNature({ ...obligatoire, parametres: { quoi: 'seances', seuil: 6 } }, PLAFOND), { ...obligatoire, parametres: { quoi: 'seances', seuil: 6 }, nature: 'souhait', insistance: 'normal' });
    assert.equal(ajusterNature(obligatoire, PLAFOND).insistance, null);
});

test('cibles : « toute l’école » exclusive, un type remplacé à la fois', () => {
    const c = poserCibles(contrainteVide(PLAGE), 'groupe', [3, 4]);
    assert.deepEqual(c.cibles, [{ type: 'groupe', id: 3 }, { type: 'groupe', id: 4 }]);
    const ecole = basculerEcole(c, true);
    assert.deepEqual(ecole.cibles, [{ type: 'ecole', id: null }]);
    assert.deepEqual(poserCibles(ecole, 'salle', [9]).cibles, [{ type: 'salle', id: 9 }]);
    assert.deepEqual(basculerEcole(ecole, false).cibles, []);
});

test('complète quand les cibles et les champs obligatoires sont remplis ; la clé locale ne part pas', () => {
    const c = { ...contrainteVide(PLAGE), cibles: [{ type: 'ecole', id: null }], parametres: { jours: ['lundi'], debut: '08:00' } };
    assert.equal(estComplete(c, PLAGE), false);
    assert.equal(estComplete({ ...c, parametres: { ...c.parametres, fin: '10:00' } }, PLAGE), true);
    assert.equal(estComplete({ ...c, parametres: { jours: [], debut: '08:00', fin: '10:00' } }, PLAGE), false);
    assert.deepEqual(Object.keys(pourLeServeur({ ...c, cle: 7 })).sort(), ['cibles', 'gabarit', 'insistance', 'nature', 'parametres']);
});

test('refus rangés sous leur champ, les autres sous « general »', () => {
    const r = refusParChamp([{ champ: 'fin', code: 'plage_inversee' }, { champ: 'cibles', code: 'cible_inexistante' }, { champ: 'gabarit', code: 'gabarit_inconnu' }], PLAGE.champs);
    assert.deepEqual([...r.keys()], ['fin', 'cibles', 'general']);
});

test('manque de place : groupe entier, partie visée, disponibilités, salles ; en anglais', async () => {
    const noms = new Map([['groupe:11', '6e A1'], ['matiere:5', 'Mathématiques']]);
    const fr = await traduction('fr');
    const m = { type: 'groupe', id: 11, besoin: 5, libres: 3, contraintes: [40], contraintes_en_plus: [0], matieres: [], par_disponibilites: false };
    const o = { noms, phrasesParId: new Map([[40, 'Pas de cours pour le groupe 6e A le mercredi, de 8 h à 18 h.']]), phrasesEnPlus: ['Pas de cours pour toute l\'école le lundi, de 8 h à 9 h.'], t: fr, langue: 'fr' };
    assert.equal(
        texteDuManque(m, o),
        'Le groupe 6e A1 : 5 créneaux nécessaires par semaine, il en reste 3 à cause de « Pas de cours pour le groupe 6e A le mercredi, de 8 h à 18 h » et « Pas de cours pour toute l\'école le lundi, de 8 h à 9 h ». Retirez ou réduisez l’une de ces contraintes.'
    );
    assert.match(texteDuManque({ ...m, matieres: [5], par_disponibilites: true, contraintes_en_plus: [] }, o), /^Les cours de Mathématiques du groupe 6e A1 : .* à cause de « Pas de cours pour le groupe 6e A le mercredi, de 8 h à 18 h » et des disponibilités des enseignants\./);
    const en = await traduction('en');
    assert.equal(
        texteDuManque({ type: 'salle', id: 'Labo', besoin: 4, libres: 3, contraintes: [], contraintes_en_plus: [0], matieres: [], par_disponibilites: false }, { noms, phrasesEnPlus: ['No sessions for room B12 on Monday, from 8:00 to 18:00.'], t: en, langue: 'en' }),
        'Rooms of type “Labo”: 4 slots needed per week, 3 left because of “No sessions for room B12 on Monday, from 8:00 to 18:00”. Remove or reduce one of these constraints.'
    );
});

test('contradiction : les deux phrases du site, sinon celle du serveur', async () => {
    const t = await traduction('fr');
    const x = { code: 'moments_opposes', message: 'Message du serveur.', contraintes: [0], en_vigueur: [12] };
    assert.equal(texteDeLaContradiction(x, { phrasesEnPlus: ['A : plutôt le matin.'], phrasesParId: new Map([[12, 'A : plutôt l\'après-midi.']]), t }), '« A : plutôt le matin » et « A : plutôt l\'après-midi » se contredisent.');
    assert.equal(texteDeLaContradiction(x, { phrasesEnPlus: [], t }), 'Message du serveur.');
});
