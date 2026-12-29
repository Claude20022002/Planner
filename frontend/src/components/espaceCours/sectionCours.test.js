// MOB-24, lot C : une section rendue pour l'enseignant montre sa nature et son objectif, comme du texte, et rien de vide sinon.
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import i18next from 'i18next';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { I18nextProvider } from 'react-i18next';
import { createServer } from 'vite';
import fr from '../../i18n/fr.js';
import coursEtudiant from '../../i18n/coursEtudiant.fr.js';

let vite;
let SectionCours;
let ThemeProvider;
let construireTheme;
const i18n = i18next.createInstance();

before(async () => {
  await i18n.init({ lng: 'fr', fallbackLng: 'fr', resources: { fr: { translation: { ...fr, coursEtudiant } } } });
  vite = await createServer({
    root: fileURLToPath(new URL('../../../', import.meta.url)),
    configFile: false,
    server: { middlewareMode: true, watch: null, ws: false },
    optimizeDeps: { noDiscovery: true, include: [] },
    esbuild: { jsx: 'automatic' },
  });
  ({ default: SectionCours } = await vite.ssrLoadModule('/src/components/espaceCours/SectionCours.jsx'));
  ({ ThemeProvider } = await vite.ssrLoadModule('@mui/material/styles'));
  ({ construireTheme } = await vite.ssrLoadModule('/src/design-system/themeCharte.js'));
});

after(async () => vite?.close());

const section = { id_section: 4, titre: 'Requêtes', nature: 'TP', objectif: 'Écrire <b>une jointure</b>.', visible: true, supports: [] };
const rendu = (plus = {}) => renderToStaticMarkup(
  createElement(I18nextProvider, { i18n },
    createElement(ThemeProvider, { theme: construireTheme('light', 'fr') },
      createElement(SectionCours, {
        section: { ...section, ...plus }, sections: [], gere: false, premiere: true, derniere: true,
        onOuvrir() {}, onActionSupport() {}, onActionSection() {}, onRecharger() {},
      }))),
);

test('la nature et l\'objectif se lisent ; une balise reste du texte', () => {
  const html = rendu();
  assert.match(html, /Travaux pratiques/);
  assert.match(html, /Écrire &lt;b&gt;une jointure&lt;\/b&gt;\./);
});

test('sans nature ni objectif, ou avec une nature inconnue, rien ne s\'ajoute', () => {
  for (const nature of [null, 'Atelier']) {
    const html = rendu({ nature, objectif: null });
    assert.match(html, /Requêtes/);
    assert.doesNotMatch(html, /MuiChip|natures|jointure/);
  }
});
