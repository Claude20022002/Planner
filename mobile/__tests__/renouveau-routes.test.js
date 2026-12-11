// Rôle : règles des routes du renouveau : les quatre routes existent, chaque clé de texte qu'elles demandent
// existe dans les trois langues, et les données fictives de la galerie couvrent les six états de séance.
import fs from 'fs';
import path from 'path';
import { toLocalISODate } from '../../shared/session.js';
import { decouperJournee } from '../src/accueil/useAccueil';
import { JOURNEE_FICTIVE, SEANCES_FICTIVES } from '../src/renouveau/apercu';
import { STATUTS } from '../src/renouveau/jetons';
import { ESPACE } from '../src/renouveau/textes';

jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

const i18n = require('../src/i18n').default;

const RACINE = path.join(__dirname, '..');
const DOSSIERS = [path.join('src', 'renouveau'), path.join('src', 'app', 'renouveau')];
const ROUTES = ['_layout.jsx', 'index.jsx', 'connexion.jsx', 'tableau.jsx', 'semaine.jsx', 'scan.jsx', 'apercu.jsx'];
const ENTREES = ['connexion', 'tableau', 'semaine', 'scan', 'alertes', 'apercu'];
const VARIANTES = ['titreEcran', 'titre', 'intertitre', 'corps', 'secondaire', 'legende', 'heure', 'compte'];
const TYPES_SEMAINE = ['vacances', 'ferie', 'examen', 'ramadan', 'stage', 'autre'];

const sources = () =>
  DOSSIERS.flatMap((dossier) =>
    fs
      .readdirSync(path.join(RACINE, dossier))
      .filter((nom) => /\.jsx?$/.test(nom))
      .map((nom) => fs.readFileSync(path.join(RACINE, dossier, nom), 'utf8'))
  );

const sansCommentaires = (source) =>
  source
    .split('\n')
    .filter((ligne) => !/^\s*(\/\/|\/\*|\*)/.test(ligne))
    .join('\n');

const hhmm = (instant) => `${String(instant.getHours()).padStart(2, '0')}:${String(instant.getMinutes()).padStart(2, '0')}`;

test('les routes du renouveau existent', () => {
  for (const nom of ROUTES) expect(fs.existsSync(path.join(RACINE, 'src', 'app', 'renouveau', nom))).toBe(true);
});

test('chaque clé de texte demandée existe en français, en anglais et en arabe', () => {
  const cles = new Set();
  for (const source of sources()) {
    for (const [, cle] of sansCommentaires(source).matchAll(/renouveau:([a-zA-Z][a-zA-Z0-9_]*(?:\.[a-zA-Z][a-zA-Z0-9_]*)*)/g)) cles.add(cle);
  }
  // Les clés composées pendant le rendu : une par entrée du hub, une par taille de texte de la galerie, une par type d'événement
  for (const cle of [
    ...ENTREES.flatMap((entree) => [`hub.entrees.${entree}.nom`, `hub.entrees.${entree}.resume`]),
    ...VARIANTES.map((variante) => `apercu.typographie.${variante}`),
    ...TYPES_SEMAINE.map((type) => `semaine.types.${type}`),
  ]) {
    cles.add(cle);
  }
  expect(cles.size).toBeGreaterThan(0);
  for (const langue of ['fr', 'en', 'ar']) {
    // Une clé au pluriel (la cloche) n'existe qu'avec un nombre : on la résout des deux façons
    const manquantes = [...cles].filter((cle) => !i18n.exists(`${ESPACE}:${cle}`, { lng: langue }) && !i18n.exists(`${ESPACE}:${cle}`, { lng: langue, count: 2 }));
    expect({ langue, manquantes }).toEqual({ langue, manquantes: [] });
  }
});

test('les six séances fictives couvrent les six états, à la date du jour', () => {
  expect([...SEANCES_FICTIVES.map((seance) => seance.status)].sort()).toEqual([...STATUTS].sort());
  const aujourdhui = toLocalISODate(new Date());
  for (const seance of SEANCES_FICTIVES) {
    expect({ id: seance.id, date: seance.date, debut: seance.startLabel, fin: seance.endLabel }).toEqual({
      id: seance.id,
      date: aujourdhui,
      debut: hhmm(seance.start),
      fin: hhmm(seance.end),
    });
    expect({ id: seance.id, complete: Boolean(seance.course && seance.room && seance.courseType) }).toEqual({ id: seance.id, complete: true });
  }
});

test("la journée d'essai est celle que produit le découpage de l'application", () => {
  const { vedette, duJour } = decouperJournee(SEANCES_FICTIVES, JOURNEE_FICTIVE.maintenant);
  expect({ vedette, duJour }).toEqual({ vedette: JOURNEE_FICTIVE.vedette, duJour: [...JOURNEE_FICTIVE.duJour] });
  expect(JOURNEE_FICTIVE.changements.every((alerte) => Boolean(alerte.id_notification && alerte.titre))).toBe(true);
});

test("les états de séance demandés par les fiches existent dans l'application", () => {
  for (const statut of STATUTS) for (const langue of ['fr', 'en']) expect(i18n.exists(`status.${statut}`, { lng: langue })).toBe(true);
});
