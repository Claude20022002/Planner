// Rôle : règles du socle du renouveau : couleurs de la charte et contraste, échelle de texte, grille
// d'espacement, rayons, mouvement, attente, textes en trois langues, et interdiction des valeurs en dur
// comme des emprunts au style de l'existant.
import fs from 'fs';
import path from 'path';
import { contraste } from '../../shared/couleurs.js';
import { ESPACES, HAUTEURS, MARGE, MOUVEMENT, POLICES, RAYONS, SEUIL_SQUELETTE_MS, STATUTS, TEXTES, THEMES, couleursStatut } from '../src/renouveau/jetons';
import { dejaJoue, delaiCascade, dureeTotaleCascade, marquerJoue, oublierCascades } from '../src/renouveau/mouvement';
import { montrerSquelette } from '../src/renouveau/attente';
import { themePour } from '../src/renouveau/Theme';
import { ESPACE, TEXTES as TEXTES_TRADUITS } from '../src/renouveau/textes';

jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

const i18n = require('../src/i18n').default;

const RACINE = path.join(__dirname, '..');
const DOSSIERS = [path.join('src', 'renouveau'), path.join('src', 'app', 'renouveau')];

// Les icônes Lucide sont des modules ESM que jest ne transforme pas (node_modules est ignoré). On les remplace
// par un composant vide pour éprouver le module, et l'on vérifie plus bas que chaque chemin existe dans le paquet.
const NOMS_ICONES = [
  ...fs.readFileSync(path.join(RACINE, 'src', 'renouveau', 'icones.js'), 'utf8').matchAll(/lucide-react-native\/icons\/([a-z0-9-]+)/g),
].map((trouvaille) => trouvaille[1]);
for (const nom of NOMS_ICONES) jest.doMock(`lucide-react-native/icons/${nom}`, () => ({ __esModule: true, default: () => null }));
const { ICONES, chevron } = require('../src/renouveau/icones');

const fichiers = () =>
  DOSSIERS.filter((d) => fs.existsSync(path.join(RACINE, d))).flatMap((dossier) =>
    fs
      .readdirSync(path.join(RACINE, dossier), { withFileTypes: true })
      .filter((entree) => entree.isFile() && /\.jsx?$/.test(entree.name))
      .map((entree) => ({ chemin: path.join(dossier, entree.name), nom: entree.name, source: fs.readFileSync(path.join(RACINE, dossier, entree.name), 'utf8') })),
  );

const sansCommentaires = (source) => source.split('\n').filter((ligne) => !/^\s*(\/\/|\/\*|\*)/.test(ligne)).join('\n');

describe('les couleurs viennent de la charte', () => {
  const paires = (t) => [
    ['lettre sur fond', t.lettre, t.fond, 4.5],
    ['lettre sur fiche', t.lettre, t.fiche, 4.5],
    ['lettre douce sur fond', t.lettreDouce, t.fond, 4.5],
    ['lettre douce sur fiche', t.lettreDouce, t.fiche, 4.5],
    ['texte sur action', t.surAction, t.action, 4.5],
    ['texte sur action appuyée', t.surAction, t.actionAppuyee, 4.5],
    ['texte sur sélection', t.surSelection, t.selection, 4.5],
    ['bord sur fond', t.bord, t.fond, 3],
    ['bord sur fiche', t.bord, t.fiche, 3],
    ['texte sur fond sombre', t.surFondSombre, t.fondSombre, 4.5],
    ...STATUTS.map((statut) => [`état ${statut}`, couleursStatut(t, statut).texte, couleursStatut(t, statut).fond, 4.5]),
  ];

  test.each(['clair', 'sombre'])('thème %s : chaque couple de couleurs atteint son seuil', (id) => {
    for (const [nom, texte, fond, seuil] of paires(THEMES[id])) {
      expect({ nom, rapport: contraste(texte, fond), seuil }).toEqual({ nom, rapport: expect.any(Number), seuil });
      expect(contraste(texte, fond)).toBeGreaterThanOrEqual(seuil);
    }
  });

  test.each(['clair', 'sombre'])('thème %s : toutes les couleurs sont des valeurs #RRGGBB de la charte, ou un voile rgba', (id) => {
    const t = THEMES[id];
    for (const [nom, valeur] of Object.entries(t)) {
      if (typeof valeur !== 'string' || nom === 'id') continue;
      if (nom === 'voile') expect(valeur).toMatch(/^rgba\(\d{1,3}, \d{1,3}, \d{1,3}, 0\.\d+\)$/);
      else expect(valeur).toMatch(/^#[0-9A-F]{6}$/i);
    }
    for (const statut of STATUTS) for (const valeur of Object.values(couleursStatut(t, statut))) expect(valeur).toMatch(/^#[0-9A-F]{6}$/i);
  });

  test('aucune couleur écrite à la main hors des jetons', () => {
    for (const { chemin, nom, source } of fichiers()) {
      if (nom === 'jetons.js') continue;
      expect({ chemin, couleur: /#[0-9A-Fa-f]{3,8}\b/.exec(sansCommentaires(source))?.[0] ?? null }).toEqual({ chemin, couleur: null });
    }
  });
});

describe('le système de design est fixe et mesurable', () => {
  test('six tailles de texte au plus, chacune avec son interligne', () => {
    const tailles = new Set(Object.values(TEXTES).map((t) => t.taille));
    expect(tailles.size).toBeLessThanOrEqual(6);
    for (const [nom, t] of Object.entries(TEXTES)) {
      expect({ nom, interligne: t.interligne >= t.taille }).toEqual({ nom, interligne: true });
      expect(Object.values(POLICES)).toContain(t.police);
    }
  });

  test("tout écart est un multiple de 4, la marge latérale vaut 16", () => {
    for (const valeur of Object.values(ESPACES)) expect(valeur % 4).toBe(0);
    expect(MARGE).toBe(16);
  });

  test('des rayons courts : étiquette, commande, fiche ; jamais de pilule', () => {
    expect(RAYONS).toEqual({ etiquette: 6, commande: 10, fiche: 16 });
  });

  test('les cibles tactiles font au moins 44 px, les commandes 48', () => {
    expect(HAUTEURS.cible).toBeGreaterThanOrEqual(48);
    expect(HAUTEURS.cibleSecondaire).toBeGreaterThanOrEqual(44);
    expect(HAUTEURS.bouton).toBeGreaterThanOrEqual(48);
    expect(HAUTEURS.champ).toBeGreaterThanOrEqual(48);
  });

  test('aucune ombre, aucun flou, aucune capitale, aucun espacement de lettres', () => {
    for (const { chemin, source } of fichiers()) {
      const code = sansCommentaires(source);
      expect({ chemin, interdit: /shadowColor|shadowOpacity|shadowRadius|elevation|BlurView|backdropFilter|letterSpacing|textTransform|uppercase/.exec(code)?.[0] ?? null }).toEqual({ chemin, interdit: null });
    }
  });

  test('les propriétés sont logiques : rien ne dépend de la gauche ou de la droite', () => {
    const physiques = /(^|[{,\s])(left|right|marginLeft|marginRight|paddingLeft|paddingRight|borderLeftWidth|borderRightWidth|borderTopLeftRadius|borderTopRightRadius|borderBottomLeftRadius|borderBottomRightRadius)\s*:/;
    for (const { chemin, source } of fichiers()) {
      const code = sansCommentaires(source);
      expect({ chemin, physique: physiques.exec(code)?.[0]?.trim() ?? null }).toEqual({ chemin, physique: null });
      expect({ chemin, alignement: /textAlign:\s*['"](left|right)['"]/.exec(code)?.[0] ?? null }).toEqual({ chemin, alignement: null });
    }
  });
});

describe('le mouvement reste dans la charte', () => {
  test('trois durées, celles de la charte, et une seule courbe', () => {
    expect([MOUVEMENT.rapide, MOUVEMENT.normale, MOUVEMENT.lente]).toEqual([120, 200, 320]);
    expect(MOUVEMENT.courbe).toEqual([0.22, 1, 0.36, 1]);
  });

  test('la cascade est décalée de 40 ms et s\'arrête au huitième élément', () => {
    expect(delaiCascade(0)).toBe(0);
    expect(delaiCascade(3)).toBe(120);
    expect(delaiCascade(20)).toBe(delaiCascade(MOUVEMENT.cascadeMax));
    expect(dureeTotaleCascade()).toBe(MOUVEMENT.normale + delaiCascade(MOUVEMENT.cascadeMax));
  });

  test('une cascade jouée ne se rejoue pas', () => {
    oublierCascades();
    expect(dejaJoue('accueil')).toBe(false);
    marquerJoue('accueil');
    expect(dejaJoue('accueil')).toBe(true);
    expect(dejaJoue('semaine')).toBe(false);
    oublierCascades();
    expect(dejaJoue('accueil')).toBe(false);
  });
});

describe("l'attente", () => {
  test('rien avant une seconde, le squelette ensuite, et seulement pendant le chargement', () => {
    expect(SEUIL_SQUELETTE_MS).toBe(1000);
    expect(montrerSquelette(true, false)).toBe(false);
    expect(montrerSquelette(true, true)).toBe(true);
    expect(montrerSquelette(false, true)).toBe(false);
    expect(montrerSquelette(false, false)).toBe(false);
  });
});

describe('le thème', () => {
  test('la préférence et l\'apparence du téléphone donnent le bon thème ; apparence inconnue : le sombre', () => {
    expect(themePour('clair', 'dark').id).toBe('clair');
    expect(themePour('sombre', 'light').id).toBe('sombre');
    expect(themePour('automatique', 'light').id).toBe('clair');
    expect(themePour('automatique', 'dark').id).toBe('sombre');
    expect(themePour('automatique', null).id).toBe('sombre');
  });
});

describe('les textes', () => {
  const SUFFIXES = ['zero', 'one', 'two', 'few', 'many', 'other'];
  const cles = (objet, prefixe = '') =>
    Object.entries(objet).flatMap(([nom, valeur]) => (valeur && typeof valeur === 'object' ? cles(valeur, `${prefixe}${nom}.`) : [`${prefixe}${nom}`]));
  const feuilles = (objet, prefixe = '') =>
    Object.entries(objet).flatMap(([nom, valeur]) => (valeur && typeof valeur === 'object' ? feuilles(valeur, `${prefixe}${nom}.`) : [[`${prefixe}${nom}`, valeur]]));
  const sansPluriel = (liste) => [...new Set(liste.map((cle) => cle.replace(/_(zero|one|two|few|many|other)$/, '')))].sort();
  const formes = (liste) => {
    const parBase = {};
    for (const cle of liste) {
      const trouvaille = /^(.*)_(zero|one|two|few|many|other)$/.exec(cle);
      if (trouvaille) (parBase[trouvaille[1]] ??= []).push(trouvaille[2]);
    }
    return parBase;
  };
  const categories = (langue) => new Intl.PluralRules(langue).resolvedOptions().pluralCategories;

  test('les trois langues ont les mêmes clés, et chaque pluriel couvre les formes que sa langue demande', () => {
    const reference = sansPluriel(cles(TEXTES_TRADUITS.fr));
    const bases = Object.keys(formes(cles(TEXTES_TRADUITS.fr))).sort();
    for (const langue of Object.keys(TEXTES_TRADUITS)) {
      const liste = cles(TEXTES_TRADUITS[langue]);
      expect({ langue, cles: sansPluriel(liste) }).toEqual({ langue, cles: reference });
      const parBase = formes(liste);
      expect({ langue, pluriels: Object.keys(parBase).sort() }).toEqual({ langue, pluriels: bases });
      for (const [base, suffixes] of Object.entries(parBase)) {
        const attendus = categories(langue);
        expect({ langue, base, manquantes: attendus.filter((categorie) => !suffixes.includes(categorie)) }).toEqual({ langue, base, manquantes: [] });
        expect({ langue, base, inventees: suffixes.filter((suffixe) => !SUFFIXES.includes(suffixe)) }).toEqual({ langue, base, inventees: [] });
      }
    }
  });

  test('aucun texte n\'est vide', () => {
    for (const langue of Object.keys(TEXTES_TRADUITS)) {
      for (const [nom, valeur] of feuilles(TEXTES_TRADUITS[langue])) {
        expect({ langue, nom, vide: typeof valeur !== 'string' || valeur.trim() === '' }).toEqual({ langue, nom, vide: false });
      }
    }
  });

  test("l'espace « renouveau » est bien ajouté à l'instance de traduction", () => {
    expect(i18n.t(`${ESPACE}:onglets.alertes`, { lng: 'fr' })).toBe('Alertes');
    expect(i18n.t(`${ESPACE}:onglets.alertes`, { lng: 'en' })).toBe('Alerts');
    expect(i18n.t(`${ESPACE}:onglets.alertes`, { lng: 'ar' })).toBe('التنبيهات');
  });

  test('les pluriels existent en français, en anglais et en arabe', () => {
    expect(i18n.t(`${ESPACE}:semaine.nbSeances`, { count: 1, lng: 'fr' })).toBe('1 séance');
    expect(i18n.t(`${ESPACE}:semaine.nbSeances`, { count: 2, lng: 'fr' })).toBe('2 séances');
    expect(i18n.t(`${ESPACE}:semaine.nbSeances`, { count: 2, lng: 'en' })).toBe('2 sessions');
    expect(i18n.t(`${ESPACE}:semaine.nbSeances`, { count: 2, lng: 'ar' })).toBe('حصتان');
    expect(i18n.t(`${ESPACE}:alertes.nonLues`, { count: 0, lng: 'fr' })).toBe('Aucune non lue');
  });
});

describe('les icônes', () => {
  test('chaque icône vient d\'un fichier du paquet installé, aucune n\'est importée en groupe', () => {
    const source = fs.readFileSync(path.join(RACINE, 'src', 'renouveau', 'icones.js'), 'utf8');
    const paquet = path.join(RACINE, 'node_modules', 'lucide-react-native', 'dist');
    expect(NOMS_ICONES.length).toBe(Object.keys(ICONES).length);
    expect(/from\s+['"]lucide-react-native['"]/.test(source)).toBe(false);
    for (const nom of NOMS_ICONES) {
      for (const [dossier, extension] of [['esm', 'mjs'], ['cjs', 'js']]) {
        const fichier = path.join(paquet, dossier, 'icons', `${nom}.${extension}`);
        expect({ nom, dossier, present: fs.existsSync(fichier) }).toEqual({ nom, dossier, present: true });
      }
    }
  });

  test('chaque icône est un composant, et les chevrons de navigation diffèrent', () => {
    for (const [nom, icone] of Object.entries(ICONES)) expect({ nom, type: typeof icone }).toEqual({ nom, type: expect.stringMatching(/^(function|object)$/) });
    expect(chevron('avant')).not.toBe(chevron('arriere'));
    expect(chevron('avant')).toBe(ICONES.chevronDroit);
    expect(chevron('arriere')).toBe(ICONES.chevronGauche);
  });
});

describe('la proposition est indépendante du style de l\'existant', () => {
  const interdits = /from\s+['"][^'"]*\/(ui|board|semaine|navigation|intro|verre)\//;
  const permis = /from\s+['"][^'"]*\/ui\/haptique['"]/;

  test('aucun composant du kit, du panneau, de la semaine, de la navigation ni de l\'intro', () => {
    for (const { chemin, source } of fichiers()) {
      const code = sansCommentaires(source);
      const imports = code.match(/from\s+['"][^'"]+['"]/g) ?? [];
      const fautifs = imports.filter((ligne) => interdits.test(ligne) && !permis.test(ligne));
      expect({ chemin, fautifs }).toEqual({ chemin, fautifs: [] });
    }
  });

  test('ni Paper ni NativeWind : des styles écris, pas des classes', () => {
    for (const { chemin, source } of fichiers()) {
      const code = sansCommentaires(source);
      expect({ chemin, papier: /react-native-paper/.test(code) }).toEqual({ chemin, papier: false });
      expect({ chemin, classe: /className=/.test(code) }).toEqual({ chemin, classe: false });
    }
  });
});
