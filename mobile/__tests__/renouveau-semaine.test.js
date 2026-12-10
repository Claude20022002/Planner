// Rôle : règles de la semaine du renouveau : la route et son lien dans le hub, le calcul des six jours et la
// répartition par jour, le hook de données (la même clé hors ligne que l'existant, événements et examens
// normalisés), et le rendu de la semaine dans ses quatre états, avec le trait de l'heure et la bande des jours.
import fs from 'fs';
import path from 'path';
import React from 'react';
import { act, create } from 'react-test-renderer';
import { Text } from 'react-native';
import { toLocalISODate } from '../../shared/session.js';

jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
jest.mock('react-native-reanimated', () => {
  const { View } = require('react-native');
  return { __esModule: true, default: { View }, useReducedMotion: () => true };
});
jest.mock('../src/ui/haptique', () => ({ toucher: () => {} }));
jest.mock('react-i18next', () => ({ useTranslation: () => ({ t: (cle) => cle, i18n: { language: 'fr' } }) }));
jest.mock('../src/api/donnees', () => ({ chargerSeances: jest.fn() }));

const RACINE = path.join(__dirname, '..');
const lire = (...morceaux) => fs.readFileSync(path.join(RACINE, ...morceaux), 'utf8');

// Les icônes Lucide sont des modules ESM que jest ne transforme pas (node_modules est ignoré) : un composant
// vide par chemin, lus dans la table d'icônes pour n'en oublier aucun
const NOMS_ICONES = [...lire('src', 'renouveau', 'icones.js').matchAll(/lucide-react-native\/icons\/([a-z0-9-]+)/g)].map((trouvaille) => trouvaille[1]);
for (const nom of NOMS_ICONES) jest.doMock(`lucide-react-native/icons/${nom}`, () => ({ __esModule: true, default: () => null }));
global.IS_REACT_ACT_ENVIRONMENT = true;

const { ETAT_FICTIF, SEMAINE_FICTIVE } = require('../src/renouveau/apercu');
const { JOURS_SEMAINE, borneSemaine, cleSemaine, joursDeLaSemaine, lundiDe, repartirParJour } = require('../src/renouveau/agenda');
const Semaine = require('../src/renouveau/Semaine').default;
const BandeJours = require('../src/renouveau/BandeJours').default;
const Evenement = require('../src/renouveau/Evenement').default;
const Examen = require('../src/renouveau/Examen').default;
const Seance = require('../src/renouveau/Seance').default;
const Appui = require('../src/renouveau/Appui').default;
const TraitMaintenant = require('../src/renouveau/TraitMaintenant').default;
const Squelette = require('../src/renouveau/Squelette').default;
const EtatVide = require('../src/renouveau/EtatVide').default;
const useSemaine = require('../src/renouveau/useSemaine').default;

const SEMAINE = { jours: SEMAINE_FICTIVE.jours, seances: SEMAINE_FICTIVE.seances, evenements: SEMAINE_FICTIVE.evenements, examens: SEMAINE_FICTIVE.examens };
const VIDE = { seances: [], evenements: [], examens: [] };
const aHeure = (iso, heure) => {
  const [annee, mois, jour] = iso.split('-').map(Number);
  const [heures, minutes] = heure.split(':').map(Number);
  return new Date(annee, mois - 1, jour, heures, minutes);
};

const monter = (proprietes = {}) => {
  let rendu;
  act(() => {
    rendu = create(<Semaine {...SEMAINE} etat={ETAT_FICTIF} maintenant={SEMAINE_FICTIVE.maintenant} surSeance={() => {}} surEvenement={() => {}} {...proprietes} />);
  });
  return rendu;
};
const monterBande = (proprietes = {}) => {
  let rendu;
  act(() => {
    rendu = create(<BandeJours jours={SEMAINE_FICTIVE.jours} seances={SEMAINE_FICTIVE.seances} etat={ETAT_FICTIF} maintenant={SEMAINE_FICTIVE.maintenant} {...proprietes} />);
  });
  return rendu;
};
const textes = (rendu) => rendu.root.findAllByType(Text).map((noeud) => [].concat(noeud.props.children).join(''));
const nombre = (rendu, Composant) => rendu.root.findAllByType(Composant).length;
const compter = (liste, texte) => liste.filter((lu) => lu === texte).length;
// Le Pressable exporté par react-native est un composant enveloppé que react-test-renderer ne retrouve pas par
// son type : on compte le composant Appui du renouveau, seul à créer une zone touchable, et, pour la bande,
// tout nœud portant un onPress, enveloppé ou non.
const appuis = (rendu) => rendu.root.findAll((noeud) => typeof noeud.props?.onPress === 'function').length;

describe('la route et ses données', () => {
  test('la semaine existe et le hub y mène', () => {
    expect(fs.existsSync(path.join(RACINE, 'src', 'app', 'renouveau', 'semaine.jsx'))).toBe(true);
    expect(lire('src', 'app', 'renouveau', 'index.jsx')).toContain("{ cle: 'semaine', route: '/renouveau/semaine' }");
  });

  test('le hook lit la semaine et ne prend rien dans le dossier de la semaine existante', () => {
    const source = lire('src', 'renouveau', 'useSemaine.js');
    expect(source).toContain('chargerSeances');
    expect(source).toContain('cleSemaine');
    expect(source).not.toMatch(/from\s+['"][^'"]*\/semaine\//);
  });
});

describe('le calcul de la semaine', () => {
  test('six jours, du lundi au samedi, et la clé de la copie de l’existant', () => {
    const lundi = lundiDe(new Date(2026, 11, 9));
    expect({ jour: lundi.getDay(), iso: toLocalISODate(lundi) }).toEqual({ jour: 1, iso: '2026-12-07' });
    expect(joursDeLaSemaine(lundi)).toEqual(['2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11', '2026-12-12']);
    expect({ jours: JOURS_SEMAINE, cle: cleSemaine(lundi), au: toLocalISODate(borneSemaine(lundi).au) }).toEqual({ jours: 6, cle: 'semaine.2026-12-07', au: '2026-12-12' });
  });

  test('un événement couvre chaque jour qu’il traverse ; les séances sont dans l’ordre des heures', () => {
    const parJour = repartirParJour(
      {
        seances: [
          { id: 1, date: '2026-12-08', start: new Date(2026, 11, 8, 10, 0) },
          { id: 2, date: '2026-12-08', start: new Date(2026, 11, 8, 8, 0) },
        ],
        evenements: [{ id: 9, titre: 'Vacances', type: 'vacances', date_debut: '2026-12-07', date_fin: '2026-12-08' }],
        examens: [{ id: 3, date: '2026-12-09' }],
      },
      ['2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10']
    );
    expect(parJour.map((jour) => jour.iso)).toEqual(['2026-12-07', '2026-12-08', '2026-12-09']);
    expect(parJour.map((jour) => [jour.evenements.length, jour.examens.length, jour.seances.map((seance) => seance.id)])).toEqual([[1, 0, []], [1, 0, [2, 1]], [0, 1, []]]);
  });
});

describe('la semaine rendue', () => {
  test('chargée : les événements, les examens, les séances et un seul trait de l’heure', () => {
    const rendu = monter();
    expect({ seances: nombre(rendu, Seance), evenements: nombre(rendu, Evenement), examens: nombre(rendu, Examen), traits: nombre(rendu, TraitMaintenant) }).toEqual({
      seances: 9,
      evenements: 3,
      examens: 1,
      traits: 1,
    });
  });

  test('le trait de l’heure se pose devant la première séance qui commence après maintenant', () => {
    const lus = textes(monter());
    const rang = lus.indexOf('10:05');
    expect({ avant: lus[rang - 1], apres: lus[rang + 1] }).toEqual({ avant: 'status.confirme', apres: '10:15' });
  });

  test('pas de trait hors du jour courant, ni dans un jour sans séance', () => {
    const ailleurs = new Date(SEMAINE_FICTIVE.maintenant.getTime() + 7 * 24 * 3600 * 1000);
    const samedi = aHeure(SEMAINE_FICTIVE.jours[5], '10:05');
    expect({ ailleurs: nombre(monter({ maintenant: ailleurs }), TraitMaintenant), samedi: nombre(monter({ maintenant: samedi }), TraitMaintenant) }).toEqual({ ailleurs: 0, samedi: 0 });
  });

  test('une séance et un événement se touchent, un examen non', () => {
    const rendu = monter();
    // 9 séances et 3 événements ; l'examen du samedi n'ouvre rien
    expect({ zones: nombre(rendu, Appui), seances: nombre(rendu, Seance), evenements: nombre(rendu, Evenement), examens: nombre(rendu, Examen) }).toEqual({
      zones: 12,
      seances: 9,
      evenements: 3,
      examens: 1,
    });
  });

  test('chargement : rien avant une seconde, puis le squelette de la forme finale', () => {
    jest.useFakeTimers();
    const rendu = monter({ ...VIDE, etat: { ...ETAT_FICTIF, chargement: true } });
    expect(nombre(rendu, Squelette)).toBe(0);
    act(() => {
      jest.advanceTimersByTime(1000);
    });
    expect(nombre(rendu, Squelette)).toBeGreaterThan(0);
    expect({ seances: nombre(rendu, Seance), vide: nombre(rendu, EtatVide) }).toEqual({ seances: 0, vide: 0 });
    jest.useRealTimers();
  });

  test('échec : le message et la nouvelle tentative, sans état vide', () => {
    const rendu = monter({ ...VIDE, etat: { ...ETAT_FICTIF, erreur: true } });
    const lus = textes(rendu);
    expect(lus).toContain('renouveau:semaine.erreur');
    expect(lus).toContain('renouveau:commun.reessayer');
    expect(nombre(rendu, EtatVide)).toBe(0);
  });

  test('semaine jamais ouverte hors ligne : son message à elle', () => {
    const rendu = monter({ ...VIDE, etat: { ...ETAT_FICTIF, erreur: true, jamaisOuverte: true } });
    expect(textes(rendu)).toContain('renouveau:semaine.jamaisOuverte');
  });

  test('vide : l’état vide, sans séance ni trait', () => {
    const rendu = monter(VIDE);
    expect(nombre(rendu, EtatVide)).toBe(1);
    expect({ seances: nombre(rendu, Seance), traits: nombre(rendu, TraitMaintenant) }).toEqual({ seances: 0, traits: 0 });
  });

  test('hors ligne : l’heure de la dernière mise à jour, et la semaine de la copie', () => {
    const rendu = monter({ etat: { ...ETAT_FICTIF, horsLigne: true, le: new Date().toISOString() } });
    expect(textes(rendu)).toContain('renouveau:commun.horsLigne');
    expect(nombre(rendu, Seance)).toBe(9);
  });
});

describe('la bande des jours', () => {
  test('six repères, le mot « Aujourd’hui » une fois, le nombre de séances par jour, aucun appui', () => {
    const rendu = monterBande();
    const lus = textes(rendu);
    expect(compter(lus, 'renouveau:semaine.nbSeances')).toBe(6);
    expect(compter(lus, 'renouveau:semaine.aujourdhui')).toBe(1);
    expect({ zones: nombre(rendu, Appui), appuis: appuis(rendu) }).toEqual({ zones: 0, appuis: 0 });
  });

  test('pendant un chargement, le nombre de séances n’est pas montré', () => {
    const rendu = monterBande({ etat: { ...ETAT_FICTIF, chargement: true } });
    expect(compter(textes(rendu), 'renouveau:semaine.nbSeances')).toBe(0);
  });
});

describe('le hook de la semaine', () => {
  const { chargerSeances } = require('../src/api/donnees');
  const AsyncStorage = require('@react-native-async-storage/async-storage');
  const attendre = () => act(async () => {
    await new Promise((resoudre) => setTimeout(resoudre, 0));
  });

  test('lit du lundi au samedi, normalise événements et examens, et écrit la copie sous la clé de l’existant', async () => {
    const lundi = lundiDe(new Date());
    const jours = joursDeLaSemaine(lundi);
    chargerSeances.mockResolvedValue({
      groupes: [],
      seances: [{ id: 1, date: jours[0], start: new Date(`${jours[0]}T08:30:00`), end: new Date(`${jours[0]}T10:00:00`), startLabel: '08:30', endLabel: '10:00', course: 'Algorithmique', status: 'confirme' }],
      evenements: [{ id_evenement: 7, titre: 'Vacances', type_evenement: 'vacances', date_debut: jours[3], date_fin: jours[4] }],
      examens: [{ id: 3, titre: 'Examen écrit', date: jours[5], heure_debut: '09:00:00', heure_fin: '11:00:00', cours: { nom_cours: 'Mathématiques' }, salles: [{ salle: { nom_salle: 'Amphi 1' } }] }],
    });
    let dernier = null;
    function Sonde() {
      dernier = useSemaine();
      return null;
    }
    let rendu;
    await act(async () => {
      rendu = create(<Sonde />);
    });
    await attendre();
    await attendre();

    const [du, au] = chargerSeances.mock.calls[0];
    expect({ du: du.getDay(), au: au.getDay(), ecart: Math.round((au - du) / (24 * 3600 * 1000)) }).toEqual({ du: 1, au: 6, ecart: 5 });
    expect({ aJour: dernier.aJour, actuel: dernier.actuel, jours: dernier.jours.length, seances: dernier.seances.length }).toEqual({ aJour: true, actuel: true, jours: 6, seances: 1 });
    expect(dernier.evenements[0]).toMatchObject({ id: 7, type: 'vacances', heure_debut: null, date_confirmee: true });
    expect(dernier.examens[0]).toMatchObject({ id: 3, heure_debut: '09:00', cours: { nom: 'Mathématiques' }, salles: ['Amphi 1'] });
    expect(Boolean(await AsyncStorage.getItem(`planner.cache.${cleSemaine(lundi)}`))).toBe(true);
    act(() => rendu.unmount());
  });
});
