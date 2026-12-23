// Tests du lot C de VIT-20 sur le site construit : ordre des sections, grille de 17 tuiles, tableau de repli présent sans
// JavaScript, îlot chargé à la demande. Lancer après `npm run build`.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');

const page = (adresse) => readFileSync(resolve(__dirname, '../dist', '.' + adresse, 'index.html'), 'utf8');
const corps = (html) => html.slice(html.indexOf('</header>'), html.indexOf('<footer'));

for (const langue of ['fr', 'en']) {
  test(`${langue} · l'accueil suit l'ordre du plan`, () => {
    const html = corps(page(`/${langue}/`));
    const ids = ['ouverture-titre', 'applications', 'presentation', 'emploi', 'appel', 'donnees', 'pourquoi', 'types', 'contact'];
    const places = ids.map((id) => html.indexOf(`id="${id}`));
    assert.ok(places.every((p) => p > 0), ids.filter((id, i) => places[i] < 0).join(', '));
    assert.deepEqual([...places].sort((a, b) => a - b), places);
    for (const retire of ['id="quiz"', 'id="report"', 'id="bientot"']) assert.equal(html.includes(retire), false, retire);
    const phrase = langue === 'fr'
      ? 'Planner calcule l\'emploi du temps de votre établissement. Pour chaque séance qu\'il ne peut pas placer, il dit pourquoi.'
      : 'Planner builds your school\'s timetable. For each session it cannot place, it says why.';
    assert.ok(html.includes(phrase.replaceAll("'", '&#39;')), phrase);
    assert.ok(html.includes(`/captures/semaine-groupe/${langue}-1440.webp`));
    assert.ok(html.includes(`/captures/semaine-groupe/${langue}-720.webp`));
    for (const ecran of ['seance-non-placee', 'appel-seance']) {
      assert.ok(html.includes(`/captures/${ecran}/${langue}-720.webp`), ecran);
      assert.equal(html.includes(`/captures/${ecran}/${langue}-1440.webp`), false, ecran);
    }
    assert.equal(html.includes('data-personnage'), false);
    const alts = langue === 'fr'
      ? ['Deux personnes placent des séances sur un planning mural.', "Deux personnes discutent de part et d'autre d'une table."]
      : ['Two people arrange classes on a wall schedule.', 'Two people talk across a table.'];
    for (const alt of alts) assert.ok(html.includes(alt), alt);
    assert.equal(html.includes('se-croiser'), false);
    assert.equal(html.includes('Deux personnes se croisent') || html.includes('Two people pass each other'), false);
  });

  test(`${langue} · la grille de l'accueil : 17 tuiles, 5 liens, 12 grisées`, () => {
    const html = page(`/${langue}/`);
    const section = html.slice(html.indexOf('id="applications"'), html.indexOf('id="presentation"'));
    const tuiles = section.match(/<(a|div) [^>]*class="[^"]*tuile[^"]*"[^>]*>/g) || [];
    assert.equal(tuiles.length, 17);
    assert.equal(tuiles.filter((b) => b.startsWith('<a ')).length, 5);
    assert.equal(tuiles.filter((b) => b.startsWith('<div') && /grisee/.test(b) && !/href=/.test(b)).length, 12);
  });

  test(`${langue} · sans JavaScript, le tableau de repli du comparatif est dans la page, les onglets sont cachés et aucun îlot React n'est chargé`, () => {
    const html = page(`/${langue}/`);
    const section = html.slice(html.indexOf('id="pourquoi"'), html.indexOf('id="types"'));
    assert.match(section, /<table[^>]*class="[^"]*tableau[^"]*court/);
    assert.match(section, /class="comparatif-interactif[^"]*"[^>]*hidden/);
    assert.equal(page(`/${langue}/`).includes('astro-island'), false, 'aucun îlot');
    const repli = section.slice(section.indexOf('class="repli'), section.indexOf('class="comparatif-interactif'));
    assert.equal((repli.match(/<tr[ >]/g) || []).length, 6, 'cinq critères et l\'en-tête');
  });
}
