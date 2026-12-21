/**
 * Ordre des cartes et des sections de l'éditeur du Studio (QJE-14b).
 * Fonctions pures : le même geste (glisser, menu, Alt+flèches) produit le même ordre.
 */

const parOrdreQuestion = (a, b) => (a.ordre ?? 0) - (b.ordre ?? 0) || (a.id_question ?? 0) - (b.id_question ?? 0);
const parOrdreSection = (a, b) => (a.ordre ?? 0) - (b.ordre ?? 0) || (a.id_section ?? 0) - (b.id_section ?? 0);

export const questionsTriees = (questions = []) => [...questions].sort(parOrdreQuestion);
export const sectionsTriees = (sections = []) => [...sections].sort(parOrdreSection);

/** Liste complète des identifiants, dans l'ordre global enregistré. */
export const ordreGlobal = (questions) => questionsTriees(questions).map((q) => q.id_question);

/**
 * Cartes groupées : une section implicite tant qu'aucune section n'existe,
 * sinon une entrée par section, questions dans l'ordre global.
 */
export const grouperParSection = (sections, questions) => {
  const qs = questionsTriees(questions);
  const secs = sectionsTriees(sections);
  if (!secs.length) return [{ id_section: null, implicite: true, titre: '', questions: qs }];
  return secs.map((s) => ({ ...s, implicite: false, questions: qs.filter((q) => q.id_section === s.id_section) }));
};

export const carteDesSections = (questions) =>
  Object.fromEntries(questionsTriees(questions).map((q) => [String(q.id_question), q.id_section ?? null]));

const trouverQuestion = (groupes, idQuestion) => {
  for (let s = 0; s < groupes.length; s += 1) {
    const i = groupes[s].questions.findIndex((q) => q.id_question === idQuestion);
    if (i >= 0) return { s, i };
  }
  return null;
};

const platesDepuis = (groupes) => groupes.flatMap((g) => g.questions);

const resultatQuestions = (groupes) => {
  const plates = platesDepuis(groupes).map((q, ordre) => ({ ...q, ordre }));
  return {
    ok: true,
    ids: plates.map((q) => q.id_question),
    sections: Object.fromEntries(plates.map((q) => [String(q.id_question), q.id_section ?? null])),
    questions: plates,
  };
};

/**
 * Déplace une question vers une section et un index, l'index étant celui
 * de la section cible après le retrait de la question.
 */
export const deplacerQuestion = ({ questions, sections, idQuestion, idSectionCible, indexCible }) => {
  const groupes = grouperParSection(sections, questions).map((g) => ({ ...g, questions: [...g.questions] }));
  const depuis = trouverQuestion(groupes, idQuestion);
  if (!depuis) return { ok: false, code: 'cible' };
  const cible = idSectionCible ?? null;
  const sCible = groupes.findIndex((g) => (g.id_section ?? null) === cible);
  if (sCible < 0) return { ok: false, code: 'cible' };
  const [prise] = groupes[depuis.s].questions.splice(depuis.i, 1);
  if (!Number.isInteger(indexCible) || indexCible < 0 || indexCible > groupes[sCible].questions.length) return { ok: false, code: 'cible' };
  groupes[sCible].questions.splice(indexCible, 0, { ...prise, id_section: groupes[sCible].id_section });
  return resultatQuestions(groupes);
};

/** Destination Alt+↑/↓ : dans la section, ou la section voisine à la limite. */
export const destinationAltQuestion = ({ questions, sections, idQuestion, sens }) => {
  const groupes = grouperParSection(sections, questions);
  const pos = trouverQuestion(groupes, idQuestion);
  if (!pos || (sens !== -1 && sens !== 1)) return { ok: false, code: 'cible' };
  const { s, i } = pos;
  if (sens < 0) {
    if (i > 0) return { ok: true, idSectionCible: groupes[s].id_section, indexCible: i - 1 };
    if (s === 0) return { ok: false, code: 'cible' };
    return { ok: true, idSectionCible: groupes[s - 1].id_section, indexCible: groupes[s - 1].questions.length };
  }
  if (i < groupes[s].questions.length - 1) return { ok: true, idSectionCible: groupes[s].id_section, indexCible: i + 1 };
  if (s === groupes.length - 1) return { ok: false, code: 'cible' };
  return { ok: true, idSectionCible: groupes[s + 1].id_section, indexCible: 0 };
};

/** Destinations du menu « Déplacer » d'une question : chaque place de chaque section. */
export const destinationsQuestion = ({ questions, sections, idQuestion }) => {
  const groupes = grouperParSection(sections, questions);
  const pos = trouverQuestion(groupes, idQuestion);
  if (!pos) return [];
  const liste = [];
  groupes.forEach((g, s) => {
    const n = g.questions.length - (s === pos.s ? 1 : 0);
    for (let index = 0; index <= n; index += 1) {
      const ici = s === pos.s && (index === pos.i || index === pos.i + 1);
      if (!ici) liste.push({ idSectionCible: g.id_section, indexCible: index, titre: g.titre, implicite: g.implicite, rang: index + 1 });
    }
  });
  return liste;
};

export const deplacerSection = ({ sections, questions, idSection, indexCible }) => {
  const secs = sectionsTriees(sections);
  const depuis = secs.findIndex((s) => s.id_section === idSection);
  if (depuis < 0) return { ok: false, code: 'cible' };
  if (!Number.isInteger(indexCible) || indexCible < 0 || indexCible >= secs.length) return { ok: false, code: 'cible' };
  if (indexCible === depuis) return { ok: false, code: 'cible' };
  const [prise] = secs.splice(depuis, 1);
  secs.splice(indexCible, 0, prise);
  const reordonnees = secs.map((s, ordre) => ({ ...s, ordre }));
  const groupes = grouperParSection(reordonnees, questions);
  return { ...resultatQuestions(groupes), idsSections: reordonnees.map((s) => s.id_section), sectionsListe: reordonnees };
};

export const destinationsSection = ({ sections, idSection }) => {
  const secs = sectionsTriees(sections);
  const depuis = secs.findIndex((s) => s.id_section === idSection);
  if (depuis < 0) return [];
  return secs.map((_, index) => ({ indexCible: index, rang: index + 1 })).filter((d) => d.indexCible !== depuis);
};

export const destinationAltSection = ({ sections, idSection, sens }) => {
  const secs = sectionsTriees(sections);
  const depuis = secs.findIndex((s) => s.id_section === idSection);
  const indexCible = depuis + sens;
  if (depuis < 0 || (sens !== -1 && sens !== 1) || indexCible < 0 || indexCible >= secs.length) return { ok: false, code: 'cible' };
  return { ok: true, indexCible };
};

/**
 * Un geste nomme seulement la cible. L'origine (glisser, menu, clavier) n'entre pas dans le calcul.
 */
export const appliquerGeste = (etat, geste) => {
  if (geste?.objet === 'section') {
    if (geste.sens === -1 || geste.sens === 1) {
      const dest = destinationAltSection({ sections: etat.sections, idSection: geste.id, sens: geste.sens });
      if (!dest.ok) return dest;
      return deplacerSection({ ...etat, idSection: geste.id, indexCible: dest.indexCible });
    }
    return deplacerSection({ ...etat, idSection: geste.id, indexCible: geste.indexCible });
  }
  if (geste?.sens === -1 || geste?.sens === 1) {
    const dest = destinationAltQuestion({ ...etat, idQuestion: geste.id, sens: geste.sens });
    if (!dest.ok) return dest;
    return deplacerQuestion({ ...etat, idQuestion: geste.id, idSectionCible: dest.idSectionCible, indexCible: dest.indexCible });
  }
  return deplacerQuestion({ ...etat, idQuestion: geste.id, idSectionCible: geste.idSectionCible, indexCible: geste.indexCible });
};

/** Après un refus, l'ordre affiché redevient l'ordre confirmé. */
export const conserverOrdreSiRefus = (confirme) => ({
  questions: questionsTriees(confirme?.questions ?? []),
  sections: sectionsTriees(confirme?.sections ?? []),
});

/**
 * Sur l'ordre refusé, trouve la suite ou le saut qui ne vise plus une section plus loin.
 * Le serveur ne renvoie que la règle ; le titre de la cible et la question se lisent ici.
 */
export const cibleSautFautive = ({ questions = [], sections = [] } = {}) => {
  const secs = sectionsTriees(sections);
  const parId = new Map(secs.map((s) => [s.id_section, s]));
  for (const section of secs) {
    if (section.suite !== 'section' || section.id_section_suite == null) continue;
    const cible = parId.get(Number(section.id_section_suite));
    if (!cible || cible.ordre <= section.ordre) {
      return { genre: 'suite', section: section.titre, titre: cible?.titre ?? String(section.id_section_suite) };
    }
  }
  for (const question of questionsTriees(questions)) {
    const ici = parId.get(question.id_section);
    if (!ici) continue;
    for (const saut of Object.values(question.sauts ?? {})) {
      if (saut?.vers !== 'section') continue;
      const cible = parId.get(Number(saut.id_section));
      if (!cible || cible.ordre <= ici.ordre) {
        return { genre: 'saut', question: question.enonce || '', titre: cible?.titre ?? String(saut.id_section) };
      }
    }
  }
  return null;
};
