// Page du module Planification (VIT-30) sur le site construit : nom, adresse et renvois, ordre des sections (plan, § 4.1),
// liens du problème et des questions, gabarit inchangé pour les autres modules, puis le test des liens internes de tout le
// site (chaque href et src interne mène à un fichier construit). Lancer après npm run build.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { existsSync, readFileSync, readdirSync, statSync } = require('node:fs');
const { resolve, join, relative, sep } = require('node:path');

const DIST = resolve(__dirname, '../dist');
const lire = (adresse) => readFileSync(join(DIST, adresse, 'index.html'), 'utf8');
const NOMS = { fr: 'Planification', en: 'Scheduling' };
const PROMESSES = { fr: 'Votre semestre, calculé.', en: 'Your semester, worked out.' };
const sections = (html) => [...html.matchAll(/<section[^>]*\sid="([^"]+)"/g)].map((m) => m[1]);
const section = (html, id) => html.match(new RegExp(`<section[^>]*id="${id}"[\\s\\S]*?</section>`))[0];
// L'ordre du § 4.1 ; « report » attend la réponse du coordinateur (#396), les onglets de P6 viennent à l'étape 4
const ORDRE = ['probleme', 'demonstration-module', 'actions-emploi', 'calcul', 'refus', 'suite', 'report', 'fonctionnement', 'faq',
  'fonctionnalites', 'equipement', 'pour-qui', 'autres-applications'];

test('le site est construit', () => assert.ok(existsSync(DIST), 'lancer npm run build'));

for (const [langue, nom] of Object.entries(NOMS)) {
  test(`${langue} · la page s'appelle ${nom} : titre, surtitre, menu ; la promesse est le h1`, () => {
    const html = lire(`${langue}/applications/planification`);
    assert.match(html, new RegExp(`<title>${nom} · Planner</title>`));
    assert.match(html, new RegExp(`<p class="surtitre"[^>]*>${nom}</p>\\s*<h1[^>]*>${PROMESSES[langue]}</h1>`));
    assert.ok(html.includes(`href="/${langue}/applications/planification/"`), 'lien du menu');
    assert.equal(html.includes(`/${langue}/applications/emploi-du-temps/"`), false, 'aucun lien vers l\'ancienne adresse');
  });

  test(`${langue} · les deux anciennes adresses mènent directement à la nouvelle`, () => {
    for (const ancienne of [`${langue}/emploi-du-temps`, `${langue}/applications/emploi-du-temps`]) {
      const html = lire(ancienne);
      assert.match(html, new RegExp(`http-equiv="refresh" content="0;url=/${langue}/applications/planification/"`), ancienne);
      assert.doesNotMatch(html, /<script/, `${ancienne} : renvoi sans script`);
    }
  });

  test(`${langue} · les sections suivent l'ordre du plan, sans guide`, () => {
    assert.deepEqual(sections(lire(`${langue}/applications/planification`)), ORDRE);
  });

  test(`${langue} · le problème renvoie à ses réponses, et la sécurité a son lien`, () => {
    const html = lire(`${langue}/applications/planification`);
    const ancres = [...section(html, 'probleme').matchAll(/href="#([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(ancres, ['calcul', 'actions-emploi', 'refus']);
    for (const ancre of ancres) assert.ok(sections(html).includes(ancre), ancre);
    const faq = section(html, 'faq');
    assert.equal((faq.match(/<details[ >]/g) || []).length, 4);
    assert.ok(faq.includes(`href="/${langue}/securite/"`));
  });

  test(`${langue} · le gabarit ne change rien aux autres pages de module`, () => {
    const html = lire(`${langue}/applications/presences`);
    assert.deepEqual(sections(html), ['demonstration-module', 'appel', 'fonctionnalites', 'equipement', 'pour-qui', 'autres-applications']);
    assert.match(html, new RegExp(`<h1[^>]*>\\s*${langue === 'fr' ? 'Présences' : 'Attendance'}\\s*</h1>`));
    assert.doesNotMatch(html, /id="faq"|id="guide"|href="#guide"/);
  });
}

/** Toutes les pages HTML construites, en chemins relatifs à dist/ */
const pages = (dossier = DIST) => readdirSync(dossier).flatMap((nom) => {
  const chemin = join(dossier, nom);
  if (statSync(chemin).isDirectory()) return pages(chemin);
  return nom.endsWith('.html') ? [relative(DIST, chemin).split(sep).join('/')] : [];
});

/** Un chemin interne du site mène à un fichier construit (une adresse en / mène à son index.html) */
const existe = (adresse) => {
  const chemin = decodeURI(adresse.split(/[?#]/)[0]);
  const fichier = join(DIST, chemin, chemin.endsWith('/') ? 'index.html' : '');
  return fichier.startsWith(DIST + sep) && existsSync(fichier);
};

test('test des liens : chaque href, src et srcset interne de chaque page mène à un fichier construit', () => {
  const casses = [];
  for (const page of pages()) {
    const html = readFileSync(join(DIST, page), 'utf8');
    const cibles = [
      ...[...html.matchAll(/\s(?:href|src|data-src|data-fichier|poster)="(\/[^"/][^"]*)"/g)].map((m) => m[1]),
      ...[...html.matchAll(/\s(?:srcset|data-srcset)="([^"]+)"/g)].flatMap((m) => m[1].split(',').map((c) => c.trim().split(/\s+/)[0])),
    ].filter((cible) => cible.startsWith('/') && !cible.startsWith('//'));
    for (const cible of new Set(cibles)) if (!existe(cible)) casses.push(`${page} → ${cible}`);
  }
  assert.deepEqual(casses, []);
});
