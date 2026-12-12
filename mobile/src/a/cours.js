/**
 * Liste de Mes cours, côté étudiant (version A ; réponse de Whissy du 10 déc.) : l'union des cours
 * des séances gardées sur le téléphone et des classes qui ont un espace (/etudiant/cours), réunis
 * par code de cours. Chaque cours porte :
 *  - sa prochaine séance : ni finie, ni annulée, ni à reprogrammer ;
 *  - la classe à ouvrir : celle du groupe de sa prochaine séance, sinon la première ; aucune si le
 *    cours n'a pas d'espace de classe (il ouvre alors la page de son module) ;
 *  - le nombre de supports publiés dans ses classes, `null` s'il n'a pas pu être lu.
 * Tri : le cours qui vient le plus tôt d'abord, puis les cours sans séance à venir, par nom.
 * Règle pure : aucune lecture, aucun texte affiché.
 */

const SANS_LIEU = new Set(['annule', 'a_reprogrammer']);

const cleClasse = (c) => `${c.id_cours}-${c.id_groupe}`;

const aVenir = (s, maintenant) => !SANS_LIEU.has(s.status) && s.start && s.end && s.end > maintenant;

const total = (cles, supports) => {
  const nombres = cles.map((cle) => supports[cle]);
  return nombres.some((n) => typeof n !== 'number') ? null : nombres.reduce((a, b) => a + b, 0);
};

export const listeCours = ({ seances = [], classes = [], supports = {}, maintenant }) => {
  const parCode = new Map();
  const entree = (code, nom) => {
    if (!parCode.has(code)) parCode.set(code, { code, nom, prochaine: null, classes: [] });
    return parCode.get(code);
  };

  for (const c of classes) entree(c.code_cours, c.nom_cours).classes.push(c);
  for (const s of seances) {
    if (!s.courseCode) continue;
    const e = entree(s.courseCode, s.course);
    if (aVenir(s, maintenant) && (!e.prochaine || s.start < e.prochaine.start)) e.prochaine = s;
  }

  return [...parCode.values()]
    .map(({ code, nom, prochaine, classes: cs }) => {
      const groupe = prochaine?.raw?.id_groupe;
      const classe = cs.find((c) => groupe != null && c.id_groupe === groupe) ?? cs[0] ?? null;
      return {
        code,
        nom: classe?.nom_cours ?? nom,
        prochaine,
        classe: classe ? cleClasse(classe) : null,
        supports: cs.length ? total(cs.map(cleClasse), supports) : null,
      };
    })
    .sort((a, b) => {
      if (a.prochaine && b.prochaine) return a.prochaine.start - b.prochaine.start || a.nom.localeCompare(b.nom);
      if (a.prochaine || b.prochaine) return a.prochaine ? -1 : 1;
      return a.nom.localeCompare(b.nom);
    });
};

/** Au-delà de ce nombre de cours, Mes cours propose une recherche (A26 du plan, § 4.4) */
export const SEUIL_RECHERCHE = 8;

// Sans accents ni capitales : « algebre » trouve « Algèbre 1 »
const plier = (texte) =>
  String(texte ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase();

/**
 * Cours dont le nom contient chacun des mots cherchés, dans l'ordre de la liste (A26). Une
 * recherche vide rend la liste entière. Règle pure.
 */
export const filtrerCours = (liste, requete) => {
  const mots = plier(requete).split(/\s+/).filter(Boolean);
  if (!mots.length) return liste;
  return liste.filter((c) => {
    const nom = plier(c.nom);
    return mots.every((m) => nom.includes(m));
  });
};
