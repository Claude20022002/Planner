// Vérifie la FAQ rendue dans chaque langue et sur toutes les pages qui la partagent.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');

const pages = {
  faq: 'faq',
  direction: 'direction',
  scolarite: 'scolarite',
  enseignants: 'enseignants',
  etudiants: 'etudiants',
  'applications/planification': 'presentation-emploi-du-temps',
};

const echapper = (texte) => texte
  .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;').replaceAll("'", '&#39;');

for (const langue of ['fr', 'en']) {
  for (const [page, dictionnaire] of Object.entries(pages)) {
    test(`${langue}/${page} affiche les mêmes questions dans les détails et le JSON-LD`, async () => {
      const { fusionner } = await import('../src/i18n/traduire.js');
      const secours = require(`../src/i18n/fr/${dictionnaire}.json`);
      const traduction = require(`../src/i18n/${langue}/${dictionnaire}.json`);
      const textes = fusionner(secours, traduction);
      const { questions } = dictionnaire === 'faq' ? textes : textes.faq;
      const html = readFileSync(resolve(__dirname, '../dist', langue, page, 'index.html'), 'utf8');
      const faq = html.match(/<section id="faq"[^>]*>([\s\S]*?)<\/section>/g) ?? [];
      assert.equal(faq.length, 1);
      assert.match(faq[0], /aria-labelledby="faq-titre"/);
      assert.match(faq[0], /<h2 id="faq-titre"/);

      // Un lien facultatif peut suivre la réponse (VIT-30, page Planification), dans son propre paragraphe
      const details = [...faq[0].matchAll(/<details(?:\s[^>]*)?>\s*<summary[^>]*>(.*?)<\/summary>\s*<p[^>]*>(.*?)<\/p>(?:\s*<p[^>]*><a [^>]*>[^<]*<\/a><\/p>)?\s*<\/details>/gs)];
      assert.deepEqual(details.map(([, question, reponse]) => [question, reponse]),
        questions.map(({ question, reponse }) => [echapper(question), echapper(reponse)]));

      const schemas = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)]
        .map(([, json]) => JSON.parse(json))
        .filter((schema) => schema['@type'] === 'FAQPage');
      assert.equal(schemas.length, 1);
      assert.deepEqual(schemas[0].mainEntity,
        questions.map(({ question, reponse }) => ({
          '@type': 'Question',
          name: question,
          acceptedAnswer: { '@type': 'Answer', text: reponse },
        })));
    });
  }
}
