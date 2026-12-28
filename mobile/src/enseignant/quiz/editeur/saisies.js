// Rôle : brouillon des questions à écrire (MOB-25, lot B) : réponse courte, nombre, ordre, association, texte à trous, réponse rédigée. Chaque type sait se lire, repartir vers Planner et dire ce qui manque.
import { LIMITES, MOTIF_TROU } from '../../../../../shared/quiz/studio/types.js';

const CROCHETS = /\[([^[\]]*)\]/g;
const ecrit = (texte) => String(texte ?? '').trim();
const enDouble = (textes) => new Set(textes.map((x) => x.toLowerCase())).size !== textes.length;
const nombre = (texte) => (ecrit(texte) ? Number(ecrit(texte).replace(',', '.')) : NaN);
const affiche = (valeur) => (valeur === null || valeur === undefined ? '' : String(valeur).replace('.', ','));

/** Un identifiant libre dans la liste : « p1 », « p2 »… Les copies déjà faites suivent les identifiants gardés. */
export const idLibre = (liste, prefixe) => {
  for (let n = 1; ; n += 1) if (!liste.some((x) => x.id === `${prefixe}${n}`)) return `${prefixe}${n}`;
};

/** « La capitale est {{1}} » devient « La capitale est [Rabat] » ; une barre oblique sépare deux réponses acceptées. */
const versCrochets = (d) => String(d.texte ?? '').replace(MOTIF_TROU, (_, id) => `[${(d.trous ?? []).find((x) => String(x.id) === id)?.acceptees.join('/') ?? ''}]`);

const depuisCrochets = (texte) => {
  const trous = [];
  const avecReperes = String(texte ?? '').replace(CROCHETS, (_, dedans) => {
    trous.push({ id: String(trous.length + 1), acceptees: dedans.split('/').map(ecrit).filter(Boolean) });
    return `{{${trous.length}}}`;
  });
  return { texte: avecReperes, trous };
};

/** Un trou à liste déroulante, un repère répété ou un crochet dans le texte ne s'écrivent pas avec des crochets : le site s'en charge. */
const trousLisibles = (d) => {
  const reperes = [...String(d.texte ?? '').matchAll(MOTIF_TROU)].map((m) => m[1]);
  return new Set(reperes).size === reperes.length
    && !/[[\]]/.test(d.texte ?? '')
    && (d.trous ?? []).every((x) => !x.options && x.acceptees.every((a) => !/[[\]/]/.test(a)));
};

/** Par type : `lire` les données de Planner, `ecrire` celles à envoyer (`d` : les données d'origine), `motif` de refus (clé de texte) ou null. */
export const SAISIES = {
  reponse_courte: {
    lire: (d) => ({ acceptees: d.acceptees?.length ? [...d.acceptees] : [''], fautes: d.fautes === true }),
    ecrire: (s, d) => ({ acceptees: s.acceptees.map(ecrit).filter(Boolean), casse: d.casse === true, accents: d.accents === true, fautes: s.fautes }),
    motif: (s) => (s.acceptees.some(ecrit) ? null : 'acceptee'),
  },
  numerique: {
    lire: (d) => ({ valeur: affiche(d.valeur), tolerance: d.tolerance ? affiche(d.tolerance) : '', unite: d.unite ?? '' }),
    ecrire: (s) => ({ valeur: nombre(s.valeur), tolerance: ecrit(s.tolerance) ? nombre(s.tolerance) : 0, unite: ecrit(s.unite) || null }),
    motif: (s) => {
      if (!Number.isFinite(nombre(s.valeur))) return 'valeur';
      return ecrit(s.tolerance) && !(nombre(s.tolerance) >= 0) ? 'tolerance' : null;
    },
  },
  ordre: {
    lire: (d) => ({ elements: (d.elements ?? []).map((e) => ({ id: e.id, texte: e.texte ?? '' })) }),
    ecrire: (s) => ({ elements: s.elements.map((e) => ({ id: e.id, texte: ecrit(e.texte) })) }),
    motif: (s) => {
      const textes = s.elements.map((e) => ecrit(e.texte));
      if (textes.some((x) => !x)) return 'element';
      return enDouble(textes) ? 'doublon' : null;
    },
  },
  association: {
    lire: (d) => ({ paires: (d.paires ?? []).map((p) => ({ id: p.id, gauche: p.gauche ?? '', droite: p.droite ?? '' })) }),
    ecrire: (s, d) => ({ paires: s.paires.map((p) => ({ id: p.id, gauche: ecrit(p.gauche), droite: ecrit(p.droite) })), distracteurs: d.distracteurs ?? [] }),
    motif: (s) => {
      const cotes = ['gauche', 'droite'].map((cote) => s.paires.map((p) => ecrit(p[cote])));
      if (cotes.flat().some((x) => !x)) return 'paire';
      return cotes.some(enDouble) ? 'doublon' : null;
    },
  },
  texte_trous: {
    lisible: trousLisibles,
    lire: (d) => ({ texte: versCrochets(d) }),
    ecrire: (s, d) => ({ ...depuisCrochets(s.texte), casse: d.casse === true, accents: d.accents === true }),
    motif: (s) => {
      const { trous } = depuisCrochets(s.texte);
      if (!trous.length) return 'trou';
      if (trous.length > LIMITES.trous.max) return 'tropDeTrous';
      return trous.some((x) => !x.acceptees.length) ? 'trouVide' : null;
    },
  },
  reponse_libre: {
    lire: (d) => ({ corrige: d.corrige ?? '' }),
    ecrire: (s, d) => ({ corrige: ecrit(s.corrige) || null, longueur_max: d.longueur_max ?? 1500 }),
    motif: () => null,
  },
};

/** Le texte à trous comme l'étudiant le lira : chaque trou devient un blanc. */
export const apercuTrous = (texte) => String(texte ?? '').replace(CROCHETS, '_____');
