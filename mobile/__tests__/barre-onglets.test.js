// Rôle : mesures et règles de la barre d'onglets flottante et du badge de l'école (avenant 2, § 10) ; aucun nom d'école dans le code.
import fs from 'fs';
import path from 'path';
import {
  AIR_LIBELLE, BARRE_ANDROID_H, ECART_SYSTEME, LARGEUR_MIN_ONGLET, ONGLETS_VISIBLES, PASTILLE, PILULE_H, cadreBarre, largeurPastille, TAILLE_LIBELLE, colonnesOnglets, couleursAvatar, ecartBas, echelleLibelles, hauteurOnglets, largeurLibelle, largeurRangee, libellesEntiers, margeCote, margeContenuOnglets, ongletsDuRole, routesVisibles,
} from '../src/navigation/barre';
import { IDENTITE_PLANNER, badgeEcole, nomOuverture } from '../src/ecole';

jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

const i18n = require('../src/i18n').default;
const src = path.join(__dirname, '..', 'src');
const lire = (...morceaux) => fs.readFileSync(path.join(src, ...morceaux), 'utf8');
const titres = (lng) => ONGLETS_VISIBLES.map((nom) => i18n.t(`app.onglets.${{ index: 'aujourdhui', semaine: 'planning', scan: 'scanner' }[nom] ?? nom}`, { lng }));

describe('la pilule d\'onglets', () => {
  test('les cinq onglets, dans l\'ordre, et le layout les déclare tous', () => {
    expect(ONGLETS_VISIBLES).toEqual(['index', 'semaine', 'scan', 'applications', 'compte']);
    const layout = lire('app', '(onglets)', '_layout.jsx');
    for (const nom of ONGLETS_VISIBLES) expect(layout).toMatch(new RegExp(`name="${nom}"`));
    expect(layout).toMatch(/tabBar=\{/);
  });

  test('les pages de la pile (bibliothèque, jeux) n\'entrent pas dans la barre, même si le navigateur les liste', () => {
    const routes = ['bibliotheque', 'index', 'compte', 'applications', 'semaine', 'jeux', 'scan'].map((name) => ({ name, key: `${name}-1` }));
    expect(routesVisibles(routes).map((r) => r.name)).toEqual(ONGLETS_VISIBLES);
  });

  test('une route manquante est ignorée, sans erreur', () => {
    expect(routesVisibles([{ name: 'index', key: 'a' }]).map((r) => r.name)).toEqual(['index']);
  });

  test('l’enseignant garde sa journée, sa semaine, Applications et son compte (MOB-02, MOB-16 lot 1a), sans le scan', () => {
    const routes = ONGLETS_VISIBLES.map((name) => ({ name, key: `${name}-1` }));
    expect(ongletsDuRole('enseignant')).toEqual(['index', 'semaine', 'applications', 'compte']);
    expect(routesVisibles(routes, 'enseignant').map((r) => r.name)).toEqual(['index', 'semaine', 'applications', 'compte']);
    // Le défaut reste l'étudiant : sans rôle connu, les cinq onglets
    expect(ongletsDuRole()).toEqual(ONGLETS_VISIBLES);
    expect(ongletsDuRole('etudiant')).toEqual(ONGLETS_VISIBLES);
  });

  // Largeurs relevées dans la police (Inter demi-gras, à 12 px) : l'estimation du code ne doit jamais être en dessous
  test.each([['Aujourd’hui', 67.5], ['Ressources', 68.2], ['Resources', 61.6], ['Planning', 50.4], ['Schedule', 54.3], ['Scanner', 48.2], ['Applications', 72.5], ['Compte', 45.8], ['Apps', 30.3], ['Account', 48.9], ['Today', 36.7], ['Scan', 29.0], ['Études', 40.0]])('%s : la largeur estimée couvre la largeur mesurée', (libelle, mesure) => {
    expect(largeurLibelle(libelle)).toBeGreaterThanOrEqual(mesure);
  });

  describe.each(['fr', 'en'])('en %s', (langue) => {
    test.each([320, 360, 390, 412])('à %i px, aucun libellé affiché n\'est coupé ni réduit sous 12 px, texte normal ou agrandi, quel que soit l\'onglet actif (G1-1, lot 12)', (ecran) => {
      const libelles = titres(langue);
      const rangee = largeurRangee(ecran);
      for (const reglage of [0.85, 1, 1.15, 1.3, 2]) {
        const echelle = echelleLibelles(libelles, rangee, reglage);
        expect(echelle).toBeGreaterThanOrEqual(1);
        expect(echelle).toBeLessThanOrEqual(1.3);
        const entiers = libellesEntiers(libelles, rangee, echelle);
        for (const actif of [0, 1, 2, 3, 4]) {
          const colonnes = colonnesOnglets(libelles, rangee, echelle, actif);
          libelles.forEach((l, i) => {
            if (entiers || i === actif) expect(colonnes[i]).toBeGreaterThanOrEqual(largeurLibelle(l, TAILLE_LIBELLE * echelle) - 0.01);
          });
          for (const c of colonnes) expect(c).toBeGreaterThanOrEqual(LARGEUR_MIN_ONGLET - 0.01);
          expect(colonnes.reduce((n, c) => n + c, 0)).toBeCloseTo(rangee - 8);
        }
      }
    });
  });

  test('le texte agrandi l\'est vraiment quand il y a la place, en gardant l\'air de chaque libellé', () => {
    // Chasses réelles d'Inter (13 déc.) et 4 px d'air par colonne (lot 12) : en français, 128 % à 430 px, 122 % à 412 px
    expect(echelleLibelles(titres('en'), largeurRangee(360), 1.3)).toBe(1.3);
    expect(echelleLibelles(titres('fr'), largeurRangee(430), 1.3)).toBeGreaterThanOrEqual(1.28);
    expect(echelleLibelles(titres('fr'), largeurRangee(412), 1.3)).toBeGreaterThanOrEqual(1.22);
    // texte-mini, le jeton de la charte (lot 12)
    expect(TAILLE_LIBELLE).toBe(12);
  });

  test('régression (lot 12, chef, 13 déc.) : trop étroite pour les cinq libellés, la barre ne garde que celui de l\'onglet actif', () => {
    const fr = titres('fr');
    expect(AIR_LIBELLE).toBe(4);
    // À 320 dp, 2 px de reste coupaient « Compte » : il faut 4 px d'air par colonne
    expect(libellesEntiers(fr, largeurRangee(320))).toBe(false);
    expect(libellesEntiers(fr, largeurRangee(340))).toBe(false);
    for (const ecran of [360, 390, 412]) expect(libellesEntiers(fr, largeurRangee(ecran))).toBe(true);
    // Les inactifs prennent la largeur d'un doigt, l'actif celle de son libellé, et le reste est partagé
    const colonnes = colonnesOnglets(fr, largeurRangee(320), 1, 3);
    expect(colonnes[3]).toBeGreaterThanOrEqual(largeurLibelle(fr[3]));
    expect(new Set([colonnes[0], colonnes[1], colonnes[2], colonnes[4]]).size).toBe(1);
    // L'écran ne rend le libellé d'un inactif que si les cinq tiennent ; TalkBack lit toujours le nom complet
    const barre = lire('navigation', 'BarreOnglets.jsx');
    expect(barre).toMatch(/libelle=\{entiers \|\| actif\}/);
    expect(barre).toMatch(/\{libelle \? \(/);
    // Le nom complet reste lu ; le nombre entier s'y ajoute seulement s'il y a des non lues
    expect(barre).toMatch(/accessibilityLabel=\{libelleAvecNonLues\(langue, titre, nombre\)\}/);
  });

  test('dès 412 px, au réglage normal, les cinq colonnes sont égales (chef, 9 déc. ; 412 px depuis « Applications », 13 déc.)', () => {
    expect(new Set(colonnesOnglets(titres('fr'), largeurRangee(412))).size).toBe(1);
  });

  test('sous 340 px, la pilule se rapproche des bords : 8 px au lieu de 12 (chef, 13 déc.)', () => {
    expect(largeurRangee(320)).toBe(304);
    expect(largeurRangee(360)).toBe(336);
  });

  test('la pilule est assez haute pour le doigt', () => {
    expect(PILULE_H).toBeGreaterThanOrEqual(56);
  });

  test('chaque onglet montre son libellé, actif ou non (chef, 9 déc. : comme WhatsApp)', () => {
    const barre = lire('navigation', 'BarreOnglets.jsx');
    expect(barre).not.toMatch(/\{actif \? \(\s*<Text/);
    expect(barre).not.toMatch(/adjustsFontSizeToFit|minimumFontScale/);
  });

  test('la pilule entière reste au-dessus de la barre du système, et le contenu aussi (essai MOB-01)', () => {
    // L'ancienne formule retirait 8 px : le bas de la pilule passait sous la marge
    const ancienne = (inset) => Math.max(inset - 8, 12);
    const auDessus = (ecart, inset) => ecart >= inset + ECART_SYSTEME;
    for (const inset of [48, 24]) {
      expect(auDessus(ecartBas(inset), inset)).toBe(true);
      expect(auDessus(ancienne(inset), inset)).toBe(false);
      expect(margeContenuOnglets(inset)).toBe(PILULE_H + ecartBas(inset) + 16);
    }
    expect(ecartBas(48)).toBe(56);
    expect(ecartBas(24)).toBe(32);
    expect(ecartBas(0)).toBe(ECART_SYSTEME);
    expect(hauteurOnglets(48)).toBe(PILULE_H + 56);
    expect(lire('verre', 'Verre.jsx')).toMatch(/margeContenuOnglets\(useSafeAreaInsets\(\)\.bottom, supplement, Platform\.OS\)/);
  });

  test('iOS garde la pilule flottante ; Android pose une barre pleine au-dessus du système (essai MOB-01, 2 bis)', () => {
    const ios = cadreBarre('ios', 34, 390);
    expect(ios.variante).toBe('pilule');
    expect(ios.opaque).toBe(false);
    expect(ios.bottom).toBe(34 + ECART_SYSTEME);
    expect(ios.left).toBe(margeCote(390));
    expect(ios.hauteur).toBe(PILULE_H);
    expect(margeContenuOnglets(34, 16, 'ios')).toBe(PILULE_H + ios.bottom + 16);
    for (const inset of [48, 24]) {
      const android = cadreBarre('android', inset, 390);
      // L'ancienne pilule flottait (bas = marge + 8, bords rentrés) et laissait la marge système transparente
      expect(android.variante).toBe('pleine');
      expect(android.opaque).toBe(true);
      expect(android.bottom).toBe(0);
      expect(android.left).toBe(0);
      expect(android.right).toBe(0);
      expect(android.paddingBas).toBe(inset);
      expect(android.hauteur).toBe(BARRE_ANDROID_H);
      expect(android.bottom).not.toBe(ecartBas(inset));
      expect(hauteurOnglets(inset, 'android')).toBe(BARRE_ANDROID_H + inset);
      expect(margeContenuOnglets(inset, 16, 'android')).toBe(BARRE_ANDROID_H + inset + 16);
    }
    const barre = lire('navigation', 'BarreOnglets.jsx');
    expect(barre).toMatch(/cadreBarre\(Platform\.OS, insets\?\.bottom, width\)/);
    expect(barre).toMatch(/cadre\.variante === 'pleine'/);
    expect(barre).toMatch(/paddingBottom: cadre\.paddingBas/);
    expect(barre).toMatch(/backgroundColor: couleurs\.cellule/);
  });

  test('transition fluide au changement d\'onglet (chef, 9 déc.), rien quand le téléphone demande moins de mouvement', () => {
    const barre = lire('navigation', 'BarreOnglets.jsx');
    expect(barre).toMatch(/useReducedMotion/);
    expect(barre).toMatch(/withSpring\(cible, RESSORT_PASTILLE\)/);
    // eslint-disable-next-line global-require
    const { animationOnglets } = require('../src/navigation/barre');
    expect(animationOnglets(false)).toBe('shift');
    expect(animationOnglets(true)).toBe('none');
    const layout = lire('app', '(onglets)', '_layout.jsx');
    expect(layout).toMatch(/animation: animationOnglets\(reduire\)/);
  });

  test('la pastille se pose au centre de la colonne de l\'onglet actif, dans la rangée', () => {
    // eslint-disable-next-line global-require
    const { xPastille, PAD_PILULE: pad } = require('../src/navigation/barre');
    const egales = [70, 70, 70, 70, 70];
    expect(xPastille(0, egales)).toBeCloseTo(pad + (70 - PASTILLE.largeur) / 2);
    expect(xPastille(4, egales) + PASTILLE.largeur).toBeLessThanOrEqual(pad + 350);
    const inegales = [68, 53, 48, 48, 71];
    expect(xPastille(3, inegales) + largeurPastille(48) / 2).toBeCloseTo(pad + 68 + 53 + 48 + 24);
  });

  test('régression (chef, 13 déc.) : la pastille du Compte reste dans sa colonne et dans la rangée, de 320 à 412 px, texte agrandi compris', () => {
    // eslint-disable-next-line global-require
    const { xPastille, PAD_PILULE: pad, ECART_PASTILLE } = require('../src/navigation/barre');
    const titres = ['Aujourd’hui', 'Planning', 'Scanner', 'Applications', 'Compte'];
    for (const ecran of [320, 360, 393, 412]) {
      for (const reglage of [1, 1.3, 2]) {
        const rangee = largeurRangee(ecran);
        const colonnes = colonnesOnglets(titres, rangee, echelleLibelles(titres, rangee, reglage));
        const fin = pad + colonnes.reduce((total, c) => total + c, 0);
        const largeur = largeurPastille(colonnes[4]);
        expect(largeur).toBeLessThanOrEqual(colonnes[4]);
        expect(largeur).toBeGreaterThanOrEqual(28 + 4);
        expect(xPastille(4, colonnes) + largeur).toBeLessThanOrEqual(fin - ECART_PASTILLE + 0.01);
      }
    }
  });

  test('la pastille garde 56 px dans une colonne assez large', () => {
    expect(largeurPastille(76)).toBe(PASTILLE.largeur);
    expect(largeurPastille(40)).toBe(32);
  });
});

describe('le badge de l\'école', () => {
  test('sans identité reçue du serveur (Planner seul), rien', () => {
    expect(badgeEcole(IDENTITE_PLANNER)).toBeNull();
  });

  test('avec l\'identité du serveur : le nom court et l\'adresse du logo', () => {
    const badge = badgeEcole({ nom: 'École d\'essai', nom_court: 'Essai', logo: { version: 3 } });
    expect(badge.nom).toBe('Essai');
    expect(badge.logo).toMatch(/\/etablissement\/logo\?v=3$/);
  });

  test('sans logo, le nom seul ; sans nom court, rien', () => {
    expect(badgeEcole({ nom: 'École d\'essai', nom_court: 'Essai', logo: null })).toEqual({ nom: 'Essai', logo: null });
    expect(badgeEcole({ nom: 'École d\'essai', nom_court: '  ', logo: null })).toBeNull();
  });

  test("l'ouverture montre le nom complet de l'école, sinon son nom court, sinon rien (Planner seul)", () => {
    expect(nomOuverture(IDENTITE_PLANNER)).toBeNull();
    expect(nomOuverture({ nom: "École d'essai", nom_court: 'Essai' })).toBe("École d'essai");
    expect(nomOuverture({ nom: '', nom_court: 'Essai' })).toBe('Essai');
    expect(nomOuverture({ nom: ' ', nom_court: ' ' })).toBeNull();
  });

  test('le composant ne lit que l\'identité du serveur : aucun nom ni logo écrit dans le fichier', () => {
    const composant = lire('ui', 'BadgeEcole.jsx');
    expect(composant).toMatch(/badgeEcole\(\)/);
    expect(composant).not.toMatch(/require\(|\.png|\.svg|https?:/);
  });
});

describe('l\'en-tête commun', () => {
  const ecran = lire('board', 'Ecran.jsx');

  test('le badge de l\'école figure sur les écrans racine seulement (espaces par défaut)', () => {
    expect(ecran).toMatch(/ecole = espaces/);
    expect(ecran).toMatch(/<BadgeEcole/);
  });

  test('plus de bandeau ni de capitales espacées : titre en phrase sur le fond', () => {
    expect(ecran).not.toMatch(/textTransform|letterSpacing|panneau|creerStyles|cadre/);
  });

  test('plus d\'icônes Material dans l\'en-tête et la barre', () => {
    for (const f of [['board', 'Ecran.jsx'], ['navigation', 'BarreOnglets.jsx']]) {
      expect(lire(...f)).not.toMatch(/MaterialCommunityIcons/);
    }
  });

  test('régression (essai du 9 déc.) : plus de bouton ni de feuille des espaces, qui répétaient la barre et Ressources', () => {
    expect(ecran).not.toMatch(/BoutonEspaces/);
    expect(fs.existsSync(path.join(src, 'espaces', 'BoutonEspaces.jsx'))).toBe(false);
  });
});

describe('régression (essai du 9 déc.) : onglets tassés à gauche', () => {
  // eslint-disable-next-line global-require
  const { styleOnglet } = require('../src/navigation/barre');

  test('chaque onglet prend la largeur de sa colonne', () => {
    expect(styleOnglet(66)).toEqual({ flexGrow: 0, flexShrink: 1, flexBasis: 66 });
  });

  test.each([['navigation', 'BarreOnglets.jsx'], ['semaine', 'GrilleSemaine.jsx']])('%s/%s : la mise en page ne passe pas par un style-fonction de Pressable', (...chemin) => {
    expect(lire(...chemin)).not.toMatch(/style=\{\(\{\s*pressed/);
  });

  test('la barre pose la place de chaque onglet par styleOnglet', () => {
    expect(lire('navigation', 'BarreOnglets.jsx')).toMatch(/style=\{styleOnglet\(largeur\)\}/);
  });
});

describe('avatar du Compte', () => {
  const couleurs = { accent: '#17395C', surAccent: '#FFFFFF', lettre: '#1C1917', filet: '#E7E5E4' };

  test('au repos, le rond n\'est pas en couleur vive : une seule marque d\'onglet actif (essai MOB-01)', () => {
    const repos = couleursAvatar(false, couleurs);
    const allume = couleursAvatar(true, couleurs);
    // L'ancienne règle peignait le rond en accent même quand un autre onglet portait la pastille
    expect(repos.fond).toBe(couleurs.filet);
    expect(repos.fond).not.toBe(couleurs.accent);
    expect(repos.encre).toBe(couleurs.lettre);
    expect(repos.icone).toBe(couleurs.lettre);
    expect(repos.bordure).toBe(0);
    expect(allume.fond).toBe(couleurs.accent);
    expect(allume.encre).toBe(couleurs.surAccent);
    expect(allume.icone).toBe(couleurs.surAccent);
    expect(allume.bordure).toBe(2);
    const icone = lire('navigation', 'IconeCompte.jsx');
    expect(icone).toMatch(/couleursAvatar\(actif, couleurs\)/);
    expect(icone).not.toMatch(/backgroundColor: couleurs\.accent/);
  });
});

describe('transitions de la pile', () => {
  // eslint-disable-next-line global-require
  const { ECRANS_EN_FONDU, OPTIONS_PILE, OPTIONS_FONDU } = require('../src/navigation/transitions');
  const existe = (nom) => {
    const base = path.join(src, 'app', nom);
    return fs.existsSync(`${base}.jsx`) || fs.existsSync(base);
  };

  test('chaque écran en fondu est une vraie route', () => {
    for (const nom of ECRANS_EN_FONDU) expect(existe(nom)).toBe(true);
  });

  test('poussée native par défaut, fondu seulement pour les onglets, le scanner et la connexion', () => {
    expect(OPTIONS_PILE.animation).toBe('default');
    expect(OPTIONS_FONDU.animation).toBe('fade');
    expect(ECRANS_EN_FONDU).toEqual(expect.arrayContaining(['(onglets)', 'scanner', 'connexion']));
    expect(ECRANS_EN_FONDU).not.toContain('seance/[id]');
    expect(ECRANS_EN_FONDU).not.toContain('cours/[classe]');
  });

  test('les écrans empilés portent le geste de retour ; les onglets et la racine en fondu non (essai MOB-01)', () => {
    expect(OPTIONS_PILE.gestureEnabled).toBe(true);
    expect(OPTIONS_FONDU.gestureEnabled).toBe(false);
    expect(ECRANS_EN_FONDU).toContain('(onglets)');
    const racine = lire('app', '_layout.jsx');
    expect(racine).toMatch(/screenOptions=\{\{ \.\.\.OPTIONS_PILE/);
    expect(racine).toMatch(/options=\{OPTIONS_FONDU\}/);
    // La pile native installée ignore le geste sur Android : le drapeau est forcé à false
    const pile = fs.readFileSync(path.join(__dirname, '..', 'node_modules', 'expo-router', 'build', 'react-navigation', 'native-stack', 'views', 'NativeStackView.native.js'), 'utf8');
    expect(pile).toMatch(/Platform\.OS === 'android' \?/);
    expect(pile).toMatch(/false : gestureEnabled/);
  });

  test('la pile racine lit ce tableau au lieu de poser un fondu partout', () => {
    const racine = lire('app', '_layout.jsx');
    expect(racine).toMatch(/ECRANS_EN_FONDU\.map/);
    expect(racine).not.toMatch(/animation: 'fade'/);
  });
});
