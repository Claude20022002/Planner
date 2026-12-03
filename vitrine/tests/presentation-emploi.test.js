// Vérifie que les textes visés et les médias Emploi du temps restent reproductibles.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { calculerEmpreinteEmploi } from '../scripts/empreinte-boucles-emploi.mjs';

const lireJson = (chemin) => JSON.parse(readFileSync(new URL(chemin, import.meta.url), 'utf8'));
const videos = '../public/videos/boucles/emploi-du-temps/';
const captures = '../public/captures/emploi-du-temps/';
const actions = ['calcul', 'rapport', 'publication', 'report'];
const vises = readFileSync(new URL('../../docs/conception/vitrine/vit-25-videos-site.md', import.meta.url), 'utf8')
  .split('### 4.7.1')[1].split('### 4.8')[0].split('\n');
const lignes = new Map(vises.filter((ligne) => ligne.startsWith('| ')).map((ligne) => {
  const [cle, fr, en] = ligne.split('|').slice(1, -1).map((champ) => champ.trim());
  return [cle, { fr, en }];
}));

test('les textes de la présentation Emploi du temps reprennent le visa FR et EN', () => {
  for (const langue of ['fr', 'en']) {
    const textes = lireJson(`../src/i18n/${langue}/presentation-emploi-du-temps.json`);
    const vise = (cle) => lignes.get(cle)[langue];
    assert.equal(textes.titre, vise('Titre de la section'));
    assert.deepEqual(Object.keys(textes.actions), actions);
    for (const [index, id] of actions.entries()) {
      for (const champ of ['titre', 'description', 'image']) {
        assert.equal(textes.actions[id][champ], vise(`E-A${index + 1}, ${champ}`));
      }
    }
    assert.equal(textes.guide.lien, vise('Lien vers le guide'));
    assert.equal(textes.guide.titre, vise('Guide, titre'));
    assert.equal(textes.guide.grille, vise('Capture du guide, étape 4'));
    assert.equal(textes.guide.mois, vise('Capture du guide, étape 6 (écran du mois)'));
    assert.equal(textes.guide.etapes.length, 6);
    textes.guide.etapes.forEach((texte, i) => assert.equal(texte, vise(`Guide, étape ${i + 1}`)));
    assert.equal(textes.faq.titre, vise('FAQ, titre'));
    assert.equal(textes.faq.questions.length, 3);
    const faq = Object.values(lireJson(`../src/i18n/${langue}/faq.json`));
    textes.faq.questions.forEach(({ question, reponse }, i) => {
      assert.equal(question, vise(`FAQ ${i + 1}`));
      assert.equal(reponse, vise(`FAQ ${i + 1}, réponse`));
      assert.ok(!JSON.stringify(faq).includes(JSON.stringify(question)));
    });
  }
});

test('les médias Emploi du temps tiennent les poids du lot et suivent les sources', () => {
  const taille = (nom) => statSync(new URL(nom, import.meta.url)).size;
  for (const langue of ['fr', 'en']) {
    let total = taille(videos + `fiche-seance-${langue}.mp4`);
    for (const action of actions) {
      const mp4 = taille(videos + `${action}-${langue}.mp4`);
      assert.ok(mp4 >= 30_000 && mp4 <= 80_000);
      assert.ok(taille(videos + `${action}-${langue}.webp`) <= 16_000);
      total += mp4;
    }
    assert.ok(total <= 1_000_000);
    for (const image of ['grille', 'mois']) {
      assert.ok(taille(captures + `guide-${image}-${langue}.webp`) <= 10_000);
    }
  }
  assert.equal(calculerEmpreinteEmploi(), lireJson(videos + 'empreinte.json').empreinte,
    'Les sources ou les libellés de la démonstration Emploi du temps ont changé');
});
