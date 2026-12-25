// Régression UIX-03 (page 8, Mes notifications) : rendu en arabe, dir="rtl".
// Le liseré suit le sens de lecture (RI-41) et chaque bouton nomme sa notification (WCAG 2.4.6).
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import i18next from 'i18next';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { I18nextProvider } from 'react-i18next';
import { createServer } from 'vite';
import notifsAr from '../../i18n/notifs.ar.js';

let vite;
let LigneNotification;
let ThemeProvider;
let construireTheme;
const i18n = i18next.createInstance();

before(async () => {
  await i18n.init({ lng: 'ar', resources: { ar: { translation: { notifs: notifsAr } } } });
  vite = await createServer({
    root: fileURLToPath(new URL('../../../', import.meta.url)),
    configFile: false,
    server: { middlewareMode: true, watch: null, ws: false },
    optimizeDeps: { noDiscovery: true, include: [] },
    esbuild: { jsx: 'automatic' },
  });
  ({ default: LigneNotification } = await vite.ssrLoadModule('/src/components/notifications/LigneNotification.jsx'));
  ({ ThemeProvider } = await vite.ssrLoadModule('@mui/material/styles'));
  ({ construireTheme } = await vite.ssrLoadModule('/src/design-system/themeCharte.js'));
});

after(async () => vite?.close());

const notification = (id, titre) => ({
  id_notification: id, titre, message: 'رسالة', type_notification: 'info',
  lue: false, lien: '/emploi-du-temps', date_envoi: '2026-12-24T09:00:00Z',
});

const rendu = (notif) => renderToStaticMarkup(
  createElement(I18nextProvider, { i18n },
    createElement(ThemeProvider, { theme: construireTheme('light', 'ar') },
      createElement('div', { dir: 'rtl' },
        createElement(LigneNotification, { notif, derniere: true, onOuvrir() {}, onMarquerLu() {} })))),
);

const nomsDesBoutons = (html) => [...html.matchAll(/<button[^>]*aria-label="([^"]*)"/g)].map((m) => m[1]);

test('en rtl, le liseré, l’alignement et les actions suivent le sens de lecture', () => {
  const html = rendu(notification(1, 'تغيير القاعة'));
  assert.match(html, /border-inline-start:4px solid/);
  // MUI écrit `text-align:left` dans ses styles de base : le `sx` le remplace plus loin dans la même règle
  for (const regle of html.match(/\{[^}]*text-align:left[^}]*\}/g) ?? []) {
    assert.ok(regle.lastIndexOf('text-align:start') > regle.lastIndexOf('text-align:left'), regle);
  }
  // Ni liseré à gauche, ni actions posées à droite par `secondaryAction` (MUI : right:16px, padding-right:48px)
  for (const interdit of [/border-left/, /border-right/, /MuiListItemSecondaryAction/, /[;{]right:16px/, /padding-right:48px/]) {
    assert.doesNotMatch(html, interdit, String(interdit));
  }
});

test('les boutons portent le titre de leur notification, en arabe', () => {
  const noms = nomsDesBoutons(rendu(notification(1, 'تغيير القاعة')));
  assert.deepEqual(noms, ['فتح: تغيير القاعة', 'تعليم كمقروء: تغيير القاعة']);
});

test('deux notifications ne donnent jamais deux boutons du même nom', () => {
  const noms = [
    ...nomsDesBoutons(rendu(notification(1, 'تغيير القاعة'))),
    ...nomsDesBoutons(rendu(notification(2, 'حصة ملغاة'))),
  ];
  assert.equal(new Set(noms).size, noms.length);
});
