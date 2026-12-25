/**
 * Regroupement « Groupes » du tableau du jour (EDT-09 P1, question 14 ; avenant 1 § 4.5.1), pur. Une ligne par
 * groupe qui a cours dans la semaine, avec ses ancêtres, rangée en arbre (promotion, puis TD et TP, avec retrait) et
 * en sections par filière. Une séance occupe la ligne de son groupe ; ses descendants, et les groupes réunis dans
 * son enseignement avec leurs descendants, sont « pris » sur ce créneau (hachure et mot à l'écran).
 */
import { ancetresDe, comparerNoms, descendantsDe, libelleDe } from './contexteTableau.js';

export const cleGroupe = (id) => `groupe:${id}`;

const nomDuGroupe = (contexte, id) => libelleDe(contexte.libelles, 'groupes', id)?.nom ?? null;

/** Groupes montrés : ceux des séances de la semaine et leurs ancêtres, dans la portée du compte. */
const groupesMontres = (contexte) => {
  const ids = new Set();
  for (const s of contexte.jeu.seances ?? []) {
    if (!contexte.groupes.has(s.id_groupe)) continue;
    for (const id of [s.id_groupe, ...ancetresDe(contexte, s.id_groupe)]) ids.add(id);
  }
  return new Set([...ids].filter((id) => contexte.groupeDansLaPortee(id)));
};

/** @returns {{ lignes: object[], sections: object[] }} les lignes dans l'ordre de l'arbre */
export const lignesDesGroupes = (contexte) => {
  const montres = groupesMontres(contexte);
  const tri = (a, b) => comparerNoms(nomDuGroupe(contexte, a), nomDuGroupe(contexte, b)) || a - b;
  const racines = [...montres].filter((id) => !montres.has(contexte.groupes.get(id)?.id_groupe_parent)).sort((a, b) => {
    const fa = contexte.groupes.get(a)?.id_filiere ?? null;
    const fb = contexte.groupes.get(b)?.id_filiere ?? null;
    const nfa = libelleDe(contexte.libelles, 'filieres', fa)?.nom ?? null;
    const nfb = libelleDe(contexte.libelles, 'filieres', fb)?.nom ?? null;
    return comparerNoms(nfa, nfb) || (fa ?? 0) - (fb ?? 0) || tri(a, b);
  });
  const lignes = [];
  const visiter = (id, retrait, section, vus) => {
    if (vus.has(id)) return;
    vus.add(id);
    const g = contexte.groupes.get(id);
    const libelle = libelleDe(contexte.libelles, 'groupes', id);
    lignes.push({
      cle: cleGroupe(id), type: 'groupe', id, retrait, section,
      nom: libelle?.nom ?? null, nature: libelle?.type ?? null, effectif: g?.effectif ?? null,
    });
    const enfants = (contexte.enfants.get(id) ?? []).filter((e) => montres.has(e)).sort(tri);
    for (const e of enfants) visiter(e, retrait + 1, section, vus);
  };
  const vus = new Set();
  for (const r of racines) visiter(r, 0, `filiere:${contexte.groupes.get(r)?.id_filiere ?? ''}`, vus);
  const sections = [...new Map(lignes.map((l) => {
    const id = Number(l.section.slice('filiere:'.length)) || null;
    return [l.section, { cle: l.section, type: 'filiere', id, nom: libelleDe(contexte.libelles, 'filieres', id)?.nom ?? null }];
  })).values()];
  return { lignes, sections };
};

/** Lignes qu'occupe une séance, et lignes « prises » par elle (descendants, groupes réunis). */
export const placementGroupes = (s, contexte) => {
  const reunis = (contexte.enseignements.get(s.id_enseignement)?.groupes ?? []).filter((id) => id !== s.id_groupe);
  const pris = new Set();
  for (const id of [s.id_groupe, ...reunis]) {
    if (id !== s.id_groupe) pris.add(id);
    for (const d of descendantsDe(contexte, id)) pris.add(d);
  }
  pris.delete(s.id_groupe);
  return { lignes: [cleGroupe(s.id_groupe)], prisPar: [...pris].map(cleGroupe) };
};
