/** Remise en ordre : « Garder cet ordre » apparaît tant qu'il n'y a pas de réponse, et enregistre l'ordre affiché. */
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import i18next from 'i18next';
import { Children, createElement as h, isValidElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { I18nextProvider } from 'react-i18next';
import { createServer } from 'vite';
import studio from '../../../i18n/studio.fr.js';

let vite;
let ReponseOrdre;
const i18n = i18next.createInstance();
const LIBELLE = 'Garder cet ordre';

before(async () => {
  await i18n.init({ lng: 'fr', resources: { fr: { translation: { studio } } } });
  vite = await createServer({ root: fileURLToPath(new URL('../../../../', import.meta.url)), configFile: false, server: { middlewareMode: true, watch: null, ws: false }, optimizeDeps: { noDiscovery: true, include: [] }, esbuild: { jsx: 'automatic' } });
  ({ ReponseOrdre } = await vite.ssrLoadModule('/src/components/studio/reponses/ReponsesInteractives.jsx'));
});
after(async () => vite?.close());

const question = { elements: [{ id: 'r1', texte: 'Liaison' }, { id: 'r2', texte: 'Physique' }] };

const chercher = (noeud) => {
  if (!isValidElement(noeud)) return null;
  if (noeud.props.children === LIBELLE) return noeud;
  for (const enfant of Children.toArray(noeud.props.children)) {
    const trouve = chercher(enfant);
    if (trouve) return trouve;
  }
  return null;
};

/** Rend le composant ; donne la page et le bouton, avec son action. */
const rendu = (props) => {
  let bouton = null;
  const Sonde = () => {
    const arbre = ReponseOrdre({ question, valeur: null, onChange: () => {}, desactive: false, correction: null, ...props });
    bouton = chercher(arbre);
    return arbre;
  };
  const html = renderToStaticMarkup(h(I18nextProvider, { i18n }, h(Sonde)));
  return { html, bouton };
};

test('sans réponse, le bouton est là et enregistre l’ordre affiché', () => {
  const recues = [];
  const { html, bouton } = rendu({ onChange: (v) => recues.push(v) });
  assert.match(html, new RegExp(`<button[^>]*>${LIBELLE}`));
  bouton.props.onClick();
  assert.deepEqual(recues, [['r1', 'r2']]);
});

test('avec une réponse, ou quand la question ne se modifie plus, il n’y est pas', () => {
  for (const props of [{ valeur: ['r2', 'r1'] }, { desactive: true }]) assert.doesNotMatch(rendu(props).html, new RegExp(LIBELLE));
});
