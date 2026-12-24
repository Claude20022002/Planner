/**
 * Raisons d'un verdict (EDT-09 E2, pas 5, RI-52) : un test par raison que le verdict peut rendre. Chaque code a un
 * texte (catalogue d'EDT-03 ou raisons du studio) en français, anglais et arabe ; la ressource en cause est nommée
 * d'après les libellés ; un code inconnu a un texte de repli ; un événement n'est jamais nommé.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cleDuTexte, raisonCourte, raisonsDe, ressourceDe } from './raisons.js';
import explicationsFr from '../../i18n/planification/explications.fr.js';
import explicationsEn from '../../i18n/planification/explications.en.js';
import explicationsAr from '../../i18n/planification/explications.ar.js';
import studioFr from '../../i18n/studioPlanification.fr.js';
import studioEn from '../../i18n/studioPlanification.en.js';
import studioAr from '../../i18n/studioPlanification.ar.js';

// Tous les codes que l'évaluateur unique peut rendre (shared/planning/verdict, D1 et E2)
const CODES_DU_VERDICT = [
  'introuvable', 'date_passee', 'jour_creneau', 'grille_regime', 'plage_interdite', 'plage_a_eviter', 'salle_indisponible', 'capacite',
  'marge_capacite', 'type_salle', 'equipements', 'salle_distanciel', 'salle_requise', 'trajet_campus', 'max_heures_groupe',
  'max_heures_enseignant', 'evenement', 'enseignant_indisponible', 'voeu_eviter', 'max_heures_semaine', 'hors_equipe',
  'conflit_salle', 'conflit_enseignant', 'conflit_groupe',
];

const dictionnaire = (explications, studio) => ({ planification: { explications }, studioPlanification: studio });
const lire = (d) => (cle) => cle.split('.').reduce((o, k) => o?.[k], d);
const LANGUES = { fr: dictionnaire(explicationsFr, studioFr), en: dictionnaire(explicationsEn, studioEn), ar: dictionnaire(explicationsAr, studioAr) };

for (const code of CODES_DU_VERDICT) {
  test(`${code} : un texte et une solution dans les trois langues`, () => {
    for (const [langue, d] of Object.entries(LANGUES)) {
      const cle = cleDuTexte(code, (c) => Boolean(lire(d)(c)));
      assert.notEqual(cle, 'studioPlanification.raisons.inconnu', `${langue} : ${code} sans texte`);
      assert.ok(lire(d)(`${cle}.libelle`)?.trim() && lire(d)(`${cle}.solution`)?.trim(), `${langue} ${code}`);
    }
  });
}

const libelles = {
  groupes: { 2: { nom: 'L2 TD1' }, 6: { nom: 'L3 TD2' } }, salles: { 3: { nom: 'B12' } },
  enseignants: { 8: { prenom: 'Ada', nom: 'Valmont' } }, cours: { 5: { nom: 'Réseaux' } },
};
const jeu = { seances: [{ id_affectation: 11, id_cours: 5, id_groupe: 6 }] };
const seance = { id_affectation: 10, id_groupe: 2, id_salle: 3 };

test('la ressource en cause : autre séance, enseignant, salle ou groupe de la séance ; jamais un événement', () => {
  const r = (v) => ressourceDe(v, { seance, jeu, libelles });
  assert.equal(r({ code: 'conflit_salle', id_affectation: 11 }), 'Réseaux · L3 TD2');
  assert.equal(r({ code: 'voeu_eviter', id_user: 8 }), 'Ada Valmont');
  assert.equal(r({ code: 'capacite' }), 'B12');
  assert.equal(r({ code: 'max_heures_groupe' }), 'L2 TD1');
  assert.equal(r({ code: 'evenement', id_evenement: 4 }), null);
});

test('texte de repli pour un code inconnu ; ligne courte avec la ressource', () => {
  const t = (cle) => cle;
  const existe = (cle) => cle.startsWith('planification.explications.conflit');
  const raisons = raisonsDe([{ code: 'conflit_groupe', bloquant: true, id_affectation: 11 }, { code: 'nouveau_code' }], { t, existe, seance, jeu, libelles });
  assert.equal(raisons[0].libelle, 'planification.explications.conflit_groupe.libelle');
  assert.equal(raisons[0].bloquant, true);
  assert.equal(raisons[1].libelle, 'studioPlanification.raisons.inconnu.libelle');
  assert.equal(raisonCourte(raisons), 'planification.explications.conflit_groupe.libelle : Réseaux · L3 TD2');
  assert.equal(raisonCourte([]), '');
});
