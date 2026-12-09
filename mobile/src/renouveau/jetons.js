// Rôle : jetons du renouveau de l'interface mobile. Les couleurs viennent de la charte (shared/charte) et
// d'elle seule : c'est la seule chose conservée de l'existant. Tout le reste — typographie, espaces, rayons,
// mouvement, cibles — est défini ici, pour cette proposition de design.
import { couleurs as c, sombre as s, statuts as st, lignes as lg, panneau as pn, mouvement as mv } from '../../../shared/charte/index.js';
import { melanger } from '../../../shared/couleurs.js';

/** Statuts de séance que l'interface sait montrer */
export const STATUTS = ['planifie', 'confirme', 'reporte', 'a_reprogrammer', 'annule', 'realise'];

const teinte = (fond, couleur, part) => melanger(fond, couleur, part);
const canaux = (hexa) => [1, 3, 5].map((i) => parseInt(hexa.slice(i, i + 2), 16)).join(', ');

/**
 * Thème clair. Chaque couple « texte sur fond » vient d'une paire vérifiée de la charte
 * (shared/charte/jetons.json, familles `paires`) ou d'un mélange de deux de ses couleurs.
 */
const CLAIR = Object.freeze({
  id: 'clair',
  sombre: false,
  fond: c['gris-fond'],
  fiche: c.blanc,
  lettre: c.encre,
  lettreDouce: c['gris-texte'],
  filet: c['gris-trait'],
  bord: c['trait-fort'],
  action: c.bleu,
  surAction: c.blanc,
  actionAppuyee: c['bleu-profond'],
  focus: c.bleu,
  selection: c['bleu-pale'],
  surSelection: c['bleu-nuit'],
  // Écrans posés sur l'image de la caméra : le fond sombre de la charte et ce qui s'y lit
  fondSombre: c.ecran,
  surFondSombre: c.blanc,
  voile: `rgba(${canaux(c.ecran)}, 0.72)`,
  statuts: Object.freeze({
    planifie: { texte: st['statut-planifie'], fond: st['statut-planifie-fond'] },
    confirme: { texte: st['statut-confirme'], fond: st['statut-confirme-fond'] },
    reporte: { texte: st['statut-reporte'], fond: st['statut-reporte-fond'] },
    a_reprogrammer: { texte: st['statut-reporte'], fond: st['statut-reporte-fond'] },
    annule: { texte: st['statut-annule'], fond: st['statut-annule-fond'] },
    realise: { texte: st['statut-realise'], fond: st['statut-realise-fond'] },
  }),
  lignes: lg,
});

/**
 * Thème sombre. Les fonds des étiquettes d'état sont le fond de l'écran (couleurs.ecran), plus sombre que
 * la fiche : les lampes de la charte y sont vérifiées à 4,5:1, un fond teinté les ferait passer sous le seuil.
 */
const SOMBRE = Object.freeze({
  id: 'sombre',
  sombre: true,
  fond: c.ecran,
  fiche: s['surface-sombre'],
  lettre: s['texte-sombre'],
  lettreDouce: s['texte-sombre-second'],
  filet: teinte(s['surface-sombre'], s['texte-sombre'], 0.16),
  bord: c['trait-fort'],
  action: c['bleu-clair'],
  surAction: c.ecran,
  actionAppuyee: teinte(c['bleu-clair'], c.ecran, 0.2),
  focus: s['focus-sombre'],
  selection: c['bleu-nuit'],
  surSelection: c['bleu-clair'],
  fondSombre: c.ecran,
  surFondSombre: c.blanc,
  voile: `rgba(${canaux(c.ecran)}, 0.72)`,
  statuts: Object.freeze({
    planifie: { texte: s['texte-sombre'], fond: c.ecran },
    confirme: { texte: pn['lampe-en-cours'], fond: c.ecran },
    reporte: { texte: pn['lampe-retard'], fond: c.ecran },
    a_reprogrammer: { texte: pn['lampe-retard'], fond: c.ecran },
    annule: { texte: pn['lampe-annule'], fond: c.ecran },
    realise: { texte: s['texte-sombre-second'], fond: c.ecran },
  }),
  lignes: lg,
});

export const THEMES = Object.freeze({ clair: CLAIR, sombre: SOMBRE });
export const THEME_PAR_DEFAUT = SOMBRE;

/** Couleurs d'un statut de séance dans le thème donné : { texte, fond } */
export const couleursStatut = (theme, statut) => theme.statuts[statut] ?? theme.statuts.planifie;

/** Police unique : Inter, déjà installée par l'application */
export const POLICES = Object.freeze({
  normale: 'Inter_400Regular',
  moyenne: 'Inter_500Medium',
  demi: 'Inter_600SemiBold',
  grasse: 'Inter_700Bold',
});

/**
 * Échelle de texte : six tailles, jamais de capitales ni d'espacement de lettres (RI-43).
 * `chiffres` aligne les chiffres d'une heure ou d'un compte sur une largeur fixe.
 */
export const TEXTES = Object.freeze({
  titreEcran: { taille: 30, interligne: 36, police: POLICES.grasse, chiffres: false },
  titre: { taille: 22, interligne: 28, police: POLICES.grasse, chiffres: false },
  intertitre: { taille: 17, interligne: 24, police: POLICES.demi, chiffres: false },
  corps: { taille: 16, interligne: 24, police: POLICES.normale, chiffres: false },
  secondaire: { taille: 14, interligne: 20, police: POLICES.normale, chiffres: false },
  legende: { taille: 12, interligne: 16, police: POLICES.moyenne, chiffres: false },
  heure: { taille: 16, interligne: 24, police: POLICES.demi, chiffres: true },
  compte: { taille: 12, interligne: 16, police: POLICES.demi, chiffres: true },
});

/** Grille d'espacement : tout écart est un multiple de 4 */
export const ESPACES = Object.freeze({ 1: 4, 2: 8, 3: 12, 4: 16, 5: 24, 6: 32, 7: 48 });
export const MARGE = ESPACES[4];

/** Rayons courts : une étiquette, une commande, une fiche */
export const RAYONS = Object.freeze({ etiquette: 6, commande: 10, fiche: 16 });

/** Hauteurs fixes : rien ne change de taille pendant un chargement */
export const HAUTEURS = Object.freeze({
  entete: 56,
  champ: 48,
  bouton: 48,
  cible: 48,
  cibleSecondaire: 44,
  onglets: 64,
  ligneSeance: 72,
  trait: 1,
});

/** Épaisseurs de trait */
export const TRAITS = Object.freeze({ filet: 1, bord: 1, accent: 2 });

const ms = (valeur) => parseFloat(valeur);

/**
 * Mouvement : trois effets seulement. Les durées et la courbe sont celles de la charte (RI-22) ;
 * l'échelle d'appui, la montée et le décalage de la cascade sont propres à cette proposition.
 */
export const MOUVEMENT = Object.freeze({
  rapide: ms(mv['duree-rapide']),
  normale: ms(mv.duree),
  lente: ms(mv['duree-lente']),
  courbe: mv['courbe-tableau'],
  appui: 0.98,
  montee: 8,
  cascade: 40,
  cascadeMax: 8,
});

/** Rien avant une seconde (RI-35) : le squelette n'apparaît qu'après ce délai */
export const SEUIL_SQUELETTE_MS = 1000;
