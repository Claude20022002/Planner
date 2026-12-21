// Rôle : configuration de Tailwind (NativeWind) tirée de la charte de Planner ; aucune valeur écrite à la main (avenant 2, § 4 bis).
const charte = require('../shared/charte/jetons.json');
const { tailleTailwind } = require('./echelle');

const valeurs = (famille) => Object.fromEntries(Object.entries(charte.familles[famille]).map(([nom, jeton]) => [nom, jeton.valeur]));
const px = (rem) => `${Math.round(parseFloat(rem) * 16)}px`;
const rayons = valeurs('rayons');

// Couleurs du thème courant (clair ou sombre, couleur de l'école) : variables posées par FournisseurUi
const SEMANTIQUES = ['fond', 'cellule', 'filet', 'bord', 'lettre', 'lettre-attenuee', 'cadre', 'accent', 'sur-accent', 'en-cours', 'reporte', 'annule'];
const variables = Object.fromEntries(SEMANTIQUES.map((nom) => [nom, `rgb(var(--${nom}) / <alpha-value>)`]));

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    // Tailles de texte de la charte, et elles seules (lot 12) : text-xs 12, sm 14, base 17, lg 18, 2xl 22, 3xl 28, 5xl 40 px
    fontSize: tailleTailwind(),
    extend: {
      colors: { ...variables, charte: valeurs('couleurs') },
      borderRadius: {
        commande: px(rayons['rayon-commande']),
        petit: px(rayons['rayon-petit']),
        carte: px(rayons.rayon),
        grand: px(rayons['rayon-grand']),
        pilule: '9999px',
      },
      fontFamily: {
        texte: ['Inter_400Regular'],
        moyen: ['Inter_500Medium'],
        demi: ['Inter_600SemiBold'],
        gras: ['Inter_700Bold'],
      },
    },
  },
  plugins: [],
};
