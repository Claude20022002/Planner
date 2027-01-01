// Régression UIX-03 : la ligne d'un support, rendue en arabe sous dir="rtl".
// Les actions suivent le flux ; le bouton du menu garde son nom accessible. Le repli français est normal.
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
let LigneSupport;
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
  ({ default: LigneSupport } = await vite.ssrLoadModule('/src/components/espaceCours/LigneSupport.jsx'));
  ({ ThemeProvider } = await vite.ssrLoadModule('@mui/material/styles'));
  ({ construireTheme } = await vite.ssrLoadModule('/src/design-system/themeCharte.js'));
});

after(async () => vite?.close());

const support = {
  id: 3, titre: 'Fiche de TD', type: 'document', type_mime: 'application/pdf',
  visible: true, modifiable: true, dans_bibliotheque: false, taille: 12000,
};

const rendu = (plus = {}) => renderToStaticMarkup(
  createElement(I18nextProvider, { i18n },
    createElement(ThemeProvider, { theme: construireTheme('light', 'ar') },
      createElement('div', { dir: 'rtl' },
        createElement(LigneSupport, {
          support: { ...support, ...plus }, gere: true, sections: [], idSection: 1, premier: true, dernier: true,
          onOuvrir() {}, onAction() {},
        })))),
);

const nomsDesBoutons = (html) => [...html.matchAll(/<button[^>]*aria-label="([^"]*)"/g)].map((m) => m[1]);

test('en rtl, les actions du support suivent le flux, sans ancrage physique', () => {
  const html = rendu();
  for (const regle of html.match(/\{[^}]*text-align:left[^}]*\}/g) ?? []) {
    assert.ok(regle.lastIndexOf('text-align:start') > regle.lastIndexOf('text-align:left'), regle);
  }
  for (const interdit of [/MuiListItemSecondaryAction/, /[;{]right:16px/, /padding-right:48px/]) {
    assert.doesNotMatch(html, interdit, String(interdit));
  }
});

test('le bouton du menu garde son nom accessible', () => {
  assert.deepEqual(nomsDesBoutons(rendu()), ['Actions pour Fiche de TD']);
});

test('le descriptif se lit sous le titre ; sans lui, aucune ligne vide', () => {
  const html = rendu({ description: 'À lire avant lundi.' });
  assert.ok(html.indexOf('Fiche de TD') < html.indexOf('À lire avant lundi.'));
  assert.ok(rendu().length < html.length);
  assert.ok(!rendu().includes('display:block;color'));
});

// Un texte à 60 % d'opacité passe sous le contraste AA : un support masqué n'atténue que son icône.
test("un support masqué garde un texte lisible : l'atténuation reste sur l'icône", () => {
  const html = rendu({ visible: false });
  const opaciteDe = (piece) => {
    const classe = html.match(new RegExp(`class="[^"]*${piece}[^"]*?(css-[\\w-]+)"`))[1];
    return [...html.matchAll(new RegExp(`\\.${classe}\\{[^}]*?[{;]opacity:([\\d.]+)`, 'g'))].map((m) => Number(m[1]));
  };
  assert.deepEqual(opaciteDe('MuiListItemButton-root'), []);
  assert.deepEqual(opaciteDe('MuiListItemIcon-root'), [0.6]);
});
