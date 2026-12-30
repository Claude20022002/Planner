/**
 * Recherche de motifs du terminal simulé (grep, find -name), à coût borné : le motif devient un
 * automate qui lit chaque caractère une seule fois, sans jamais revenir en arrière. Le coût est au
 * plus (taille du motif × taille du texte), et se compte dans la mesure de la partie.
 *
 * La syntaxe est celle des expressions de JavaScript, sans les références (\1) ni les conditions
 * de contexte ((?=…), (?<!…)) : . * + ? {m,n} [a-z] [^…] ( ) | ^ $ \d \w \s \b.
 */
import { ETATS_MAX, LimiteTerminal, MOTIF_MAX, Mesure } from './limites.js';

const invalide = () => { throw new SyntaxError('invalid pattern'); };
const nonGere = () => { throw new LimiteTerminal('unsupported pattern'); };
const tropGrand = () => { throw new LimiteTerminal('regular expression too big'); };

/** Forme commune des majuscules et minuscules d'un caractère. */
const plier = (c) => {
  const haut = c.toUpperCase();
  return haut.length !== 1 || (c.charCodeAt(0) >= 128 && haut.charCodeAt(0) < 128) ? c : haut;
};
const estMot = (c) => c !== undefined && /\w/.test(c);
const FIN_DE_LIGNE = '\n\r\u2028\u2029';
const CLASSES = {
  d: (c) => /\d/.test(c), D: (c) => !/\d/.test(c),
  w: (c) => /\w/.test(c), W: (c) => !/\w/.test(c),
  s: (c) => /\s/.test(c), S: (c) => !/\s/.test(c),
};
const CONTROLES = { t: '\t', n: '\n', r: '\r', v: '\v', f: '\f' };

/** Lit un motif et rend son arbre ; SyntaxError si JavaScript le refuserait. */
class Lecteur {
  constructor(source, insensible) {
    this.source = source;
    this.insensible = insensible;
    this.i = 0;
    this.groupes = (source.replace(/\\[^]/g, '').match(/\((?!\?[:=!]|\?<[=!])/g) ?? []).length;
    this.nommes = /\(\?<[A-Za-z_$]/.test(source);
  }

  caractere(c) {
    const voulu = this.insensible ? plier(c) : c;
    return { type: 'car', test: this.insensible ? (x) => plier(x) === voulu : (x) => x === voulu };
  }

  lire() {
    const arbre = this.choix();
    if (this.i < this.source.length) invalide();
    return arbre;
  }

  choix() {
    const branches = [this.suite()];
    while (this.source[this.i] === '|') { this.i += 1; branches.push(this.suite()); }
    return branches.length === 1 ? branches[0] : { type: 'choix', branches };
  }

  suite() {
    const elements = [];
    while (this.i < this.source.length && this.source[this.i] !== '|' && this.source[this.i] !== ')') elements.push(this.element());
    return { type: 'suite', elements };
  }

  element() {
    const c = this.source[this.i];
    if (c === '^' || c === '$') { this.i += 1; return { type: 'position', sorte: c }; }
    if (c === '\\' && /[bB]/.test(this.source[this.i + 1] ?? '')) { this.i += 2; return { type: 'position', sorte: this.source[this.i - 1] }; }
    return this.repetition(this.atome());
  }

  /** {m}, {m,} ou {m,n} à la position courante, sinon null : l'accolade est alors un caractère. */
  accolades() {
    const lecture = /\{(\d+)(,(\d*))?\}/y;
    lecture.lastIndex = this.i;
    const m = lecture.exec(this.source);
    if (!m) return null;
    const min = Number(m[1]);
    return { min, max: m[2] === undefined ? min : m[3] === '' ? Infinity : Number(m[3]), longueur: m[0].length };
  }

  repetition(noeud) {
    const c = this.source[this.i];
    let borne = { '*': { min: 0, max: Infinity, longueur: 1 }, '+': { min: 1, max: Infinity, longueur: 1 }, '?': { min: 0, max: 1, longueur: 1 } }[c];
    if (c === '{') borne = this.accolades();
    if (!borne) return noeud;
    if (borne.min > borne.max) invalide();
    this.i += borne.longueur;
    if (this.source[this.i] === '?') this.i += 1; // « au plus court » : sans effet sur « trouvé ou non »
    return { type: 'repetition', noeud, min: borne.min, max: borne.max };
  }

  atome() {
    const c = this.source[this.i];
    if ('*+?'.includes(c) || (c === '{' && this.accolades())) invalide();
    this.i += 1;
    if (c === '.') return { type: 'car', test: (x) => !FIN_DE_LIGNE.includes(x) };
    if (c === '(') return this.groupe();
    if (c === '[') return this.ensemble();
    if (c !== '\\') return this.caractere(c);
    const lu = this.echappement(false);
    return typeof lu === 'string' ? this.caractere(lu) : { type: 'car', test: lu };
  }

  groupe() {
    if (this.source[this.i] === '?') {
      const debut = /\?(:|<?[=!]|<[A-Za-z_$][\w$]*>)/y;
      debut.lastIndex = this.i;
      const m = debut.exec(this.source);
      if (!m) invalide();
      if (/[=!]$/.test(m[1])) nonGere();
      this.i += m[0].length;
    }
    const contenu = this.choix();
    if (this.source[this.i] !== ')') invalide();
    this.i += 1;
    return contenu;
  }

  /** Après une barre oblique inverse : un caractère, ou le test d'une classe (\d, \w, \s). */
  echappement(dansEnsemble) {
    const c = this.source[this.i];
    if (c === undefined) invalide();
    this.i += 1;
    if (CLASSES[c]) return CLASSES[c];
    if (CONTROLES[c]) return CONTROLES[c];
    if (dansEnsemble && c === 'b') return '\b';
    const code = { x: /[0-9a-fA-F]{2}/y, u: /[0-9a-fA-F]{4}/y, c: /[A-Za-z]/y }[c];
    if (code) {
      code.lastIndex = this.i;
      const m = code.exec(this.source);
      if (m) { this.i += m[0].length; return String.fromCharCode(c === 'c' ? m[0].charCodeAt(0) % 32 : parseInt(m[0], 16)); }
      if (c === 'c') { this.i -= 1; return '\\'; }
      return c;
    }
    if (c === 'k' && !dansEnsemble && this.nommes) nonGere();
    if (/[1-9]/.test(c) && !dansEnsemble) {
      const nombre = /\d+/y;
      nombre.lastIndex = this.i - 1;
      if (Number(nombre.exec(this.source)[0]) <= this.groupes) nonGere();
    }
    if (/[0-7]/.test(c)) {
      const octal = /[0-3][0-7]{0,2}|[4-7][0-7]?/y;
      octal.lastIndex = this.i - 1;
      const m = octal.exec(this.source)[0];
      this.i += m.length - 1;
      return String.fromCharCode(parseInt(m, 8));
    }
    return c;
  }

  ensemble() {
    const nie = this.source[this.i] === '^';
    if (nie) this.i += 1;
    const tests = [];
    const membre = () => {
      const c = this.source[this.i];
      if (c === undefined) invalide();
      this.i += 1;
      return c === '\\' ? this.echappement(true) : c;
    };
    const ajouter = (m) => tests.push(typeof m === 'string' ? (x) => x === m : m);
    while (this.source[this.i] !== ']') {
      const de = membre();
      if (this.source[this.i] !== '-' || this.source[this.i + 1] === ']' || this.source[this.i + 1] === undefined) { ajouter(de); continue; }
      this.i += 1;
      const a = membre();
      if (typeof de !== 'string' || typeof a !== 'string') { ajouter(de); ajouter('-'); ajouter(a); continue; }
      if (de > a) invalide();
      tests.push((x) => x >= de && x <= a);
    }
    this.i += 1;
    const contient = (x) => tests.some((t) => t(x));
    const present = this.insensible ? (x) => contient(x) || contient(plier(x)) || contient(x.toLowerCase()) : contient;
    // Lire un caractère compare chaque membre : jusqu'à trois fois quand la casse est ignorée
    return { type: 'car', test: nie ? (x) => !present(x) : present, cout: Math.max(1, tests.length * (this.insensible ? 3 : 1)) };
  }
}

/** Transforme l'arbre en états ; chaque état connaît le ou les suivants. */
const preparer = (arbre, mesure) => {
  const etats = [];
  let visites = 0;
  const etat = (e) => {
    if (etats.length >= ETATS_MAX) tropGrand();
    return etats.push(e) - 1;
  };
  const poser = (noeud, suivant) => {
    visites += 1;
    mesure.ajouter(1);
    if (visites > 10 * ETATS_MAX) tropGrand();
    if (noeud.type === 'car') return etat({ test: noeud.test, cout: noeud.cout ?? 1, suivant });
    if (noeud.type === 'position') return etat({ position: noeud.sorte, suivant });
    if (noeud.type === 'suite') return noeud.elements.reduceRight((apres, n) => poser(n, apres), suivant);
    if (noeud.type === 'choix') return etat({ voies: noeud.branches.map((n) => poser(n, suivant)) });
    let { min, max } = noeud;
    let entree = suivant;
    if (max === Infinity) {
      const boucle = etat({ voies: [suivant] });
      const corps = poser(noeud.noeud, boucle);
      etats[boucle].voies.push(corps);
      entree = min > 0 ? corps : boucle;
      min = Math.max(0, min - 1);
    } else {
      for (; max > min; max -= 1) entree = etat({ voies: [suivant, poser(noeud.noeud, entree)] });
    }
    for (; min > 0; min -= 1) entree = poser(noeud.noeud, entree);
    return entree;
  };
  const fin = etat({ fin: true });
  return { etats, depart: poser(arbre, fin) };
};

const positionTenue = (sorte, texte, i) => {
  if (sorte === '^') return i === 0;
  if (sorte === '$') return i === texte.length;
  return (estMot(texte[i - 1]) !== estMot(texte[i])) === (sorte === 'b');
};

const chercher = ({ etats, depart }, texte, mesure) => {
  mesure.ajouter(etats.length);
  const vus = new Int32Array(etats.length).fill(-1);
  let actifs = [];
  for (let i = 0; ; i += 1) {
    // Les états atteints en lisant le caractère précédent, plus un nouveau départ à cette position
    const pile = [depart];
    let pas = 1;
    for (const e of actifs) {
      pas += e.cout;
      if (e.test(texte[i - 1])) pile.push(e.suivant);
    }
    actifs = [];
    while (pile.length) {
      const n = pile.pop();
      pas += 1;
      if (vus[n] === i) continue;
      vus[n] = i;
      const e = etats[n];
      if (e.fin) { mesure.ajouter(pas); return true; }
      if (e.test) actifs.push(e);
      else if (e.voies) pile.push(...e.voies);
      else if (positionTenue(e.position, texte, i)) pile.push(e.suivant);
    }
    mesure.ajouter(pas);
    if (i === texte.length) return false;
  }
};

/**
 * Prépare un motif de grep ; la préparation se compte aussi dans la mesure. Un motif mal écrit (« *.txt ») se cherche comme un simple texte.
 * @returns {(texte: string, mesure: { ajouter: (pas: number) => void }) => boolean}
 */
export const motifTexte = (source, { insensible = false, mesure = new Mesure() } = {}) => {
  if (source.length > MOTIF_MAX) tropGrand();
  mesure.ajouter(source.length);
  const lecteur = new Lecteur(source, insensible);
  let arbre;
  try {
    arbre = lecteur.lire();
  } catch (erreur) {
    if (!(erreur instanceof SyntaxError)) throw erreur;
    arbre = { type: 'suite', elements: source.split('').map((c) => lecteur.caractere(c)) };
  }
  const automate = preparer(arbre, mesure);
  return (texte, mesureTexte) => chercher(automate, texte, mesureTexte);
};

/** Un nom de fichier répond-il à ce motif ? « * » vaut toute suite, « ? » un caractère ; casse ignorée. */
export const motifNom = (motif, nom, mesure) => {
  let i = 0;
  let j = 0;
  let etoile = -1;
  let reprise = 0;
  while (j < nom.length) {
    mesure.ajouter(1);
    if (motif[i] === '*') { etoile = i; reprise = j; i += 1; }
    else if (i < motif.length && (motif[i] === '?' || plier(motif[i]) === plier(nom[j]))) { i += 1; j += 1; }
    else if (etoile >= 0) { reprise += 1; i = etoile + 1; j = reprise; }
    else return false;
  }
  while (motif[i] === '*') { mesure.ajouter(1); i += 1; }
  return i === motif.length;
};
