/** Données, phrases, repères et adresse du cours de l'étudiant (COU-16, lot 3), sans navigateur. */
import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import i18next from 'i18next';
import { nomsDeMesClasses } from '../../../../shared/cours/flux.js';
import fr from '../../i18n/coursEtudiant.fr.js';
import { adresseCours, aUneFiche, classerParSeance, compterNouveaux, coursDeLAdresse, lienCourriel, lienHttps, lireDevoir, nomDe, photoDe, prochaineEcheance, projetsDuCours, regrouperParCours } from './donneesCours.js';
import { lireOnglet, parametresDe } from './ongletCours.js';
import { direAFaire, direDevoir, direJour, direSeance, jour, jourEtHeure } from './phrases.js';
import { lireVisites, marquerVisite, poserReperes } from './visites.js';

const seance = (date, heure = '08:30:00') => ({ date, heure_debut: heure, salle: 'B12' });
const classe = (id_cours, id_groupe, plus = {}) => ({ id_cours, id_groupe, code_cours: `C${id_cours}`, nom_cours: `Cours ${id_cours}`, nom_groupe: `Groupe ${id_groupe}`, enseignants: [], prochaine_seance: null, ...plus });
const maintenant = new Date('2027-01-10T10:00:00Z');

const i18n = i18next.createInstance();
await i18n.init({ lng: 'fr', resources: { fr: { translation: { coursEtudiant: fr } } }, interpolation: { escapeValue: false } });
const t = i18n.t.bind(i18n);

test('deux groupes d’un même cours font une ligne, avec chaque prof une fois et la séance la plus proche', () => {
  const [cours, ...reste] = regrouperParCours([
    classe(1, 10, { enseignants: [{ id_user: 5, nom: 'A' }], prochaine_seance: seance('2027-01-20') }),
    classe(1, 11, { enseignants: [{ id_user: 5, nom: 'A' }, { id_user: 6, nom: 'B' }], prochaine_seance: seance('2027-01-12'), questions_actives: true }),
  ]);
  assert.equal(reste.length, 0);
  assert.deepEqual(cours.classes.map((c) => [c.id_groupe, c.questions_actives]), [[10, false], [11, true]]);
  assert.deepEqual(cours.enseignants.map((e) => e.id_user), [5, 6]);
  assert.equal(cours.prochaine_seance.date, '2027-01-12');
  assert.equal(adresseCours(cours), '/mes-cours/1/10');
});

test('les cours suivent leur prochaine séance ; une séance passée ne compte pas', () => {
  const cours = regrouperParCours([classe(1, 1, { prochaine_seance: seance('2027-01-12', '14:00:00') }), classe(2, 1, { prochaine_seance: seance('2027-01-12') }), classe(3, 1, { prochaine_seance: seance('2027-01-09') }), classe(4, 1)]);
  const { avec, sans } = classerParSeance(cours, '2027-01-10');
  assert.deepEqual(avec.map((c) => c.id_cours), [2, 1]);
  assert.deepEqual(sans.map((c) => c.id_cours), [3, 4]);
});

test('l’adresse d’un groupe ouvre tout le cours ; hors de ma liste, sa seule classe ; illisible, rien', () => {
  const cours = regrouperParCours([classe(1, 10), classe(1, 11)]);
  assert.equal(coursDeLAdresse(cours, '1', '11').classes.length, 2);
  assert.deepEqual(coursDeLAdresse(cours, '9', '3').classes.map((c) => c.id_groupe), [3]);
  for (const [a, b] of [['x', '1'], ['1', 'y'], ['0', '1'], ['1.5', '1']]) assert.equal(coursDeLAdresse(cours, a, b), null);
});

test('la prochaine échéance d’un cours ignore les devoirs rendus, passés et des autres cours', () => {
  const d = (id, id_cours, date_limite, rendu = false) => lireDevoir({ id, module: { id_cours, code: 'X', nom: 'Cours' }, date_limite, rendu });
  const devoirs = [d(1, 1, '2027-01-20T10:00:00Z'), d(2, 1, '2027-01-12T10:00:00Z', true), d(3, 1, '2027-01-08T10:00:00Z'), d(4, 2, '2027-01-11T10:00:00Z'), d(5, 1, '2027-01-15T10:00:00Z')];
  assert.equal(prochaineEcheance(devoirs, 1, maintenant), '2027-01-15T10:00:00Z');
  assert.equal(prochaineEcheance(devoirs, 3, maintenant), null);
  assert.equal(prochaineEcheance(null, 1, maintenant), null);
});

test('les supports nouveaux se comptent depuis la dernière visite ; jamais venu, aucun', () => {
  const espaces = [{ sections: [{ supports: [{ createdAt: '2027-01-09T00:00:00Z' }, { createdAt: '2027-01-01T00:00:00Z' }] }] }];
  assert.equal(compterNouveaux(espaces, '2027-01-05T00:00:00Z'), 1);
  assert.equal(compterNouveaux(espaces, null), 0);
});

test('les projets du cours seulement', () => {
  assert.deepEqual(projetsDuCours([{ id_projet: 1, rattachement: { id_cours: 1 } }, { id_projet: 2, rattachement: { id_cours: 2 } }, { id_projet: 3 }], 1).map((p) => p.id_projet), [1]);
});

test('la fiche d’un prof : titre choisi, liens sûrs seulement, ligne fermée sans contenu', () => {
  assert.equal(nomDe({ titre: 'Dr', prenom: 'Sara', nom: 'Exemple' }), 'Dr Sara Exemple');
  assert.equal(nomDe(null), '');
  assert.equal(lienHttps('javascript:alert(1)'), null);
  assert.equal(lienHttps('http://exemple.test'), null);
  assert.equal(lienHttps('https://exemple.test/a'), 'https://exemple.test/a');
  assert.equal(lienCourriel('prof@exemple.test'), 'mailto:prof@exemple.test');
  assert.equal(lienCourriel('prof@exemple.test?bcc=autre@exemple.test'), null);
  assert.equal(photoDe({ avatar_url: 'https://exemple.test/a.png' }), null);
  assert.equal(aUneFiche({ nom: 'Exemple' }), false);
  assert.equal(aUneFiche({ cv: true }), true);
});

test('les phrases d’un devoir disent l’état et la date', () => {
  const dire = (d) => direDevoir({ date_limite: '2027-01-12T22:59:00Z', ...d }, t, 'fr', maintenant);
  assert.match(dire({}).texte, /^À rendre le mar\. 12 janv\., 22:59$/);
  assert.equal(dire({}).ton, null);
  const passe = { date_limite: '2027-01-09T10:00:00Z' };
  assert.match(dire({ ...passe, date_fermeture: '2027-01-11T10:00:00Z' }).texte, /^En retard, dépôt ouvert jusqu’au lun\. 11 janv\./);
  assert.equal(dire(passe).texte, 'En retard, dépôt encore ouvert');
  assert.equal(dire({ ...passe, depot_ouvert: false }).texte, 'Non rendu, dépôt fermé');
  assert.equal(dire({ rendu: true, rendu_le: '2027-01-08T10:00:00Z' }).texte, 'Rendu le 8 janv.');
  assert.equal(dire({ rendu: true, en_retard: true }).texte, 'Rendu en retard');
  assert.deepEqual(dire({ rendu: true, note: 15.5 }), { ton: 'fait', texte: 'Rendu, note : 15,5/20' });
  assert.equal(dire({ rendu: true, note: 0 }).texte, 'Rendu, note : 0/20');
  assert.equal(dire({ rendu: true, note: 0, traite: true }).texte, 'Rendu, note : 0/20');
  assert.deepEqual(dire({ rendu: true, note: null, traite: true, en_retard: true }), { ton: 'fait', texte: 'Rendu, validé sans note' });
});

test('« À faire » compte ce qui peut encore se rendre', () => {
  assert.equal(direAFaire({ nombre: 0, nombreEnRetard: 0 }, t), 'Aucun devoir à rendre');
  assert.equal(direAFaire({ nombre: 1, nombreEnRetard: 0 }, t), '1 devoir à rendre');
  assert.equal(direAFaire({ nombre: 1, nombreEnRetard: 1 }, t), '1 devoir à rendre, en retard');
  assert.equal(direAFaire({ nombre: 3, nombreEnRetard: 1 }, t), '3 devoirs à rendre, dont 1 en retard');
});

test('les dates : jour civil, instant, aujourd’hui, valeur illisible', () => {
  assert.equal(jour('2027-01-04', 'fr'), '4 janv.');
  assert.equal(jour('n’importe quoi', 'fr'), '');
  assert.equal(jourEtHeure(null, 'fr'), '');
  assert.equal(direJour(new Date(), t, 'fr'), 'aujourd’hui');
  assert.equal(direSeance(seance('2027-01-11'), 'fr'), 'Lundi 11 janv., 08:30');
  assert.equal(direSeance(seance('2027-01-11'), 'fr', { court: true }), 'Lun. 11 janv., 08:30, B12');
});

test('l’onglet se lit dans l’adresse, anciens liens compris', () => {
  const lu = (q) => lireOnglet(new URLSearchParams(q));
  assert.deepEqual(lu(''), { onglet: 'flux', questions: false });
  for (const o of ['flux', 'aPropos', 'inconnu']) assert.deepEqual(lu(`onglet=${o}`), { onglet: 'flux', questions: false });
  for (const o of ['travaux', 'supports']) assert.equal(lu(`onglet=${o}`).onglet, 'travaux');
  assert.deepEqual(lu('onglet=questions&fil=4'), { onglet: 'flux', questions: true });
  assert.equal(lu(new URLSearchParams(parametresDe('travaux'))).onglet, 'travaux');
  assert.deepEqual(parametresDe('flux'), {});
});

beforeEach(() => {
  const garde = new Map();
  globalThis.localStorage = { getItem: (c) => garde.get(c) ?? null, setItem: (c, v) => garde.set(c, String(v)) };
});

test('les repères : une première vue ne marque rien, une visite avance la date, un compte ne lit pas l’autre', () => {
  poserReperes(1, [{ id_cours: 7 }], new Date('2027-01-01T00:00:00Z'));
  poserReperes(1, [{ id_cours: 7 }, { id_cours: 8 }], new Date('2027-01-05T00:00:00Z'));
  assert.deepEqual(lireVisites(1), { 7: '2027-01-01T00:00:00.000Z', 8: '2027-01-05T00:00:00.000Z' });
  marquerVisite(1, 7, new Date('2027-01-06T00:00:00Z'));
  assert.equal(lireVisites(1)[7], '2027-01-06T00:00:00.000Z');
  assert.deepEqual(lireVisites(2), {});
});

test('un stockage refusé ne casse rien', () => {
  globalThis.localStorage = { getItem() { throw new Error('refus'); }, setItem() { throw new Error('refus'); } };
  assert.deepEqual(lireVisites(1), {});
  assert.doesNotThrow(() => marquerVisite(1, 7));
});

test('l’étudiant ne lit que sa classe, même si le cours est donné à toute la promotion', () => {
  const [cours] = regrouperParCours([classe(1, 10, { mes_classes: ['Classe B'] }), classe(1, 11, { nom_groupe: 'Classe B', mes_classes: ['Classe B'] })]);
  assert.equal(cours.classes.length, 2);
  assert.deepEqual(nomsDeMesClasses(cours.classes), ['Classe B']);
  assert.deepEqual(nomsDeMesClasses(regrouperParCours([classe(1, 10), classe(1, 11)])[0].classes), ['Groupe 10', 'Groupe 11']);
});
