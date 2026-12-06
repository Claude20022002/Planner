// Vérifie le montage des présentations et la lecture différée dans le HTML construit.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFile, stat } = require('node:fs/promises');
const { resolve } = require('node:path');

const racine = resolve(__dirname, '../dist');
const modules = {
  presences: { segment: 'presences', fichiers: ['appel-manuel'], avant: 'appel' },
  // Le dossier des vidéos garde le nom de la clé emploiDuTemps ; la page s'appelle Planification depuis VIT-30
  'emploi-du-temps': { segment: 'planification', fichiers: ['fiche-seance', 'calcul', 'rapport', 'publication', 'report'], avant: 'calcul' },
};

test('chaque module intègre ses boucles localisées et diffère leur chargement', async () => {
  for (const langue of ['fr', 'en']) {
    for (const [module, { segment, fichiers, avant }] of Object.entries(modules)) {
      const html = await readFile(resolve(racine, langue, 'applications', segment, 'index.html'), 'utf8');
      const index = html.indexOf('id="demonstration-module"');
      assert.ok(index > html.indexOf('id="page-titre"'));
      assert.ok(index < html.indexOf('id="' + avant + '"'));
      assert.equal((html.match(/data-boucle(?=\s|>)/g) || []).length, fichiers.length);
      assert.equal((html.match(/<video[^>]*\bmuted\b[^>]*\bloop\b[^>]*\bplaysinline\b[^>]*\bpreload="none"[^>]*>/g) || []).length, fichiers.length);
      assert.doesNotMatch(html, /<video[^>]+\bsrc=/);
      for (const fichier of fichiers) {
        const media = '/videos/boucles/' + module + '/' + fichier + '-' + langue;
        assert.ok(html.includes('data-fichier="' + media + '.mp4"'));
        assert.ok(html.includes('src="' + media + '.webp"'));
        assert.ok((await stat(racine + media + '.mp4')).size <= 300_000);
        assert.ok((await stat(racine + media + '.webp')).size <= 20_000);
      }
    }
  }
});

test('Planification présente quatre gestes, les six étapes du guide sous leurs boucles, puis quatre questions', async () => {
  for (const langue of ['fr', 'en']) {
    const html = await readFile(resolve(racine, langue, 'applications/planification/index.html'), 'utf8');
    const actions = html.indexOf('id="actions-emploi"');
    const faq = html.indexOf('id="faq"');
    assert.ok(actions >= 0 && faq > actions);
    assert.match(html, /href="#actions-emploi"/, 'le lien « Voir le guide » mène aux boucles');
    assert.doesNotMatch(html, /id="guide"|href="#guide"|\/captures\/emploi-du-temps\/guide-/);
    const gestes = html.slice(actions, html.indexOf('</section>', actions));
    assert.equal((gestes.match(/<h3[ >]/g) || []).length, 4);
    assert.equal((gestes.match(/<ol class="etapes/g) || []).length, 3, 'calcul, rapport, publication');
    assert.equal((gestes.match(/<li[ >]/g) || []).length, 6);
    assert.equal((html.slice(faq, html.indexOf('</section>', faq)).match(/<details[ >]/g) || []).length, 4);
  }
});
