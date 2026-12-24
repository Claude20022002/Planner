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

const ipv4 = (...octets) => octets.join('.');

test('une adresse IPv4 publique fictive est trouvée et masquée', () => {
  const publique = ipv4(11, 22, 33, 44);
  const regle = REGLES_CONTENU.find((r) => r.nom === 'adresse-ip');
  const trouve = regle.trouver(`hôte ${publique}`);
  assert.ok(contenuArrete(`hôte ${publique}`).includes('adresse-ip'));
  assert.equal(trouve, masquer(publique));
  assert.equal(trouve.includes(publique), false);
});

test('les plages privées, réservées, de documentation et les masques passent', () => {
  const ignorees = [
    ipv4(10, 1, 2, 3),
    ipv4(172, 16, 0, 1),
    ipv4(172, 31, 255, 254),
    ipv4(192, 168, 0, 1),
    ipv4(127, 0, 0, 1),
    ipv4(0, 0, 0, 0),
    ipv4(169, 254, 1, 1),
    ipv4(100, 64, 0, 1),
    ipv4(100, 127, 255, 254),
    ipv4(224, 0, 0, 1),
    ipv4(240, 0, 0, 1),
    ipv4(192, 0, 2, 1),
    ipv4(198, 51, 100, 1),
    ipv4(203, 0, 113, 1),
    ipv4(255, 255, 255, 0),
    ipv4(255, 0, 0, 0),
  ];
  for (const adresse of ignorees) {
    assert.ok(!contenuArrete(`réseau ${adresse}`).includes('adresse-ip'), adresse);
  }
});

test('un numéro de version à cinq nombres et un « v » collé passent', () => {
  assert.ok(!contenuArrete(`version ${ipv4(1, 2, 3, 4)}.5`).includes('adresse-ip'));
  assert.ok(!contenuArrete(`outil v${ipv4(11, 22, 33, 44)}`).includes('adresse-ip'));
});

test('une adresse IPv4 publique fictive en fin de phrase est trouvée', () => {
  const publique = ipv4(11, 22, 33, 44);
  assert.ok(contenuArrete(`Le service écoute ${publique}.`).includes('adresse-ip'));
});
