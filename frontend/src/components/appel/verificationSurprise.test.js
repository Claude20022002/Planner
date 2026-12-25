// Régression UIX-03 : la ligne de vérification surprise, rendue en arabe sous dir="rtl".
// Les actions suivent le flux ; les boutons gardent leur nom accessible. Le repli français est normal.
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
let LigneVerification;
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
  ({ LigneVerification } = await vite.ssrLoadModule('/src/components/appel/VerificationSurprise.jsx'));
  ({ ThemeProvider } = await vite.ssrLoadModule('@mui/material/styles'));
  ({ construireTheme } = await vite.ssrLoadModule('/src/design-system/themeCharte.js'));
});

after(async () => vite?.close());

const etudiant = { id_user: 1, nom: 'Benali', prenom: 'Sara' };

const rendu = (resultat) => renderToStaticMarkup(
  createElement(I18nextProvider, { i18n },
    createElement(ThemeProvider, { theme: construireTheme('light', 'ar') },
      createElement('div', { dir: 'rtl' },
        createElement(LigneVerification, { etudiant, resultat, onConstater() {} })))),
);

const nomsDesBoutons = (html) => [...html.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/g)].map((m) => {
  const aria = m[1].match(/aria-label="([^"]*)"/);
  // Le texte du bouton : les morceaux entre les balises (lecture d'un rendu de test, pas un nettoyage)
  return aria ? aria[1] : m[2].split(/<[^>]*>/).join('').trim();
});

test('en rtl, les actions de la vérification suivent le flux, sans ancrage physique', () => {
  const html = rendu(undefined);
  for (const regle of html.match(/\{[^}]*text-align:left[^}]*\}/g) ?? []) {
    assert.ok(regle.lastIndexOf('text-align:start') > regle.lastIndexOf('text-align:left'), regle);
  }
  // MUI écrit encore padding-right dans les styles de base des boutons : on interdit l'ancrage
  // de secondaryAction (right:16px, padding-right:48px), pas ces valeurs de thème.
  for (const interdit of [/MuiListItemSecondaryAction/, /[;{]right:16px/, /padding-right:48px/]) {
    assert.doesNotMatch(html, interdit, String(interdit));
  }
});

test('les boutons Présent et Absent gardent leur nom accessible', () => {
  assert.deepEqual(nomsDesBoutons(rendu(undefined)), ['Présent', 'Absent']);
});
