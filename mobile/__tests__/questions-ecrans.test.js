/**
 * Contrats des écrans de questions : la liste vient de donnees.js, l'envoi réessaie
 * avec la même référence, le détail du cours mène aux trois routes.
 */
import fs from 'fs';
import path from 'path';

const src = path.join(__dirname, '..', 'src');
const lire = (...p) => fs.readFileSync(path.join(src, ...p), 'utf8');

const index = lire('app', 'questions', '[classe]', 'index.jsx');
const fil = lire('app', 'questions', '[classe]', '[fil].jsx');
const poser = lire('app', 'questions', '[classe]', 'poser.jsx');
const questions = [index, fil, poser, lire('questions', 'api.js'), lire('questions', 'logique.js'), lire('questions', 'textes.js')].join('\n');

test('la liste importe chargerFilsQuestions et ne la réécrit pas', () => {
  expect(index).toMatch(/import \{ chargerFilsQuestions \} from '\.\.\/\.\.\/\.\.\/api\/donnees'/);
  expect(index).not.toMatch(/export const chargerFilsQuestions/);
});

test('poser : même référence, indicateur dans le bouton, refus hors ligne, moment rare', () => {
  expect(poser).toMatch(/reference_demande: reference\.current\.valeur/);
  // Le moment rare se joue sur la liste où l'on revient : la coche y vibre et s'annonce une fois (EnvoiReussi)
  expect(poser).toMatch(/await poserQuestion\([\s\S]*laisserMessage\('questions', tx\.poser\.envoyee\);\s*router\.back\(\)/);
  expect(index).toMatch(/useMessageLaisse\('questions'\)/);
  expect(index).toMatch(/<EnvoiReussi>\{message\}<\/EnvoiReussi>/);
  expect(poser).toMatch(/getNetworkStateAsync/);
  expect(poser).toMatch(/ActivityIndicator/);
  expect(poser).toMatch(/w-full/);
});

test('les trois écrans disent la phrase de confidentialité, sans en-tête sur mesure', () => {
  for (const ecran of [index, fil, poser]) expect(ecran).toMatch(/tx\.confidentialite/);
  expect(questions).not.toMatch(/X-Reference-Demande/);
});

test('le détail du cours mène aux trois routes des questions, qui existent', () => {
  const bloc = lire('seance', 'BlocQuestions.jsx');
  expect(bloc).toMatch(/export const ECRAN_QUESTIONS = true/);
  for (const route of ['/questions/[classe]', '/questions/[classe]/[fil]', '/questions/[classe]/poser']) expect(bloc).toContain(`'${route}'`);
});
