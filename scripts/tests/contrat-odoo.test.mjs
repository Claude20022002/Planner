// Tests de scripts/validate-json.mjs et de scripts/serveur-demo-odoo.mjs (étude MOB-ODOO).
// Lancement : node --test scripts/tests/contrat-odoo.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { DOSSIER_EXEMPLES, dateReelle, valider, validerFichier } from '../validate-json.mjs';
import { chargerDonnees, creerServeur, decalerAAujourdhui, emploiPourPeriode } from '../serveur-demo-odoo.mjs';

const lister = (dossier) => fs.readdirSync(dossier).filter((n) => n.endsWith('.json')).map((n) => ({ nom: n, schema: n.split('.')[0], fichier: path.join(dossier, n) }));

test('chaque exemple du dossier est conforme à son schéma', () => {
  const exemples = lister(DOSSIER_EXEMPLES);
  assert.ok(exemples.length >= 11);
  for (const e of exemples) assert.deepEqual(validerFichier(e.schema, e.fichier), [], e.nom);
});

test('chaque exemple invalide est refusé', () => {
  const invalides = lister(path.join(DOSSIER_EXEMPLES, 'invalides'));
  assert.ok(invalides.length >= 6);
  for (const e of invalides) assert.ok(validerFichier(e.schema, e.fichier).length > 0, e.nom);
});

test('le 30 février n\'est pas une date, le 29 février 2028 en est une', () => {
  assert.equal(dateReelle('2026-02-30'), false);
  assert.equal(dateReelle('2028-02-29'), true);
});

test('un champ inconnu dans une séance est refusé, un champ absent est nommé', () => {
  const schema = JSON.parse(fs.readFileSync(path.join(DOSSIER_EXEMPLES, '..', 'schemas', 'examen.schema.json'), 'utf8'));
  assert.match(valider({ id: 1, x: 1 }, schema).join('|'), /x : champ inconnu/);
  assert.match(valider({ id: 1 }, schema).join('|'), /titre : champ obligatoire absent/);
});

test('le serveur refuse de démarrer sur un fichier non conforme', () => {
  const dossier = fs.mkdtempSync(path.join(fs.realpathSync(process.env.TEMP || '/tmp'), 'demo-'));
  for (const n of ['connexion', 'emploi-du-temps', 'alertes', 'annonces']) fs.copyFileSync(path.join(DOSSIER_EXEMPLES, `${n}.${n === 'connexion' ? 'nominal' : 'vide'}.json`), path.join(dossier, `${n}.json`));
  assert.doesNotThrow(() => chargerDonnees({ dossier }));
  fs.copyFileSync(path.join(DOSSIER_EXEMPLES, 'invalides', 'emploi-du-temps.date-impossible.json'), path.join(dossier, 'emploi-du-temps.json'));
  assert.throws(() => chargerDonnees({ dossier }), /n'est pas conforme/);
  fs.rmSync(dossier, { recursive: true });
});

test('le décalage ramène le début sur le jour demandé et garde le résultat conforme', () => {
  const edt = chargerDonnees({ exemples: 'nominal' })['emploi-du-temps'];
  const decale = decalerAAujourdhui(edt, '2027-03-01');
  assert.equal(decale.du, '2027-03-01');
  assert.equal(decale.seances[0].date_seance, '2027-03-01');
  assert.deepEqual(valider(decale, JSON.parse(fs.readFileSync(path.join(DOSSIER_EXEMPLES, '..', 'schemas', 'emploi-du-temps.schema.json'), 'utf8'))), []);
});

test('la période demandée filtre séances, événements et examens', () => {
  const edt = chargerDonnees({ exemples: 'nominal' })['emploi-du-temps'];
  const r = emploiPourPeriode(edt, '2026-12-07', '2026-12-08');
  assert.equal(r.seances.length, 3);
  assert.equal(r.examens.length, 0);
  assert.equal(emploiPourPeriode(edt, '2026-12-18', '2026-12-18').examens.length, 1);
});

test('le serveur répond aux routes de l\'application et 404 ailleurs', async () => {
  const serveur = creerServeur(chargerDonnees({ exemples: 'nominal' }));
  await new Promise((ok) => serveur.listen(0, '127.0.0.1', ok));
  const base = `http://127.0.0.1:${serveur.address().port}`;
  const lire = async (chemin, options) => { const r = await fetch(base + chemin, options); return { statut: r.status, corps: await r.json() }; };
  try {
    const login = await lire('/api/auth/login', { method: 'POST', body: '{}' });
    assert.equal(login.corps.user.role, 'etudiant');
    const edt = await lire('/api/emplois-du-temps/moi?du=2026-12-07&au=2026-12-07');
    assert.equal(edt.corps.seances.length, 2);
    assert.equal((await lire('/api/notifications/user/101/non-lues')).corps.length, 1);
    assert.equal((await lire('/api/annonces')).corps.non_lues, 1);
    assert.equal((await lire('/api/quiz/config')).statut, 404);
  } finally {
    serveur.close();
  }
});
