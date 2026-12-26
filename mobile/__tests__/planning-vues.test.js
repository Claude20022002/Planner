// Rôle : logique du Planning refait (avenant 2, § 10) : Semaine par défaut et plus de vue Jour, marge sous le mois, lieu et séance en cours, points du mois, disposition de la grille, cascade ; pas de point médian entre deux mots.
import fs from 'fs';
import path from 'path';
import { estEnCours, lieuSeance } from '../src/semaine/lieu';
import { POINTS_MAX, bilanMois, coursDuJour, debutGrilleMois, joursGrilleMois, pointsDuJour } from '../src/semaine/mois';
import { HEURE, disposer, hautDe, hauteurBloc, largeurJour, lettresParMot, lignesDetail, nombreJours, plageHeures, tailleTitre } from '../src/semaine/disposition';
import { abregerCours, largeurMot } from '../src/semaine/abreger';
import { VUES, VUE_PAR_DEFAUT, vueRetenue } from '../src/semaine/usePlanning';
import { DUREE_APPARITION_MS, PAS_CASCADE_MS, RANG_MAX, dejaJoue, delaiCascade, dureeTotaleCascade, marquerJoue, oublierCascades } from '../src/ui/cascade';

jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
jest.mock('react-native-reanimated', () => ({}));

const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const t = (cle) => (cle === 'app.distanciel' ? 'À distance' : cle);
const lire = (...m) => fs.readFileSync(path.join(__dirname, '..', 'src', ...m), 'utf8');

describe('vue à l\'ouverture', () => {
  test('le Planning s\'ouvre sur Semaine quand rien n\'est gardé (chef, 9 déc.)', () => {
    expect(VUE_PAR_DEFAUT).toBe('grille');
    expect(vueRetenue(null)).toBe('grille');
    expect(vueRetenue(undefined)).toBe('grille');
  });

  test('la dernière vue choisie est gardée ; une valeur inconnue retombe sur Semaine', () => {
    for (const v of VUES) expect(vueRetenue(v)).toBe(v);
    expect(vueRetenue('agenda')).toBe('grille');
  });

  test('« jour », gardé sur le téléphone avant le retrait de la vue Jour, retombe sur Semaine', () => {
    expect(vueRetenue('jour')).toBe('grille');
  });

  test('« liste », gardé avant le retrait de la vue Liste (lot 13n), retombe sur Semaine', () => {
    expect(vueRetenue('liste')).toBe('grille');
  });

  test('deux vues : Semaine, Mois ; plus de vue Jour (chef, 9 déc., 11 h 25) ni de vue Liste (chef, 14 déc., lot 13n)', () => {
    expect(VUES).toEqual(['grille', 'mois']);
    expect(fs.existsSync(path.join(__dirname, '..', 'src', 'semaine', 'VueJour.jsx'))).toBe(false);
    expect(lire('app', '(onglets)', 'semaine.jsx')).not.toMatch(/VueJour|parJour|vue === 'jour'/);
  });
});

describe('carte de séance', () => {
  test('lieu : salle et bâtiment séparés par une virgule, jamais un point médian', () => {
    expect(lieuSeance({ room: 'B12', building: 'Nord' }, t)).toBe('B12, Nord');
    expect(lieuSeance({ room: 'B12' }, t)).toBe('B12');
    expect(lieuSeance({}, t)).toBe('');
  });

  test('à distance : le mot, puis la mention s\'il y en a une', () => {
    expect(lieuSeance({ distanciel: true, mention: 'lien envoyé' }, t)).toBe('À distance, lien envoyé');
    expect(lieuSeance({ distanciel: true, room: 'B12' }, t)).toBe('À distance');
  });

  test('en cours : du début (compris) à la fin (exclue), pas si elle n\'a pas lieu', () => {
    const s = { start: new Date(2026, 11, 9, 8, 30), end: new Date(2026, 11, 9, 10, 0), status: 'confirme' };
    expect(estEnCours(s, new Date(2026, 11, 9, 8, 29))).toBe(false);
    expect(estEnCours(s, new Date(2026, 11, 9, 8, 30))).toBe(true);
    expect(estEnCours(s, new Date(2026, 11, 9, 9, 59))).toBe(true);
    expect(estEnCours(s, new Date(2026, 11, 9, 10, 0))).toBe(false);
    expect(estEnCours({ ...s, status: 'annule' }, new Date(2026, 11, 9, 9, 0))).toBe(false);
    expect(estEnCours({ ...s, status: 'a_reprogrammer' }, new Date(2026, 11, 9, 9, 0))).toBe(false);
    expect(estEnCours({ status: 'confirme' }, new Date())).toBe(false);
  });
});

describe('vue Mois', () => {
  test('la grille a 42 jours et commence un lundi', () => {
    const jours = joursGrilleMois(new Date(2026, 11, 1));
    expect(jours).toHaveLength(42);
    expect(iso(debutGrilleMois(new Date(2026, 11, 1)))).toBe('2026-11-30');
    expect(jours[0].getDay()).toBe(1);
  });

  test('un point par cours : deux séances du même cours n\'en font qu\'un, un report l\'emporte', () => {
    const liste = [{ id: 1, courseCode: 'A', status: 'planifie' }, { id: 2, courseCode: 'A', status: 'reporte' }, { id: 3, courseCode: 'B', status: 'planifie' }];
    const cours = coursDuJour(liste);
    expect(cours).toHaveLength(2);
    expect(cours.find((s) => s.courseCode === 'A').id).toBe(2);
  });

  test(`au plus ${POINTS_MAX} points, l'examen en prend un, le reste est compté`, () => {
    const liste = ['A', 'B', 'C', 'D', 'E'].map((c, i) => ({ id: i, courseCode: c, status: 'planifie' }));
    expect(pointsDuJour(liste, 0)).toMatchObject({ examen: false, reste: 2 });
    expect(pointsDuJour(liste, 0).cours).toHaveLength(3);
    expect(pointsDuJour(liste, 1)).toMatchObject({ examen: true, reste: 3 });
    expect(pointsDuJour(liste, 1).cours).toHaveLength(2);
    expect(pointsDuJour([], 0)).toEqual({ cours: [], examen: false, reste: 0 });
  });

  test('le mois et ses trois cartes défilent jusqu\'au-dessus de la barre d\'onglets flottante', () => {
    const ecran = lire('app', '(onglets)', 'semaine.jsx');
    expect(ecran).toMatch(/useMargeOnglets\(\)/);
    expect(ecran).toMatch(/contentContainerStyle: \{ paddingBottom: margeBas \}/);
    expect(ecran).toMatch(/rendu === 'mois' \? \(\s*<ScrollView \{\.\.\.defiler\}>/);
  });

  test('bilan : les jours du mois seulement, sans les séances annulées ou à reprogrammer', () => {
    const seances = [
      { start: new Date(2026, 11, 3, 8), status: 'confirme' },
      { start: new Date(2026, 11, 4, 8), status: 'annule' },
      { start: new Date(2026, 11, 5, 8), status: 'a_reprogrammer' },
      { start: new Date(2026, 10, 30, 8), status: 'confirme' },
    ];
    const examens = [{ date: '2026-12-15' }, { date: '2027-01-05' }];
    const evenements = [{ type: 'vacances', date_debut: '2026-12-19', date_fin: '2026-12-31' }, { type: 'autre', date_debut: '2026-12-02', date_fin: '2026-12-02' }];
    expect(bilanMois({ mois: new Date(2026, 11, 1), seances, examens, evenements })).toEqual({ seances: 1, examens: 1, joursLibres: 13 });
  });
});

describe('grille de la semaine', () => {
  const s = (h1, m1, h2, m2, id = 1) => ({ id, start: new Date(2026, 11, 9, h1, m1), end: new Date(2026, 11, 9, h2, m2) });

  test('deux séances qui se chevauchent se partagent la largeur', () => {
    const places = disposer([s(8, 0, 10, 0, 1), s(9, 0, 11, 0, 2), s(13, 0, 14, 0, 3)]);
    expect(places.map((p) => [p.s.id, p.colonne, p.colonnes])).toEqual([[1, 0, 2], [2, 1, 2], [3, 0, 1]]);
  });

  test('heures affichées : 8 h à 18 h, plus large si une séance dépasse', () => {
    expect(plageHeures([s(9, 0, 10, 0)])).toEqual({ debut: 8, fin: 18 });
    expect(plageHeures([s(7, 30, 19, 15)])).toEqual({ debut: 7, fin: 20 });
  });

  test('le samedi n\'est montré que s\'il a une séance (9 déc.)', () => {
    expect(nombreJours([s(9, 0, 10, 0)])).toBe(5);
    expect(nombreJours([])).toBe(5);
    expect(nombreJours([s(9, 0, 10, 0), { id: 9, start: new Date(2026, 11, 12, 9), end: new Date(2026, 11, 12, 10) }])).toBe(6);
  });

  test('blocs lisibles à 320 px : cinq colonnes de plus de 56 points, titre en 12, sept lettres par mot', () => {
    const colonne = largeurJour(320, 5);
    expect(colonne).toBeGreaterThan(56);
    expect(tailleTitre(colonne)).toBe(12);
    expect(lettresParMot(colonne)).toBe(7);
    // Samedi affiché : colonnes plus étroites, titre en 11, jamais moins de 4 lettres
    expect(tailleTitre(largeurJour(320, 6))).toBe(11);
    expect(lettresParMot(largeurJour(320, 6))).toBeGreaterThanOrEqual(6);
    expect(lettresParMot(10)).toBe(4);
    // 390 px et plus : plus de lettres, plafonné à 10
    expect(lettresParMot(largeurJour(390, 5))).toBeGreaterThan(7);
    expect(lettresParMot(400)).toBe(10);
  });

  test('abréviation : les lettres larges comptent plus, un mot qui tient reste entier', () => {
    expect(largeurMot('commun.')).toBeCloseTo(7.8);
    expect(abregerCours('Analyse 1', 7)).toBe('Analyse 1');
    expect(abregerCours('Algèbre 1', 7)).toBe('Algèbre 1');
    expect(abregerCours('Techniques d\'expression et de communication', 7)).toBe('Techn. d\'expr. comm.');
    for (const mot of abregerCours('Communication mathématique Web', 7).split(' ')) expect(largeurMot(mot)).toBeLessThanOrEqual(7);
  });

  test('texte agrandi : chaque texte de la grille est plafonné, les blocs gardent leur hauteur', () => {
    const source = lire('semaine', 'GrilleSemaine.jsx');
    const textes = source.match(/<Text\b[^>]*>/g);
    expect(textes.length).toBeGreaterThan(0);
    for (const balise of textes) expect(balise).toMatch(/maxFontSizeMultiplier|allowFontScaling=\{false\}/);
  });

  test('texte agrandi (plafonné à 1,2) : moins de lettres par mot, et les lignes de titre passent avant les détails', () => {
    const colonne = largeurJour(320, 5);
    expect(lettresParMot(colonne, 1.2)).toBeLessThan(lettresParMot(colonne, 1));
    expect(lettresParMot(colonne, 1.2)).toBeGreaterThanOrEqual(5);
    const bloc = hauteurBloc(s(9, 0, 10, 45));
    expect(lignesDetail(bloc, 15, 15)).toBe(2);
    expect(lignesDetail(hauteurBloc(s(9, 0, 9, 30)), 15, 15)).toBe(0);
    expect(lignesDetail(bloc, 18, 18)).toBeLessThanOrEqual(2);
  });

  test('aucun Pressable du Planning n\'a de style-fonction (ignoré par NativeWind sur téléphone, 9 déc.)', () => {
    for (const f of fs.readdirSync(path.join(__dirname, '..', 'src', 'semaine'))) expect(lire('semaine', f)).not.toMatch(/style=\{\s*\(\s*\{\s*pressed/);
    expect(lire('app', '(onglets)', 'semaine.jsx')).not.toMatch(/style=\{\s*\(\s*\{\s*pressed/);
  });

  test('position et hauteur d\'un bloc : une heure fait HEURE points, 22 au moins', () => {
    expect(hautDe(new Date(2026, 11, 9, 9, 30), 8)).toBe(1.5 * HEURE);
    expect(hauteurBloc(s(8, 0, 10, 0))).toBe(2 * HEURE - 2);
    expect(hauteurBloc(s(8, 0, 8, 10))).toBe(22);
  });
});

describe('cascade d\'apparition', () => {
  beforeEach(() => oublierCascades());

  test('40 ms entre deux éléments, et les rangs au-delà arrivent avec le dernier', () => {
    expect(PAS_CASCADE_MS).toBe(40);
    expect(delaiCascade(0)).toBe(0);
    expect(delaiCascade(2)).toBe(80);
    expect(delaiCascade(RANG_MAX + 10)).toBe(RANG_MAX * 40);
    expect(delaiCascade(-3)).toBe(0);
  });

  test('la durée totale reste sous la durée lente de la charte (320 ms)', () => {
    expect(dureeTotaleCascade()).toBe(RANG_MAX * PAS_CASCADE_MS + DUREE_APPARITION_MS);
    expect(dureeTotaleCascade()).toBeLessThan(320);
  });

  test('jouée une fois par écran : revenir sur l\'onglet ne la rejoue pas', () => {
    expect(dejaJoue('planning')).toBe(false);
    marquerJoue('planning');
    expect(dejaJoue('planning')).toBe(true);
    expect(dejaJoue('accueil')).toBe(false);
  });

  test('le composant respecte le mouvement réduit', () => {
    expect(lire('ui', 'Apparition.jsx')).toMatch(/useReducedMotion/);
  });
});

describe('Planning au nouveau style', () => {
  const fichiers = ['CarteSeance.jsx', 'DetailJour.jsx', 'VueMois.jsx', 'GrilleSemaine.jsx', 'BarreVues.jsx', 'lieu.js', 'mois.js'];

  test.each(fichiers)('%s : ni feuille de style maison, ni icônes Material, ni capitales espacées, ni point médian entre deux mots', (f) => {
    const source = lire('semaine', f);
    expect(source).not.toMatch(/creerStyles|StyleSheet|MaterialCommunityIcons|letterSpacing|polices\.panneau/);
    expect(source.replace(/^\s*(\/\/|\*|\/\*).*$/gm, '')).not.toMatch(/ · /);
  });

  test('les écrans de l\'onglet tiennent en 300 lignes', () => {
    for (const f of [...fichiers, 'usePlanning.js', 'disposition.js']) expect(lire('semaine', f).split('\n').length).toBeLessThanOrEqual(300);
    expect(lire('app', '(onglets)', 'semaine.jsx').split('\n').length).toBeLessThanOrEqual(300);
  });
});
