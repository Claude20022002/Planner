/** Ouverture d'un support (COU-16, lot 3) : le même hook pour le prof et l'étudiant ; onglet bloqué, lien et refus se comportent comme avant. */
import assert from 'node:assert/strict';
import { after, before, beforeEach, test } from 'node:test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import i18next from 'i18next';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { I18nextProvider } from 'react-i18next';
import { createServer } from 'vite';
import fr from '../i18n/fr.js';

let vite;
let hook;
let api;
let ToastProvider;
const i18n = i18next.createInstance();
const src = fileURLToPath(new URL('../', import.meta.url));

before(async () => {
  await i18n.init({ lng: 'fr', resources: { fr: { translation: fr } } });
  vite = await createServer({ root: fileURLToPath(new URL('../../', import.meta.url)), configFile: false, server: { middlewareMode: true, watch: null, ws: false }, optimizeDeps: { noDiscovery: true, include: [] }, esbuild: { jsx: 'automatic' } });
  ({ default: hook } = await vite.ssrLoadModule('/src/hooks/useOuvrirSupport.js'));
  ({ espaceCoursAPI: api } = await vite.ssrLoadModule('/src/services/espaceCours.js'));
  ({ ToastProvider } = await vite.ssrLoadModule('/src/contexts/ToastContext.jsx'));
});
after(async () => vite?.close());

let fenetre;
beforeEach(() => {
  fenetre = { opener: 'page', location: { href: '' }, fermee: false, close() { this.fermee = true; } };
  globalThis.window = { open: () => fenetre, location: { assign(url) { this.vers = url; } } };
});

const obtenir = () => {
  let ouvrir;
  const Sonde = () => {
    ouvrir = hook();
    return null;
  };
  renderToStaticMarkup(h(I18nextProvider, { i18n }, h(ToastProvider, null, h(Sonde))));
  return ouvrir;
};

test('un lien s’ouvre dans un nouvel onglet, sans accès à cette page', async () => {
  api.ouvrir = async (id) => ({ url: `https://exemple.test/${id}` });
  await obtenir()({ id_support: 4, type: 'lien' });
  assert.deepEqual([fenetre.opener, fenetre.location.href], [null, 'https://exemple.test/4']);
});

test('onglet bloqué : le lien s’ouvre dans la page', async () => {
  globalThis.window.open = () => null;
  api.ouvrir = async () => ({ url: 'https://exemple.test/a' });
  await obtenir()({ id_support: 4, type: 'lien' });
  assert.equal(globalThis.window.location.vers, 'https://exemple.test/a');
});

test('lien refusé : l’onglet vide se ferme et rien ne casse', async () => {
  api.ouvrir = async () => { throw new Error('refus'); };
  await assert.doesNotReject(obtenir()({ id_support: 4, type: 'lien' }));
  assert.equal(fenetre.fermee, true);
});

test('document illisible par la page : son adresse s’ouvre dans un onglet', async () => {
  const lire = globalThis.fetch;
  globalThis.fetch = async () => { throw new TypeError('CORS'); };
  api.ouvrir = async () => ({ url: 'https://exemple.test/doc' });
  try {
    await obtenir()({ id_support: 4, type: 'document', titre: 'Fiche' });
  } finally {
    globalThis.fetch = lire;
  }
  assert.equal(fenetre.location.href, 'https://exemple.test/doc');
});

test('le prof et l’étudiant passent par le même hook', () => {
  for (const fichier of ['hooks/useEspaceCours.js', 'pages/CoursEtudiant.jsx']) {
    const code = readFileSync(`${src}${fichier}`, 'utf8');
    assert.match(code, /useOuvrirSupport\(\)/, fichier);
    assert.doesNotMatch(code, /telechargerDocument/, fichier);
  }
});
