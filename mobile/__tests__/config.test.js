/**
 * Adresse de la plateforme lue à chaque appel (MOB-07, étape 1) : adresse proposée par la
 * construction, changement d'installation en mémoire, HTTPS obligatoire hors développement,
 * et aucune autre lecture de EXPO_PUBLIC_API_URL dans le code de l'application.
 */
const fs = require('fs');
const path = require('path');

const charger = (adresse) => {
  jest.resetModules();
  if (adresse === undefined) delete process.env.EXPO_PUBLIC_API_URL;
  else process.env.EXPO_PUBLIC_API_URL = adresse;
  return require('../src/config');
};

const devAvant = global.__DEV__;
afterEach(() => {
  global.__DEV__ = devAvant;
});

test("l'adresse de la construction est l'adresse proposée, sans barre finale", () => {
  const config = charger('https://planner.exemple.org/');
  expect(config.ADRESSE_PROPOSEE).toBe('https://planner.exemple.org');
  expect(config.origine()).toBe('https://planner.exemple.org');
  expect(config.apiPlanner()).toBe('https://planner.exemple.org/api');
  expect(config.apiBiblio).toBeUndefined();
  expect(fs.readFileSync(path.join(__dirname, '..', 'src', 'config.js'), 'utf8')).not.toMatch(/\/biblio\/api/);
});

test('sans adresse dans la construction, aucune installation et aucun appel possible', () => {
  const config = charger(undefined);
  expect(config.ADRESSE_PROPOSEE).toBeNull();
  expect(config.origine()).toBeNull();
  expect(config.configurationSure()).toBe(false);
});

test("l'installation choisie remplace l'adresse proposée à chaque lecture", () => {
  const config = charger('https://a.exemple.org');
  config.definirOrigine('https://b.exemple.org/');
  expect(config.origine()).toBe('https://b.exemple.org');
  expect(config.apiPlanner()).toBe('https://b.exemple.org/api');
  config.definirOrigine(null);
  expect(config.origine()).toBeNull();
});

test('hors développement, une adresse http:// est refusée', () => {
  const config = charger('http://192.168.1.10');
  global.__DEV__ = false;
  expect(config.configurationSure()).toBe(false);
  config.definirOrigine('https://planner.exemple.org');
  expect(config.configurationSure()).toBe(true);
  global.__DEV__ = true;
  config.definirOrigine('http://192.168.1.10');
  expect(config.configurationSure()).toBe(true);
});

test("aucun fichier de l'application ne lit EXPO_PUBLIC_API_URL hors de config.js", () => {
  const racine = path.join(__dirname, '..', 'src');
  const fautifs = [];
  const parcourir = (dossier) => {
    for (const entree of fs.readdirSync(dossier, { withFileTypes: true })) {
      const chemin = path.join(dossier, entree.name);
      if (entree.isDirectory()) parcourir(chemin);
      else if (/\.(js|jsx)$/.test(entree.name) && path.relative(racine, chemin) !== 'config.js' && fs.readFileSync(chemin, 'utf8').includes('EXPO_PUBLIC_API_URL')) fautifs.push(path.relative(racine, chemin));
    }
  };
  parcourir(racine);
  expect(fautifs).toEqual([]);
});
