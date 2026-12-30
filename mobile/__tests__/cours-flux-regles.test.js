// Rôle : règles communes du cours de l'étudiant (COU-16, § 5.1), partagées avec le site : état d'un devoir, groupes d'« À faire », ordre des publications et des thèmes, couleur d'un cours ; données fictives.
import { classerAFaire, couleurCours, devoirsAVenir, estNouveau, etatDevoir, initialeCours, listerPublications, rangerParTheme, trierDevoirs } from '../../shared/cours/flux.js';
import { lineColor, tokens } from '../../shared/tokens.js';

const MAINTENANT = new Date('2026-12-27T10:00:00Z');
const le = (jour, mois = 12, annee = 2026) => `${annee}-${String(mois).padStart(2, '0')}-${String(jour).padStart(2, '0')}T23:00:00Z`;
const devoir = (id, date_limite, extra) => ({ id, titre: `Devoir ${id}`, date_limite, date_fermeture: null, depot_ouvert: true, rendu: false, donne_le: le(1), theme: null, ...extra });
const support = (id, createdAt, extra) => ({ id_support: id, type: 'document', titre: `Support ${id}`, createdAt, ...extra });
const espace = (sections, nom_groupe = 'Groupe A') => ({ classe: { id_groupe: 1, nom_groupe }, sections });
const ids = (liste) => liste.map((d) => d.id);

test('état d\'un devoir : à rendre, en retard, fermé, rendu ; la fermeture se recalcule sur une copie ancienne', () => {
  expect(etatDevoir(devoir(1, le(30)), MAINTENANT)).toBe('aRendre');
  expect(etatDevoir(devoir(1, le(20)), MAINTENANT)).toBe('retard');
  expect(etatDevoir(devoir(1, le(20), { date_fermeture: le(30) }), MAINTENANT)).toBe('retard');
  expect(etatDevoir(devoir(1, le(20), { date_fermeture: le(26) }), MAINTENANT)).toBe('ferme');
  expect(etatDevoir(devoir(1, le(20), { depot_ouvert: false }), MAINTENANT)).toBe('ferme');
  expect(etatDevoir(devoir(1, le(20), { depot_ouvert: false, rendu: true }), MAINTENANT)).toBe('rendu');
});

test('« À faire » : ce qui ferme en premier en tête, les dépôts fermés à la fin et non comptés, les rendus du dernier au premier', () => {
  const liste = [
    devoir(1, le(5)), devoir(2, le(10), { date_fermeture: le(29) }), devoir(3, le(12), { date_fermeture: le(28) }),
    devoir(4, le(2), { depot_ouvert: false }), devoir(5, le(3), { depot_ouvert: false }),
    devoir(6, le(7, 1, 2027)), devoir(7, le(4, 1, 2027)),
    devoir(8, le(20), { rendu: true, rendu_le: le(15) }), devoir(9, le(18), { rendu: true, rendu_le: le(18) }),
  ];
  const { enRetard, aRendre, rendus, nombre, nombreEnRetard } = classerAFaire(liste, MAINTENANT);
  expect(ids(enRetard)).toEqual([3, 2, 1, 5, 4]);
  expect(ids(aRendre)).toEqual([7, 6]);
  expect(ids(rendus)).toEqual([9, 8]);
  expect([nombre, nombreEnRetard]).toEqual([5, 3]);
  expect(ids(devoirsAVenir(liste, MAINTENANT))).toEqual([1, 2, 3]);
  expect(ids(trierDevoirs(liste, MAINTENANT))).toEqual([1, 2, 3, 7, 6, 8, 9, 5, 4]);
  expect(classerAFaire(null)).toMatchObject({ enRetard: [], aRendre: [], rendus: [], nombre: 0 });
  expect(ids(liste)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
});

test('publications : la plus récente d\'abord ; à la même date, devoir, support, lien, annonce ; sans date, absente', () => {
  const auteur = { prenom: 'Ada', nom: 'Martin' };
  const lignes = listerPublications({
    espaces: [espace([{ id_section: 1, supports: [support(1, le(20), { auteur }), support(2, le(10), { type: 'lien' }), support(3, null)] }])],
    devoirs: [devoir(7, le(30), { donne_le: le(20), rendu: true }), devoir(8, le(30), { donne_le: null })],
    annonces: [{ id: 9, titre: 'Salle', date: le(20), auteur }],
    vuLe: le(15),
  });
  expect(lignes.map((p) => [p.cle, p.nouveau])).toEqual([['devoir-7', true], ['support-1', true], ['annonce-9', true], ['lien-2', false]]);
  expect(lignes[1]).toMatchObject({ genre: 'support', titre: 'Support 1', auteur, groupe: null, objet: { id_support: 1 } });
  expect(listerPublications({})).toEqual([]);
});

test('publications : un devoir écrit dans « À venir » n\'y est pas répété ; rendu, fermé ou quatrième, il y est', () => {
  const devoirs = [
    devoir(1, le(20)), devoir(2, le(28)), devoir(3, le(29)), devoir(4, le(30)),
    devoir(5, le(28), { rendu: true }), devoir(6, le(20), { depot_ouvert: false }),
  ];
  expect(ids(devoirsAVenir(devoirs, MAINTENANT))).toEqual([1, 2, 3]);
  expect(listerPublications({ devoirs, maintenant: MAINTENANT }).map((p) => p.objet.id)).toEqual([4, 5, 6]);
});

test('publications : le groupe est écrit seulement si le cours réunit deux classes', () => {
  const deux = [espace([{ id_section: 1, supports: [support(1, le(20))] }]), espace([{ id_section: 2, supports: [support(2, le(19))] }], 'TD 1')];
  expect(listerPublications({ espaces: deux }).map((p) => p.groupe)).toEqual(['Groupe A', 'TD 1']);
});

test('thèmes : le dernier publié en tête, devoir compris, sinon l\'ordre du prof ; un thème vide n\'y est pas, un objectif suffit', () => {
  const sections = [
    { id_section: 1, titre: 'Un', nature: 'CM', objectif: null, supports: [support(1, le(5)), support(2, le(4))] },
    { id_section: 2, titre: 'Deux', supports: [support(3, le(6))] },
    { id_section: 3, titre: 'Vide', supports: [] },
    { id_section: 4, titre: 'Objectif seul', objectif: 'Savoir', supports: [] },
    { id_section: 5, titre: 'Aussi', objectif: 'Faire', supports: [] },
  ];
  const { themes, autres } = rangerParTheme({
    espaces: [espace(sections)], maintenant: MAINTENANT,
    devoirs: [devoir(1, le(20), { rendu: true, theme: { id_section: 1 } }), devoir(2, le(30), { donne_le: le(8), theme: { id_section: 1 } }), devoir(3, le(30))],
  });
  expect(themes.map((t) => t.titre)).toEqual(['Un', 'Deux', 'Objectif seul', 'Aussi']);
  expect(themes[0]).toMatchObject({ nature: 'CM', groupe: null });
  expect(ids(themes[0].devoirs)).toEqual([2, 1]);
  expect(themes[0].supports.map((s) => s.id_support)).toEqual([1, 2]);
  expect(ids(autres)).toEqual([3]);
});

test('un thème que le serveur n\'envoie pas, faute de support, prend le nom donné par son devoir', () => {
  const { themes } = rangerParTheme({ espaces: [], devoirs: [devoir(1, le(30), { theme: { id_section: 9, titre: 'Requêtes', nature: 'TP' } })], maintenant: MAINTENANT });
  expect(themes).toMatchObject([{ id: 9, titre: 'Requêtes', nature: 'TP', supports: [], devoirs: [{ id: 1 }] }]);
  expect(rangerParTheme({})).toEqual({ themes: [], autres: [] });
});

test('« Nouveau » : après ma dernière visite ; jamais venu, rien n\'est nouveau', () => {
  expect([estNouveau(le(20), le(19)), estNouveau(le(18), le(19)), estNouveau(le(20), null), estNouveau(null, le(1))]).toEqual([true, false, false, false]);
});

test('couleur et initiale : celles de l\'emploi du temps, stables, et jamais vides sans code', () => {
  expect(couleurCours({ code_cours: 'BDD', id_cours: 2 })).toBe(lineColor('BDD'));
  expect(tokens.lines).toContain(couleurCours({ id_cours: 12 }));
  expect(couleurCours({ id_cours: 12 })).toBe(couleurCours({ id_cours: 12 }));
  expect([initialeCours('  élec'), initialeCours('« 3D »'), initialeCours(''), initialeCours(undefined)]).toEqual(['É', '3', '', '']);
});
