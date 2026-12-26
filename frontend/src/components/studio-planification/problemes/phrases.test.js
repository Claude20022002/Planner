/**
 * Mise en mots des problèmes (EDT-09 P2) : un titre et une phrase pour chaque section dans les trois langues, sans
 * clé brute ni variable laissée vide ; une règle se dit par le catalogue d'EDT-03 ; un code inconnu a son repli ;
 * une entité sans libellé se dit par un mot neutre ; aucune séance hors portée n'est nommée.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import i18next from 'i18next';
import explicationsFr from '../../../i18n/planification/explications.fr.js';
import explicationsEn from '../../../i18n/planification/explications.en.js';
import explicationsAr from '../../../i18n/planification/explications.ar.js';
import studioFr from '../../../i18n/studioPlanification.fr.js';
import studioEn from '../../../i18n/studioPlanification.en.js';
import studioAr from '../../../i18n/studioPlanification.ar.js';
import fr from './textes.fr.js';
import en from './textes.en.js';
import ar from './textes.ar.js';
import { compteDe, lignesDetail, nomEntite, phraseDe, seancesDuDetail, texteDe, titreDe } from './phrases.js';

const RESSOURCES = { fr: [explicationsFr, studioFr, fr], en: [explicationsEn, studioEn, en], ar: [explicationsAr, studioAr, ar] };
const contexte = async (langue) => {
  const i18n = i18next.createInstance();
  const [explications, studio, problemes] = RESSOURCES[langue];
  await i18n.init({
    lng: langue, interpolation: { escapeValue: false },
    resources: { [langue]: { translation: { planification: { explications }, studioPlanification: { ...studio, problemes } } } },
  });
  return { t: i18n.t.bind(i18n), existe: (c) => i18n.exists(c), langue, libelles: LIBELLES };
};

const LIBELLES = {
  salles: { 1: { nom: 'B12' } }, enseignants: { 1000: { prenom: 'Ada', nom: 'Valmont' } }, groupes: { 11: { nom: 'L2 TD1' } },
  cours: { 100: { code: 'INF1', nom: 'Réseaux' } }, enseignements: { 500: { id_cours: 100, type: 'TD' } },
  seances: { 1: { date: '2035-01-01', debut: '08:30', fin: '10:00', id_groupe: 11, id_cours: 100 } },
};
const p = (section, code, ressource, champs = {}) => ({ id: `${code}:x`, section, code, ressource, seances: [], sous_groupes: [], ...champs });
const SALLE = { type: 'salle', id: 1 };
const ENS = { type: 'enseignant', id: 1000 };
const EMT = { type: 'enseignement', id: 500 };
const UN_PAR_SECTION = [
  p('seances_en_conflit', 'conflit_salle', SALLE, {
    date: '2035-01-01', seances: [1], hors_portee: 1, sous_groupes: [{ cle: 'groupe', id: 11, seances: [1] }],
  }),
  p('seances_en_conflit', 'conflit_enseignant', ENS, { date: '2035-01-01', seances: [1] }),
  p('seances_en_conflit', 'conflit_groupe', { type: 'groupe', id: 11 }, { date: '2035-01-01', seances: [1] }),
  p('seances_sans_place', 'heures_sans_place', EMT, { heures: 3, heures_prevues: 24, creneaux: { total: 30, libres: 0 },
    sous_groupes: [{ cle: 'cause', code: 'enseignant_indisponible', creneaux: 14 }] }),
  p('seances_sans_place', 'a_reprogrammer', EMT, { seances: [1, 2] }),
  p('salles_trop_petites', 'capacite', SALLE, { seances: [1], sous_groupes: [{ cle: 'groupe', id: 11, effectif: 60, limite: 40, seances: [1] }] }),
  p('charges_enseignants', 'max_heures_enseignant', ENS, { seances: [1], sous_groupes: [{ cle: 'date', id: '2035-01-01', code: 'max_heures_enseignant' }] }),
  p('enseignants_indisponibles', 'enseignant_indisponible', ENS, { seances: [1] }),
  p('autres_regles', 'type_salle', null, { seances: [1], sous_groupes: [{ cle: 'groupe', id: 11, seances: [1] }] }),
  p('enseignements_sans_enseignant', 'sans_enseignant', EMT, { sous_groupes: [{ cle: 'etat', id: 'propose' }] }),
  p('disponibilites_manquantes', 'disponibilite_manquante', ENS, { sous_groupes: [{ cle: 'enseignement', id: 500 }] }),
  p('demandes_report', 'demande_report', ENS, { seances: [1], sous_groupes: [{ cle: 'etat', id: 'en_attente' }] }),
  p('enseignements_en_retard', 'en_retard', EMT, { heures_realisees: 6, heures_attendues: 12 }),
];
const propre = (texte, quoi) => {
  assert.ok(texte.trim(), `${quoi} vide`);
  assert.doesNotMatch(texte, /{{|}}|studioPlanification\.|planification\.|undefined|null/, quoi);
};

for (const langue of ['fr', 'en', 'ar']) {
  test(`${langue} : chaque section a un titre, une phrase et un détail propres`, async () => {
    const ctx = await contexte(langue);
    for (const probleme of UN_PAR_SECTION) {
      const quoi = `${langue} ${probleme.section} ${probleme.code}`;
      propre(titreDe(probleme, ctx), `${quoi} titre`);
      propre(phraseDe(probleme, ctx), `${quoi} phrase`);
      for (const ligne of [...lignesDetail(probleme, ctx), ...seancesDuDetail(probleme, ctx)]) propre(ligne, `${quoi} détail`);
    }
  });
}

test('les noms viennent des libellés ; une règle se dit par le catalogue', async () => {
  const ctx = await contexte('fr');
  assert.equal(titreDe(UN_PAR_SECTION[0], ctx), 'La salle B12 est prise plusieurs fois lundi 1 janvier');
  assert.equal(titreDe(UN_PAR_SECTION[3], ctx), 'Réseaux · TD : il manque 3 h sur 24');
  assert.equal(lignesDetail(UN_PAR_SECTION[3], ctx)[0], `${explicationsFr.enseignant_indisponible.libelle} : 14 créneaux`);
  assert.equal(titreDe(UN_PAR_SECTION[8], ctx), explicationsFr.type_salle.libelle);
  assert.equal(lignesDetail(UN_PAR_SECTION[5], ctx)[0], 'L2 TD1 : 60 personnes pour 40 places');
});

test('une séance hors portée est comptée dans la phrase, jamais nommée', async () => {
  const ctx = await contexte('fr');
  assert.match(phraseDe(UN_PAR_SECTION[0], ctx), /Une autre séance, hors de votre portée/);
  assert.deepEqual(seancesDuDetail({ ...UN_PAR_SECTION[0], seances: [1, 3] }, ctx).length, 1);
});

test('code inconnu : texte de repli ; entité sans libellé : un mot neutre', async () => {
  const ctx = await contexte('fr');
  assert.equal(titreDe(p('autres_regles', 'code_futur', null), ctx), studioFr.raisons.inconnu.libelle);
  assert.equal(nomEntite('salle', 99, ctx), 'une salle');
  assert.equal(nomEntite('enseignement', 99, ctx), 'Un enseignement');
});

test('le compte d’une section et le texte de recherche', async () => {
  const ctx = await contexte('fr');
  assert.equal(compteDe({ compte: { problemes: 2, seances: 5 } }, ctx), '2 problèmes · 5 séances');
  assert.equal(compteDe({ compte: { problemes: 1, seances: 0, heures: 12 } }, ctx), '1 problème · 12 h');
  assert.match(texteDe(UN_PAR_SECTION[0], ctx), /B12.*L2 TD1/s);
});

test('arabe : les six formes du pluriel servent', async () => {
  const ctx = await contexte('ar');
  const textes = [0, 1, 2, 3, 11, 100].map((n) => compteDe({ compte: { problemes: n, seances: 0 } }, ctx));
  assert.equal(new Set(textes).size, 6);
});
