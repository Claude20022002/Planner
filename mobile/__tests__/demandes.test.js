// Rôle : l'étudiant ne voit que ses demandes, le motif et le retrait suivent l'état, le texte à 200 % tient à 320 px.
import fs from 'fs';
import path from 'path';
import {
  corpsCreation, dispositionDemande, HAUTEUR_DOIGT, motifDe, octetsDocument, rangerDemandes, retraitPermis,
} from '../src/documents/demandes';

const lire = (...parties) => fs.readFileSync(path.join(__dirname, '..', 'src', ...parties), 'utf8');

const ECRANS = [
  ['app', 'documents', 'index.jsx'],
  ['app', 'documents', 'demander.jsx'],
  ['app', 'demandes', '[id].jsx'],
  ['documents', 'demandes.js'],
  ['documents', 'demandesApi.js'],
];

const MOTIF = { motif_code: 'piece_manquante', motif_libelle: 'Pièce manquante', motif_texte: 'Apportez la pièce demandée.' };

test('le corps d’une création n’envoie jamais l’identifiant du compte', () => {
  const corps = corpsCreation({ idModele: 1, usage: '  stage  ', id_user: 12, etudiant: 'Karim' });
  expect(corps).toEqual({ id_modele: 1, usage: 'stage' });
  expect(corps).not.toHaveProperty('id_user');
  expect(corpsCreation({ idModele: 2, usage: '   ' })).toEqual({ id_modele: 2 });
});

test('les écrans et le client n’écrivent pas l’identifiant du compte, ni un geste de la scolarité', () => {
  for (const parties of ECRANS) {
    const source = lire(...parties);
    expect(source).not.toMatch(/id_user/);
    expect(source).not.toMatch(/\/(prendre|bloquer|debloquer|refuser|delivrer)\b/);
    expect(source).not.toMatch(/montant|solde|€/);
  }
  const api = lire('documents', 'demandesApi.js');
  expect(api).toMatch(/planner\('\/demandes-documents'\)/);
  expect(api).not.toMatch(/demandes-documents[^'`]*\?/);
});

test('le motif n’apparaît que pour une demande bloquée ou refusée', () => {
  expect(motifDe('fr', 'bloquee', MOTIF)).toEqual({ libelle: 'Document manquant', texte: 'Apportez la pièce demandée.' });
  expect(motifDe('fr', 'refusee', MOTIF).libelle).toBe('Document manquant');
  for (const etat of ['envoyee', 'en_cours', 'prete', 'retiree']) {
    expect(motifDe('fr', etat, MOTIF)).toBeNull();
  }
  expect(motifDe('en', 'bloquee', { motif_code: 'situation_financiere', motif_texte: 'Passez au guichet.' }).libelle).toBe('Financial situation');
});

test('retirer n’est proposé qu’en envoyée ou bloquée', () => {
  expect(retraitPermis('envoyee')).toBe(true);
  expect(retraitPermis('bloquee')).toBe(true);
  for (const etat of ['en_cours', 'prete', 'refusee', 'retiree']) expect(retraitPermis(etat)).toBe(false);
  const suivi = lire('app', 'demandes', '[id].jsx');
  expect(suivi).toMatch(/retraitPermis\(demande\?\.etat\)/);
  expect(suivi).toMatch(/peutRetirer \?/);
});

test('la liste sépare les demandes en cours, les documents prêts et les terminées', () => {
  const rang = rangerDemandes([
    { id: 1, etat: 'envoyee' },
    { id: 2, etat: 'prete' },
    { id: 3, etat: 'bloquee' },
    { id: 4, etat: 'refusee' },
    { id: 5, etat: 'en_cours' },
    { id: 6, etat: 'retiree' },
  ]);
  expect(rang.cours.map((d) => d.id)).toEqual([1, 3, 5]);
  expect(rang.prets.map((d) => d.id)).toEqual([2]);
  expect(rang.terminees.map((d) => d.id)).toEqual([4, 6]);
});

test('sans poids connu, aucun lien de fichier', () => {
  expect(octetsDocument({ titre: 'Certificat' })).toBeNull();
  expect(octetsDocument({ taille: 0 })).toBeNull();
  expect(octetsDocument({ fichier: { taille: 1200 } })).toBe(1200);
  const suivi = lire('app', 'demandes', '[id].jsx');
  expect(suivi).toMatch(/octets \? <Text/);
  expect(suivi.indexOf('octets ?')).toBeLessThan(suivi.indexOf('tx.ouvrir'));
});

test('à 320 px et texte à 200 %, la carte s’empile et le bouton reste à hauteur de doigt', () => {
  expect(dispositionDemande(320, 2)).toEqual({ empile: true, hauteurBouton: HAUTEUR_DOIGT });
  expect(HAUTEUR_DOIGT).toBeGreaterThanOrEqual(48);
  expect(dispositionDemande(400, 1).empile).toBe(false);
  expect(lire('ui', 'PiedAction.jsx')).toMatch(/min-h-12/);
  for (const parties of [['app', 'documents', 'index.jsx'], ['app', 'demandes', '[id].jsx']]) {
    const source = lire(...parties);
    expect(source).toMatch(/dispositionDemande/);
    // Le bouton de la liste est commun : PiedAction, fixe en bas de l'écran
    expect(/min-h-12|<PiedAction/.test(source)).toBe(true);
    const plafonds = source.match(/maxFontSizeMultiplier=\{(\d+(?:\.\d+)?)\}/g) || [];
    for (const plafond of plafonds) expect(Number(plafond.match(/[\d.]+/)[0])).toBeGreaterThanOrEqual(2);
  }
  const demande = lire('app', 'documents', 'demander.jsx');
  expect(demande).toMatch(/ChampListe/);
  expect(lire('ui', 'ChampListe.jsx')).toMatch(/min-h-12/);
  expect(/min-h-12|<PiedAction|<BoutonEnvoi/.test(demande)).toBe(true);
});
