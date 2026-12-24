// Régression UIX-03 : la ligne de la fenêtre Bibliothèque, rendue en arabe sous dir="rtl".
// Les actions suivent le flux ; le bouton garde son nom accessible. Le repli français est normal.
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import i18next from 'i18next';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { I18nextProvider } from 'react-i18next';
import { createServer } from 'vite';
import fr from '../../i18n/fr.js';

let vite;
let LigneBibliotheque;
let ThemeProvider;
let construireTheme;
const i18n = i18next.createInstance();

before(async () => {
  await i18n.init({ lng: 'ar', fallbackLng: 'fr', resources: { fr: { translation: fr } } });
  vite = await createServer({
    root: fileURLToPath(new URL('../../../', import.meta.url)),
    configFile: false,
    server: { middlewareMode: true, watch: null, ws: false },
    optimizeDeps: { noDiscovery: true, include: [] },
    esbuild: { jsx: 'automatic' },
  });
  ({ LigneBibliotheque } = await vite.ssrLoadModule('/src/components/espaceCours/BibliothequeDialog.jsx'));
  ({ ThemeProvider } = await vite.ssrLoadModule('@mui/material/styles'));
  ({ construireTheme } = await vite.ssrLoadModule('/src/design-system/themeCharte.js'));
});

after(async () => vite?.close());

const documentBiblio = { id: 7, titre: 'Cours de mécanique', module: { code: 'MEC1', name: 'Mécanique' } };

const rendu = () => renderToStaticMarkup(
  createElement(I18nextProvider, { i18n },
    createElement(ThemeProvider, { theme: construireTheme('light', 'ar') },
      createElement('div', { dir: 'rtl' },
        createElement(LigneBibliotheque, { document: documentBiblio, enCours: null, onEpingler() {} })))),
);

const nomsDesBoutons = (html) => [...html.matchAll(/<button[^>]*aria-label="([^"]*)"/g)].map((m) => m[1]);

test('en rtl, les actions de la Bibliothèque suivent le flux, sans ancrage physique', () => {
  const html = rendu();
  assert.match(html, /padding-inline-end:112px/);
  for (const regle of html.match(/\{[^}]*text-align:left[^}]*\}/g) ?? []) {
    assert.ok(regle.lastIndexOf('text-align:start') > regle.lastIndexOf('text-align:left'), regle);
  }
  // pr: 14 valait padding-right:112px ; MUI écrit encore padding-right dans les boutons.
  for (const interdit of [/MuiListItemSecondaryAction/, /[;{]right:16px/, /padding-right:48px/, /padding-right:112px/]) {
    assert.doesNotMatch(html, interdit, String(interdit));
  }
});

test('le bouton d’épinglage garde son nom accessible', () => {
  assert.deepEqual(nomsDesBoutons(rendu()), ['Ajouter Cours de mécanique à la section']);
});
