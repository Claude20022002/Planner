// Vérifie le rendu des résultats étudiants dans les deux modes d'affichage.
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import i18next from 'i18next';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { I18nextProvider } from 'react-i18next';
import { createServer } from 'vite';
import evaluations from '../../i18n/evaluations.fr.js';

let vite;
let LignesResultat;
const i18n = i18next.createInstance();

before(async () => {
  await i18n.init({ lng: 'fr', resources: { fr: { translation: { evaluations } } } });
  vite = await createServer({
    root: fileURLToPath(new URL('../../../', import.meta.url)),
    configFile: false,
    server: { middlewareMode: true, watch: null, ws: false },
    optimizeDeps: { noDiscovery: true, include: [] },
    esbuild: { jsx: 'automatic' },
  });
  ({ default: LignesResultat } = await vite.ssrLoadModule('/src/components/evaluations/LignesResultat.jsx'));
});

after(async () => vite?.close());

const resultat = {
  format: 'unites', moyenne_semestre: '12', echelle: '20', credits_acquis: '3', lignes_modules: [],
  unites: [{
    id_unite: 1, libelle: 'Mathématiques', moyenne: '12', etat: 'valide', credits: '3', credits_acquis: '3', coefficient: '4.5',
    matieres: [
      { id_module: 1, libelle: 'Analyse', moyenne: '13', coefficient: '3', etat: 'valide', epreuves: [
        { id_epreuve: 3, libelle: 'Contrôle écrit', type: 'Écrit', tentative: 1, etat: 'note', note: '13', bareme: '20' },
      ] },
      { id_module: 2, libelle: 'Algèbre', moyenne: '11', coefficient: '2', etat: 'valide', epreuves: [] },
    ],
  }],
};

const rendu = (donnees) => renderToStaticMarkup(createElement(I18nextProvider, { i18n }, createElement(LignesResultat, { resultat: donnees })));

test('sans réglage, le détail affiche les crédits du semestre et du module', () => {
  const html = rendu(resultat);
  assert.match(html, /Crédits acquis/);
  assert.match(html, /3 crédits sur 3/);
  assert.doesNotMatch(html, /Coefficient 4,5/);
  assert.match(html, /Contrôle écrit/);
});

test('en coefficients, le détail présente le module et les deux matières avec leurs notes publiées', () => {
  const html = rendu({ ...resultat, mode_affichage_resultats: 'coefficients' });
  assert.match(html, /Mathématiques[\s\S]*Coefficient 4,5/);
  assert.match(html, /Analyse[\s\S]*13,00[\s\S]*Coefficient 3[\s\S]*Contrôle écrit/);
  assert.match(html, /Algèbre[\s\S]*11,00[\s\S]*Coefficient 2/);
  assert.doesNotMatch(html, /Crédits acquis|crédits sur/);
});

test('une publication historique affiche le coefficient de chaque module', () => {
  const html = rendu({
    mode_affichage_resultats: 'coefficients', moyenne_semestre: '12', credits_acquis: '3',
    lignes_modules: [{ id_module: 1, libelle: 'Analyse', moyenne: '12', coefficient: '2.5', etat: 'valide' }],
  });
  assert.match(html, /Analyse[\s\S]*Coefficient 2,5/);
  assert.doesNotMatch(html, /Crédits acquis/);
});
