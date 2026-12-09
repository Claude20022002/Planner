// Rôle : règles pures de « Mes cours et supports » (conception, § 4) : une carte par cours, bloc de la Bibliothèque, Flux, « Nouveau », textes alignés.
import {
  construireFlux,
  derniereNouveaute,
  documentsDuCours,
  estNouveau,
  lireClasse,
  rangerParType,
  regrouperParCours,
  reperesDeVisite,
} from '../src/cours/donneesCours';
import { en, fr, textesCours } from '../src/cours/textes';

const MAINTENANT = new Date('2026-12-09T10:00:00Z');
const ilYa = (jours) => new Date(MAINTENANT.getTime() - jours * 864e5).toISOString();
const support = (id, jours, extra = {}) => ({ id_support: id, type: 'document', titre: `Support ${id}`, createdAt: ilYa(jours), ...extra });
const espace = (idGroupe, nomGroupe, supports) => ({ classe: { id_groupe: idGroupe, nom_groupe: nomGroupe }, sections: [{ id_section: idGroupe * 10, titre: 'Section fictive', supports }] });
const doc = (uid, type, jours = 1) => ({ uid, type, titre: `Document ${uid}`, depose_le: ilYa(jours), fichier: { taille: 2048, type_mime: 'application/pdf' } });

test('lireClasse : le cours entier, ou le cours et le groupe d\'un lien de notification', () => {
  expect(lireClasse('12')).toEqual({ idCours: 12, idGroupe: null });
  expect(lireClasse('12-4')).toEqual({ idCours: 12, idGroupe: 4 });
  for (const faux of ['', 'abc', '12-', '-4', '12-4-1', undefined, ['12']]) expect(lireClasse(faux)).toBeNull();
});

test('deux classes du même cours (CM et TD) donnent une seule carte, par ordre alphabétique (Q13)', () => {
  const cours = regrouperParCours([
    { id_cours: 2, code_cours: 'MOD-B', nom_cours: 'Module B', id_groupe: 5, nom_groupe: 'Groupe TD', questions_actives: true },
    { id_cours: 1, code_cours: 'MOD-A', nom_cours: 'Module A', id_groupe: 4, nom_groupe: 'Promotion' },
    { id_cours: 2, code_cours: 'MOD-B', nom_cours: 'Module B', id_groupe: 4, nom_groupe: 'Promotion' },
    { id_cours: 2, code_cours: 'MOD-B', nom_cours: 'Module B', id_groupe: 4, nom_groupe: 'Promotion' },
  ]);
  expect(cours.map((c) => c.nom_cours)).toEqual(['Module A', 'Module B']);
  expect(cours[1].classes).toEqual([
    { id_groupe: 5, nom_groupe: 'Groupe TD', questions_actives: true },
    { id_groupe: 4, nom_groupe: 'Promotion', questions_actives: false },
  ]);
  expect(regrouperParCours(null)).toEqual([]);
});

test('le bloc de la Bibliothèque garde les types du cours, sans les articles ni un document déjà épinglé (Q1, Q2)', () => {
  const espaces = [espace(4, 'Promotion', [support(1, 2, { id_document: 'uid-epingle' })])];
  const gardes = documentsDuCours([doc('uid-epingle', 'cours'), doc('a', 'cours'), doc('b', 'article'), doc('c', 'examen'), doc('d', 'tp')], espaces);
  expect(gardes.map((d) => d.uid)).toEqual(['a', 'c', 'd']);
});

test('le bloc est rangé Cours, TD, TP, puis annales et exercices ensemble ; un type vide n\'a pas de titre', () => {
  const groupes = rangerParType([doc('e', 'exercice'), doc('a', 'cours'), doc('x', 'examen'), doc('t', 'tp')]);
  expect(groupes.map((g) => [g.cle, g.documents.map((d) => d.uid)])).toEqual([
    ['cours', ['a']],
    ['tp', ['t']],
    ['entrainement', ['e', 'x']],
  ]);
});

test('le Flux : 30 derniers jours, du plus récent au plus ancien, avec le groupe seulement si le cours réunit deux classes', () => {
  const espaces = [espace(4, 'Promotion', [support(1, 3), support(2, 40)]), espace(5, 'Groupe TD', [support(3, 1, { type: 'lien' })])];
  const flux = construireFlux({ espaces, documents: [doc('a', 'cours', 2)], maintenant: MAINTENANT });
  expect(flux.map((e) => [e.cle, e.genre, e.groupe])).toEqual([
    ['s-3', 'lien', 'Groupe TD'],
    ['d-a', 'document', null],
    ['s-1', 'support', 'Promotion'],
  ]);
  const seul = construireFlux({ espaces: [espaces[0]], documents: [], maintenant: MAINTENANT });
  expect(seul.map((e) => e.groupe)).toEqual([null]);
});

test('le Flux s\'arrête à 20 éléments et ignore une date absente', () => {
  const beaucoup = Array.from({ length: 25 }, (_, i) => support(i + 1, 1));
  expect(construireFlux({ espaces: [espace(4, 'P', [...beaucoup, support(99, 1, { createdAt: null })])], documents: [], maintenant: MAINTENANT })).toHaveLength(20);
});

test('« Nouveau » : une date du cours après la dernière visite ; jamais vu, pas de pastille', () => {
  const nouveaute = derniereNouveaute({ espaces: [espace(4, 'P', [support(1, 5)])], documents: [doc('a', 'cours', 3)], sondages: [{ createdAt: ilYa(1) }] });
  expect(nouveaute).toBe(ilYa(1));
  expect(estNouveau(nouveaute, ilYa(2))).toBe(true);
  expect(estNouveau(nouveaute, ilYa(0))).toBe(false);
  expect(estNouveau(nouveaute, undefined)).toBe(false);
  expect(derniereNouveaute({})).toBeNull();
});

test('le premier passage sert de repère : un cours vu pour la première fois prend l\'instant présent, les autres gardent leur date', () => {
  const vus = reperesDeVisite({ 1: ilYa(3) }, [{ id_cours: 1 }, { id_cours: 2 }], MAINTENANT);
  expect(vus).toEqual({ 1: ilYa(3), 2: MAINTENANT.toISOString() });
});

const cles = (obj, prefixe = '') => Object.entries(obj).flatMap(([k, v]) => (v && typeof v === 'object' ? cles(v, `${prefixe}${k}.`) : [prefixe + k]));

test('textes : mêmes clés en français et en anglais, chaque texte rempli', () => {
  expect(cles(en.cours).sort()).toEqual(cles(fr.cours).sort());
  for (const langue of [fr.cours, en.cours]) for (const cle of cles(langue)) expect(cle.split('.').reduce((o, k) => o[k], langue)).toBeTruthy();
  expect(textesCours('en-GB')).toBe(en.cours);
  expect(textesCours('fr')).toBe(fr.cours);
  expect(textesCours(undefined)).toBe(fr.cours);
});
