// Rôle : tests des règles de scripts/verifier-sensible.mjs (garde-fou du dépôt public) : ce qui doit être
// arrêté l'est, les données fictives de la démonstration passent, et aucun constat ne recopie la valeur entière.
import test from 'node:test';
import assert from 'node:assert/strict';
import { REGLES_CHEMIN, REGLES_CONTENU, masquer } from '../verifier-sensible-regles.mjs';

const cheminArrete = (chemin) => REGLES_CHEMIN.filter((r) => r.motif.test(chemin)).map((r) => r.nom);
const contenuArrete = (ligne) => REGLES_CONTENU.filter((r) => r.trouver(ligne)).map((r) => r.nom);

test('archives, tableurs, clés, .env, bases et paquets sont arrêtés par leur nom', () => {
  assert.deepEqual(cheminArrete('docs/export-ecole.zip'), ['archive']);
  assert.deepEqual(cheminArrete('docs/1A-GIL.xlsx'), ['tableur']);
  assert.deepEqual(cheminArrete('backend/.env'), ['environnement']);
  assert.deepEqual(cheminArrete('backend/.env.production'), ['environnement']);
  assert.deepEqual(cheminArrete('deploy/cle-serveur.pem'), ['cle']);
  assert.deepEqual(cheminArrete('mobile/android/app/release.keystore'), ['cle']);
  assert.deepEqual(cheminArrete('.ssh/id_ed25519'), ['cle']);
  assert.deepEqual(cheminArrete('secrets/google-drive.json'), ['identifiants']);
  assert.deepEqual(cheminArrete('sauvegarde-branches.bundle'), ['base']);
  assert.deepEqual(cheminArrete('mobile/build/planner.apk'), ['application']);
});

test('les modèles versionnés passent : .env.example, .env.docker.example, code ordinaire', () => {
  assert.deepEqual(cheminArrete('backend/.env.example'), []);
  assert.deepEqual(cheminArrete('.env.docker.example'), []);
  assert.deepEqual(cheminArrete('backend/services/calendrier/envoiEdt.js'), []);
  assert.deepEqual(cheminArrete('docs/plan/suivi.md'), []);
});

test('un numéro marocain réel est arrêté, sous ses formes écrites', () => {
  for (const ligne of ['"x_studio_telephone_prof": "+212 635816909"', 'tél. 06 61 23 45 67', 'appeler le 0522334455', 'whatsapp +212 6 61 23 45 67', '00212661234567']) {
    assert.ok(contenuArrete(ligne).includes('telephone'), ligne);
  }
});

test('la série fictive, les décimales, les identifiants et les listes de nombres passent', () => {
  for (const ligne of ['telephone: "+212612345678"', "'0612345678'", '0698765432', '"dureeMs": 87311.07189999998', 'id 106612345678901', 'formes 0 5 3 2 1 0 4 4 2 1', 'version 1.0612345679']) {
    assert.ok(!contenuArrete(ligne).includes('telephone'), ligne);
  }
});

test("un export d'Odoo est reconnu à ses champs", () => {
  assert.ok(contenuArrete('  "x_studio_motif_de_report": false,').includes('export-odoo'));
  assert.ok(contenuArrete('  "message_follower_ids": [').includes('export-odoo'));
  assert.ok(contenuArrete('  "access_token": "fc14f239-0000-4000-8000-000000000000",').includes('export-odoo'));
  // Le nom d'un champ cité dans un texte n'est pas un export
  assert.deepEqual(contenuArrete('Le champ x_studio_motif_de_report garde le motif.'), []);
});

test('clés privées et jetons sont arrêtés', () => {
  const fabrique = (debut, n) => debut + 'A1b2C3d4E5'.repeat(10).slice(0, n);
  assert.ok(contenuArrete('-----BEGIN OPENSSH PRIVATE KEY-----').includes('cle-privee'));
  assert.ok(contenuArrete(`cle = "${fabrique('ghp_', 36)}"`).includes('jeton'));
  assert.ok(contenuArrete(`ANTHROPIC_API_KEY=${fabrique('sk-ant-', 40)}`).includes('jeton'));
  assert.ok(contenuArrete(`AKIA${'ABCDEFGHIJKLMNOP'}`).includes('jeton'));
});

test("une adresse avec mot de passe est arrêtée, sauf une valeur d'exemple", () => {
  assert.ok(contenuArrete('mysql://planner:Vraiment-Secret-42@db:3306/ecole').includes('adresse-avec-mot-de-passe'));
  assert.deepEqual(contenuArrete('https://nom:secret@meet.google.com/abc'), []);
  assert.deepEqual(contenuArrete('mysql://root:${DB_PASSWORD}@db/ecole'), []);
});

test('un constat ne recopie jamais la valeur entière', () => {
  assert.equal(masquer('+212635816909'), '+212…');
  const regle = REGLES_CONTENU.find((r) => r.nom === 'telephone');
  assert.equal(regle.trouver('tel +212 635816909').includes('635816909'), false);
});
