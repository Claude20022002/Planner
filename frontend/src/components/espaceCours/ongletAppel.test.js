// Régression UIX-03 : la ligne d'une séance de l'onglet Appel, rendue en arabe sous dir="rtl".
// Les actions suivent le flux ; les boutons gardent leur nom accessible. Le repli français est normal.
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import i18next from 'i18next';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { I18nextProvider } from 'react-i18next';
import { MemoryRouter } from 'react-router-dom';
import { createServer } from 'vite';
import fr from '../../i18n/fr.js';
import { fr as appelHorsLigneFr } from '../../i18n/appelHorsLigne.js';

let vite;
let LigneSeanceAppel;
let ThemeProvider;
let construireTheme;
let AuthProvider;
let ToastProvider;
const i18n = i18next.createInstance();

before(async () => {
  await i18n.init({
    lng: 'ar',
    fallbackLng: 'fr',
    resources: { fr: { translation: { ...fr, appelHorsLigne: appelHorsLigneFr } } },
  });
  vite = await createServer({
    root: fileURLToPath(new URL('../../../', import.meta.url)),
    configFile: false,
    server: { middlewareMode: true, watch: null, ws: false },
    optimizeDeps: { noDiscovery: true, include: [] },
    esbuild: { jsx: 'automatic' },
  });
  ({ LigneSeanceAppel } = await vite.ssrLoadModule('/src/components/espaceCours/OngletAppel.jsx'));
  ({ ThemeProvider } = await vite.ssrLoadModule('@mui/material/styles'));
  ({ construireTheme } = await vite.ssrLoadModule('/src/design-system/themeCharte.js'));
  ({ AuthProvider } = await vite.ssrLoadModule('/src/contexts/AuthContext.jsx'));
  ({ ToastProvider } = await vite.ssrLoadModule('/src/contexts/ToastContext.jsx'));
});

after(async () => vite?.close());

const seance = {
  id_affectation: 12, date: '2026-12-24', heure_debut: '08:00', heure_fin: '10:00',
  salle: 'A1', appel: 'a_faire',
};

const rendu = () => renderToStaticMarkup(
  createElement(I18nextProvider, { i18n },
    createElement(ThemeProvider, { theme: construireTheme('light', 'ar') },
      createElement(MemoryRouter, null,
        createElement(AuthProvider, null,
          createElement(ToastProvider, null,
            createElement('div', { dir: 'rtl' },
              createElement(LigneSeanceAppel, {
                seance, derniere: true, ouvrable: true, local: null, preparable: true,
                date: 'jeudi 24 décembre', bilan: 'Appel à faire', etat: 'a_faire',
              }))))))),
);

const nomsDesBoutons = (html) => [...html.matchAll(/<button[^>]*aria-label="([^"]*)"/g)].map((m) => m[1]);

test('en rtl, les actions de la séance suivent le flux, sans ancrage physique', () => {
  const html = rendu();
  for (const regle of html.match(/\{[^}]*text-align:left[^}]*\}/g) ?? []) {
    assert.ok(regle.lastIndexOf('text-align:start') > regle.lastIndexOf('text-align:left'), regle);
  }
  // Plus de réserve pour l'action : ni 112, 72 ou 32 px, ni l'ancrage de secondaryAction.
  // MUI écrit encore padding-right dans les styles de base des boutons.
  for (const interdit of [
    /MuiListItemSecondaryAction/,
    /[;{]right:16px/,
    /padding-right:48px/,
    /padding-right:112px/,
    /padding-right:72px/,
    /padding-right:32px/,
    /padding-inline-end:112px/,
    /padding-inline-end:72px/,
    /padding-inline-end:32px/,
    /margin-right:32px/,
    /margin-inline-end:32px/,
  ]) {
    assert.doesNotMatch(html, interdit, String(interdit));
  }
});

test('les boutons préparer et imprimer gardent leur nom accessible', () => {
  assert.deepEqual(nomsDesBoutons(rendu()), ['Appel hors ligne', 'Imprimer la liste d’appel']);
});
