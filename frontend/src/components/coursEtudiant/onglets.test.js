/** Rendu des onglets du cours de l'étudiant (COU-16, lot 3) : parties vides absentes, devoir jamais en double, destinations, droite à gauche. */
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import i18next from 'i18next';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { I18nextProvider } from 'react-i18next';
import { MemoryRouter } from 'react-router-dom';
import { createServer } from 'vite';
import ar from '../../i18n/coursEtudiant.ar.js';
import texteFr from '../../i18n/coursEtudiant.fr.js';
import fr from '../../i18n/fr.js';
import questionnairesAr from '../../i18n/questionnaires.ar.js';
import questionnairesFr from '../../i18n/questionnaires.fr.js';

let vite;
let m;
const i18n = i18next.createInstance();

before(async () => {
  await i18n.init({ lng: 'fr', fallbackLng: 'fr', resources: { fr: { translation: { ...fr, coursEtudiant: texteFr, questionnaires: questionnairesFr } }, ar: { translation: { coursEtudiant: ar, questionnaires: questionnairesAr } } }, interpolation: { escapeValue: false } });
  vite = await createServer({
    root: fileURLToPath(new URL('../../../', import.meta.url)),
    configFile: false,
    server: { middlewareMode: true, watch: null, ws: false },
    optimizeDeps: { noDiscovery: true, include: [] },
    esbuild: { jsx: 'automatic' },
  });
  const charger = (chemin) => vite.ssrLoadModule(chemin);
  m = {
    Flux: (await charger('/src/components/coursEtudiant/OngletFlux.jsx')).default,
    Travaux: (await charger('/src/components/coursEtudiant/OngletTravaux.jsx')).default,
    Bandeau: (await charger('/src/components/coursEtudiant/Bandeau.jsx')).default,
    ToastProvider: (await charger('/src/contexts/ToastContext.jsx')).ToastProvider,
    ThemeProvider: (await charger('@mui/material/styles')).ThemeProvider,
    construireTheme: (await charger('/src/design-system/themeCharte.js')).construireTheme,
  };
});
after(async () => vite?.close());

const dans = (jours) => new Date(Date.now() + jours * 86_400_000).toISOString();
const support = (id, titre, plus = {}) => ({ id_support: id, titre, type: 'document', type_mime: 'application/pdf', taille: 430080, createdAt: dans(-id), auteur: { prenom: 'Sara', nom: 'Exemple' }, ...plus });
const devoir = (id, titre, plus = {}) => ({ id, titre, id_cours: 1, date_limite: dans(5), donne_le: dans(-1), rendu: false, note: null, auteur: { nom: 'Exemple' }, ...plus });
const cours = { id_cours: 1, code_cours: 'BD', nom_cours: 'Bases de données', classes: [{ id_groupe: 10, nom_groupe: 'Groupe A' }] };
const vide = { cours, espaces: [], enseignants: [], annonces: [], projets: [], devoirs: [] };
const plein = {
  ...vide,
  enseignants: [{ id_user: 5, prenom: 'Sara', nom: 'Exemple', titre: 'Dr', bureau: 'B2' }, { id_user: 6, nom: 'Sans fiche' }],
  espaces: [{ classe: { nom_groupe: 'Groupe A' }, sections: [
    { id_section: 1, titre: 'Requêtes', nature: 'TP', objectif: 'Écrire une jointure', supports: [support(1, 'Énoncé'), support(2, 'Documentation', { type: 'lien', url: 'https://www.exemple.test/doc' })] },
    { id_section: 2, titre: 'Thème sans contenu', supports: [] },
  ] }],
  annonces: [{ id: 9, titre: 'Apportez votre ordinateur', date: dans(-3) }],
  projets: [{ id_projet: 4, titre: 'Bibliothèque', prochain_jalon: { titre: 'Maquette', date_jalon: '2027-02-01' } }],
  devoirs: [devoir(1, 'Compte rendu', { theme: { id_section: 1, titre: 'Requêtes' } }), devoir(2, 'Exercices', { date_limite: dans(-1) }), devoir(3, 'Schéma', { rendu: true, note: 15, date_limite: dans(-9) })],
};

const rendu = (Composant, props, langue = 'fr') => {
  i18n.changeLanguage(langue);
  return renderToStaticMarkup(h(I18nextProvider, { i18n }, h(m.ThemeProvider, { theme: m.construireTheme('light', langue) }, h(m.ToastProvider, null, h(MemoryRouter, null, h(Composant, props))))));
};
const flux = (donnees, plus = {}, langue) => rendu(m.Flux, { donnees, prochaine: null, sondages: [], onRechargerSondages() {}, onOuvrirSupport() {}, vuLe: null, questions: false, questionsOuvertes: false, ...plus }, langue);
const travaux = (donnees, langue) => rendu(m.Travaux, { donnees, vuLe: dans(-1.5), onOuvrirSupport() {} }, langue);
const compter = (html, texte) => html.split(texte).length - 1;

test('Flux : chaque publication mène à sa page, chaque devoir une seule fois', () => {
  const html = flux(plein, { prochaine: { date: '2027-01-11', heure_debut: '08:30:00', salle: 'B12' } });
  for (const texte of ['Lundi 11 janv., 08:30', 'Prochaine séance, salle B12', 'À venir', 'Publications', 'Devoir : Schéma', 'Support : Énoncé', 'Lien : Documentation', 'Annonce : Apportez votre ordinateur']) assert.ok(html.includes(texte), texte);
  for (const adresse of ['/emploi-du-temps/etudiant?date=2027-01-11', '/annonces/9', '/jeux/devoirs-fichier/1']) assert.ok(html.includes(`href="${adresse}"`), adresse);
  // « À venir » : le retard ouvert et le devoir à rendre ; « Publications » : le rendu. Aucun n'est écrit deux fois
  for (const id of [1, 2, 3]) assert.equal(compter(html, `href="/jeux/devoirs-fichier/${id}"`), 1);
  assert.ok(!html.includes('Devoir : Compte rendu'));
});

test('Flux : chaque prof s’ouvre, même sans fiche (essai du chef, 28 déc.)', () => {
  const html = flux(plein);
  assert.ok(html.includes('Dr Sara Exemple') && html.includes('Sans fiche'));
  assert.equal(compter(html, 'aria-haspopup="dialog"'), 2);
});

test('Flux : un seul devoir à venir, marqué nouveau, et le cours n’est pas dit vide', () => {
  const html = flux({ ...vide, devoirs: [devoir(1, 'Seul')] }, { vuLe: dans(-2) });
  assert.ok(html.includes('À venir') && html.includes('>Nouveau<'));
  assert.ok(!html.includes(texteFr.cours.vide) && !html.includes('Publications'));
});

test('Flux vide : une phrase, aucun titre de partie', () => {
  const html = flux(vide);
  assert.ok(html.includes(texteFr.cours.vide));
  assert.doesNotMatch(html, /<h3|<ul/);
});

test('Flux : panneau des questions ouvert, il est seul', () => {
  const html = flux(plein, { questions: h('p', null, 'panneau'), questionsOuvertes: true });
  assert.ok(html.includes('panneau'));
  assert.doesNotMatch(html, /Publications|À venir|<ul/);
});

const questionnaire = (id, plus = {}) => ({ id_session: id, titre: `Avis ${id}`, anonyme: true, close_le: '2027-02-01', a_repondu: false, modifiable: false, ...plus });

test('Flux : les questionnaires à remplir, sous la prochaine séance, même quand le cours n’a rien d’autre', () => {
  const questionnaires = [questionnaire(7), questionnaire(8, { anonyme: false, a_repondu: true, modifiable: true })];
  const html = flux(vide, { questionnaires });
  for (const texte of ['À remplir', 'Avis 7', 'Anonyme', 'Jusqu’au 1 févr.', 'Nominatif', 'Réponse envoyée', 'Modifier ma réponse']) assert.ok(html.includes(texte), texte);
  for (const id of [7, 8]) assert.equal(compter(html, `href="/quiz/questionnaire/${id}"`), 1);
  assert.equal(compter(html, 'Réponse envoyée'), 1);
  const complet = flux(plein, { questionnaires, prochaine: { date: '2027-01-11', heure_debut: '08:30:00' } });
  assert.ok(complet.indexOf('Lundi 11 janv.') < complet.indexOf('À remplir') && complet.indexOf('À remplir') < complet.indexOf('À venir'));
  assert.ok(!flux(plein).includes('À remplir'));
  assert.ok(!flux(vide, { questionnaires, questions: h('p', null, 'panneau'), questionsOuvertes: true }).includes('À remplir'));
  const arabe = flux(vide, { questionnaires }, 'ar');
  assert.ok(arabe.includes(questionnairesAr.aRemplir) && !arabe.includes('questionnaires.'));
});

test('Flux : vingt publications, puis le bouton des plus anciennes', () => {
  const supports = Array.from({ length: 23 }, (_, i) => support(i + 1, `Fiche ${i + 1}`));
  const html = flux({ ...vide, espaces: [{ classe: {}, sections: [{ id_section: 1, titre: 'T', supports }] }] });
  assert.equal(compter(html, 'Support : '), 20);
  assert.ok(html.includes('Voir les publications plus anciennes'));
  assert.ok(!flux(plein).includes('Voir les publications plus anciennes'));
});

test('Travaux : un thème avec ses devoirs puis ses supports, les autres devoirs, les projets', () => {
  const html = travaux(plein);
  for (const texte of ['Requêtes', 'Travaux pratiques', 'Écrire une jointure', 'PDF, 420 Ko', 'Lien, exemple.test', 'Autres devoirs', 'Rendu, note : 15/20', 'Projet du cours', 'Prochain jalon : Maquette, le 1 févr.']) assert.ok(html.includes(texte), texte);
  assert.ok(html.indexOf('Compte rendu') < html.indexOf('Énoncé'));
  assert.ok(!html.includes('Thème sans contenu'));
  for (const id of [1, 2, 3]) assert.equal(compter(html, `href="/jeux/devoirs-fichier/${id}"`), 1);
  assert.equal(compter(html, '>Nouveau<'), 1);
});

test('Travaux : sans thème « Devoirs », sans rien une phrase, devoirs éteints aucun devoir', () => {
  assert.ok(travaux({ ...vide, devoirs: [devoir(1, 'Seul')] }).includes('>Devoirs<'));
  assert.ok(travaux(vide).includes(texteFr.travaux.vide));
  assert.ok(!travaux({ ...plein, devoirs: [] }).includes('/jeux/devoirs-fichier/'));
  assert.ok(!flux({ ...plein, devoirs: [] }).includes('À venir'));
});

test('en arabe : aucun repli français, aucun placement physique dans nos styles', () => {
  const html = `${flux(plein, {}, 'ar')}${travaux(plein, 'ar')}${rendu(m.Bandeau, { cours }, 'ar')}`;
  assert.ok(html.includes(ar.flux.publications) && html.includes(ar.travaux.autres));
  for (const texte of ['Publications', 'À venir', 'Autres devoirs', 'coursEtudiant.']) assert.ok(!html.includes(texte), texte);
  assert.doesNotMatch(html, /[;{](margin|padding|border)-(left|right):(?!0)|[;{](left|right):|text-align:(left|right)/);
});

test('le descriptif d’un support se lit dans les deux onglets, le poids reste écrit ; celui d’un devoir ne sort pas', () => {
  const phrase = 'À lire avant lundi.';
  const donnees = { ...vide, devoirs: [devoir(3, 'Schéma', { rendu: true, description: 'Consigne longue' })], espaces: [{ classe: {}, sections: [{ id_section: 1, titre: 'T', supports: [support(1, 'Énoncé', { description: phrase }), support(2, 'Corrigé', { description: null })] }] }] };
  for (const langue of ['fr', 'ar']) {
    for (const html of [flux(donnees, {}, langue), travaux(donnees, langue)]) {
      assert.equal(compter(html, `<bdi>${phrase}</bdi>`), 1);
      assert.ok(html.indexOf('Énoncé') < html.indexOf(phrase));
      assert.ok(!html.includes('Consigne longue'));
    }
  }
  assert.ok(travaux(donnees).includes('PDF, 420 Ko'));
});
