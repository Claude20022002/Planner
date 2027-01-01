import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { COULEUR_JEU, contraste, couleurJeu } from '../../../../../shared/couleurs.js';
import en from '../../../i18n/direct.en.js';
import fr from '../../../i18n/direct.fr.js';
import { actionDeTouche } from '../../../hooks/useTelecommande.js';
import { bonneReponseEcrite, joueursAuTableau, lignesReponses } from './lignesTableau.js';
import { variablesDirect } from './themeDirect.js';

/** Tableau d'une partie (QJE-19, lot A) : lignes de réponses, classement, touches et couleurs. */

const CHOIX = { type: 'choix_unique', options: [{ id: 'a', texte: 'Port 21' }, { id: 'b', texte: 'Port 22' }] };

test('vote ouvert : des lettres et des textes, aucun compte ni bonne réponse', () => {
  assert.deepEqual(lignesReponses(CHOIX, { recues: 4 }), [
    { id: 'a', lettre: 'A', texte: 'Port 21', nombre: null, part: null, bonne: false },
    { id: 'b', lettre: 'B', texte: 'Port 22', nombre: null, part: null, bonne: false },
  ]);
});

test('correction : la part se compte sur les étudiants qui ont répondu', () => {
  const lignes = lignesReponses(CHOIX, { recues: 4, correction: { bonne_reponse: 'b', repartition: [{ id: 'a', nombre: 1 }, { id: 'b', nombre: 3 }] } });
  assert.deepEqual(lignes.map((l) => [l.nombre, l.part, l.bonne]), [[1, 0.25, false], [3, 0.75, true]]);
  const personne = lignesReponses(CHOIX, { recues: 0, correction: { bonne_reponse: 'b', repartition: [] } });
  assert.deepEqual(personne.map((l) => [l.nombre, l.part]), [[0, 0], [0, 0]]);
});

test('plusieurs bonnes réponses, et vrai ou faux', () => {
  const multiple = lignesReponses({ ...CHOIX, type: 'choix_multiple' }, { recues: 1, correction: { bonne_reponse: ['a', 'b'], repartition: [] } });
  assert.deepEqual(multiple.map((l) => l.bonne), [true, true]);
  const vraiFaux = lignesReponses({ type: 'vrai_faux' }, { recues: 2, correction: { bonne_reponse: false, repartition: [{ id: 'true', nombre: 2 }, { id: 'false', nombre: 0 }] } });
  assert.deepEqual(vraiFaux.map((l) => [l.lettre, l.texte, l.nombre, l.bonne]), [['A', 'Vrai', 2, false], ['B', 'Faux', 0, true]]);
});

test('une question sans choix garde son affichage du Studio', () => {
  for (const type of ['reponse_courte', 'numerique', 'ordre', undefined]) assert.equal(lignesReponses({ type }), null);
});

test('un mot ou un nombre : la bonne réponse s’écrit en clair, et jamais avant la correction', () => {
  assert.equal(bonneReponseEcrite({ type: 'reponse_courte' }, null), '');
  assert.equal(bonneReponseEcrite({ type: 'reponse_courte' }, { bonne_reponse: ['SSH', 'ssh v2'] }), 'SSH · ssh v2');
  assert.equal(bonneReponseEcrite({ type: 'numerique' }, { bonne_reponse: { valeur: 0, tolerance: 0.5, unite: 'kg' } }), '0 ± 0.5 kg');
  assert.equal(bonneReponseEcrite({ type: 'numerique' }, { bonne_reponse: { valeur: 12, tolerance: 0, unite: null } }), '12');
  assert.equal(bonneReponseEcrite({ type: 'ordre' }, { bonne_reponse: ['a'] }), null);
});

test('le dernier de la classe n’est jamais au tableau', () => {
  const classe = (rangs) => rangs.map((rang, i) => ({ id_user: i, rang }));
  assert.deepEqual(joueursAuTableau(classe([1, 2, 3, 4])).map((j) => j.rang), [1, 2, 3]);
  assert.deepEqual(joueursAuTableau(classe([1, 2, 2])).map((j) => j.rang), [1]);
  assert.equal(joueursAuTableau(classe([1, 1, 1])).length, 3);
  assert.equal(joueursAuTableau(classe(Array.from({ length: 30 }, (_, i) => i + 1))).length, 10);
  assert.deepEqual(joueursAuTableau(null), []);
});

test('télécommande : trois touches avancent, un appui prolongé ou un champ ne fait rien', () => {
  const dans = (...selecteurs) => ({ closest: (liste) => (selecteurs.some((s) => liste.split(', ').includes(s)) ? {} : null) });
  const page = dans();
  for (const key of ['PageDown', 'ArrowRight', ' ']) {
    assert.equal(actionDeTouche({ key }, page), 'avancer');
    assert.equal(actionDeTouche({ key, repeat: true }, page), null);
    assert.equal(actionDeTouche({ key }, page, true), null, 'fenêtre ouverte');
    assert.equal(actionDeTouche({ key }, dans('video')), null, 'lecteur vidéo');
  }
  // Espace sur un bouton l'actionne déjà ; Page suivante, non
  assert.equal(actionDeTouche({ key: ' ' }, dans('button')), null);
  assert.equal(actionDeTouche({ key: 'PageDown' }, dans('button')), 'avancer');
  assert.equal(actionDeTouche({ key: '?' }, page), 'aide');
  assert.equal(actionDeTouche({ key: 'ArrowLeft' }, page), null);
  assert.equal(actionDeTouche({ key: 'ArrowRight', altKey: true }, page), null);
});

test('la couleur du jeu se lit dans les deux thèmes, quelle que soit l’école', () => {
  for (const ecole of ['#1D4ED8', '#17395C', '#752F3B', '#0B5D3B', '#5B2A86', '#8A4B00', '#444444', '#000000', '#001861']) {
    for (const mode of ['light', 'dark']) {
      const v = variablesDirect(mode, ecole);
      const lisible = (texte, fond, seuil = 4.5) => assert.ok(contraste(v[texte], v[fond]) >= seuil, `${ecole} ${mode} : ${texte} sur ${fond} = ${contraste(v[texte], v[fond])}`);
      lisible('--jeu', '--fond');
      lisible('--sur-jeu', '--jeu');
      lisible('--second', '--fond');
      lisible('--juste', '--fond');
      lisible('--sur-juste', '--juste');
      lisible('--panneau-second', '--panneau');
      assert.ok(contraste('#FFFFFF', v['--panneau']) >= 4.5);
      assert.ok(contraste('#0F1A2B', v['--bord']) >= 4.5);
    }
  }
});

test('une école sans couleur a le bleu de Planner ; les autres gardent leur teinte', () => {
  assert.equal(variablesDirect('light', '#1D4ED8')['--jeu'], COULEUR_JEU.clair);
  assert.equal(variablesDirect('light', '#1D4ED8')['--panneau'].toUpperCase(), '#17395C');
  assert.deepEqual(couleurJeu('pas une couleur'), COULEUR_JEU);
  const rouge = couleurJeu('#752F3B').clair;
  const [r, v, b] = [1, 3, 5].map((i) => parseInt(rouge.slice(i, i + 2), 16));
  assert.ok(r > v && r > b, rouge);
});

test('chaque texte du tableau existe en français et en anglais', () => {
  const ici = new URL('.', import.meta.url);
  const fichiers = [...readdirSync(ici).filter((f) => f.endsWith('.jsx')).map((f) => new URL(f, ici)), new URL('../../../pages/studio/DirectProjection.jsx', ici)];
  const source = fichiers.map((f) => readFileSync(f, 'utf8')).join('\n');
  // Libellés composés : ceux des boutons (actionsDe) et des touches
  const composes = ['commencer', 'fermerVote', 'montrerClassement', 'suivante', 'podium', 'voirResultats'].map((c) => `direct.ecran.${c}`)
    .concat(['avancer', 'aide', 'quitter'].flatMap((c) => [`direct.raccourcis.${c}`, `direct.raccourcis.${c}Touches`]));
  const cles = new Set([...source.matchAll(/t\('(direct\.[\w.]+)'/g)].map((m) => m[1]).concat(composes));
  assert.ok(cles.size > 30, `${cles.size} textes trouvés`);
  for (const [langue, textes] of Object.entries({ fr, en })) {
    const lire = (cle) => cle.split('.').slice(1).reduce((o, k) => o?.[k], textes);
    const absents = [...cles].filter((cle) => typeof lire(cle) !== 'string' && typeof lire(`${cle}_other`) !== 'string');
    assert.deepEqual(absents, [], langue);
  }
});
