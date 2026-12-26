// Rôle : projets de filière (lot 13m) : liste et fiche nettoyées, suite de la pagination, jalons triés, pièces filtrées, rattachement des deux formes ; données fictives.
import { grouperProjets, libelleRattachement, lireListe, lireProjet, lireRattachement, projetsDuCours, trierJalons } from '../src/projets/lire';

const COURS = { id_cours: 31, nom_cours: 'Électronique numérique' };
const ANNUEL = { nom_projet_annuel: 'Robot suiveur' };

const resume = (id, extra = {}) => ({ id_projet: id, titre: `Projet ${id}`, rattachement: COURS, gerable: false, prochain_jalon: null, ...extra });

test('la liste garde les projets lisibles et calcule la suite de la pagination', () => {
  const reponse = {
    page: 1,
    limite: 20,
    total: 21,
    projets: [
      resume(9, { prochain_jalon: { id_jalon: 4, titre: 'Présenter le prototype', date_jalon: '2027-03-16' } }),
      resume(8, { rattachement: ANNUEL }),
      { id_projet: 'x', titre: 'Sans identifiant' },
      { id_projet: 7, titre: '  ' },
      null,
    ],
  };
  const liste = lireListe(reponse);
  expect(liste.suite).toBe(true);
  expect(liste.projets).toEqual([
    { id: 9, titre: 'Projet 9', rattachement: { type: 'cours', nom: 'Électronique numérique', idCours: 31 }, prochainJalon: { titre: 'Présenter le prototype', date: '2027-03-16' } },
    { id: 8, titre: 'Projet 8', rattachement: { type: 'annuel', nom: 'Robot suiveur' }, prochainJalon: null },
  ]);
  expect(lireListe({ ...reponse, total: 20 }).suite).toBe(false);
  expect(lireListe({ page: 2, limite: 20, total: 40, projets: [] })).toEqual({ projets: [], page: 2, suite: false });
});

test('une réponse de forme inattendue donne la liste vide', () => {
  expect(lireListe(null)).toEqual({ projets: [], page: 1, suite: false });
  expect(lireListe({ projets: 'rien' }, 3)).toEqual({ projets: [], page: 3, suite: false });
  // Sans total lisible, pas de « Voir plus »
  expect(lireListe({ projets: [resume(1)] }).suite).toBe(false);
});

test('le rattachement : cours, projet annuel, ou rien', () => {
  expect(lireRattachement(COURS)).toEqual({ type: 'cours', nom: 'Électronique numérique', idCours: 31 });
  expect(lireRattachement(ANNUEL)).toEqual({ type: 'annuel', nom: 'Robot suiveur' });
  expect(lireRattachement({})).toBeNull();
  expect(lireRattachement(null)).toBeNull();
  const t = (cle, { nom }) => `${cle}:${nom}`;
  expect(libelleRattachement({ type: 'cours', nom: 'Électronique numérique' }, t)).toBe('Électronique numérique');
  expect(libelleRattachement({ type: 'annuel', nom: 'Robot suiveur' }, t)).toBe('app.projets.annuel:Robot suiveur');
  expect(libelleRattachement(null, t)).toBe('');
});

test('la fiche : jalons triés par date puis identifiant, pièces de rang 1 à 5, encadrant facultatif', () => {
  const fiche = lireProjet({
    ...resume(9),
    description: '  Préparer un prototype.\nRendre une notice.  ',
    encadrant_principal: { nom: 'Martin', prenom: 'Léa' },
    jalons: [
      { id_jalon: 6, titre: 'Soutenance', description: 'Dix minutes', date_jalon: '2027-05-20' },
      { id_jalon: 5, titre: 'Prototype', description: '', date_jalon: '2027-03-16' },
      { id_jalon: 3, titre: 'Cahier des charges', description: 'Deux pages', date_jalon: '2027-03-16' },
      { id_jalon: 7, titre: 'Sans date' },
    ],
    pieces_jointes: [
      { rang: 2, nom: 'Plan.png', type: 'image/png', taille: 2048 },
      { rang: 1, nom: 'Consignes.pdf', type: 'application/pdf', taille: 878 },
      { rang: 6, nom: 'Hors rang.pdf', type: 'application/pdf', taille: 10 },
      { rang: 3, nom: '', type: 'application/pdf', taille: 10 },
      { rang: 4, nom: 'Vide.pdf', type: 'application/pdf', taille: 0 },
    ],
  });
  expect(fiche.description).toBe('Préparer un prototype.\nRendre une notice.');
  expect(fiche.encadrant).toEqual({ nom: 'Martin', prenom: 'Léa' });
  expect(fiche.jalons.map((j) => j.id)).toEqual([3, 5, 6]);
  expect(fiche.jalons[0]).toEqual({ id: 3, titre: 'Cahier des charges', date: '2027-03-16', consigne: 'Deux pages' });
  expect(fiche.pieces.map((p) => p.rang)).toEqual([1, 2]);
});

test('une fiche sans encadrant, sans jalon ni pièce reste lisible ; une fiche illisible donne null', () => {
  expect(lireProjet({ ...resume(4), encadrant_principal: null })).toEqual({
    id: 4, titre: 'Projet 4', rattachement: { type: 'cours', nom: 'Électronique numérique', idCours: 31 }, description: '', encadrant: null, jalons: [], pieces: [],
  });
  expect(lireProjet({ titre: 'Sans identifiant' })).toBeNull();
  expect(lireProjet(null)).toBeNull();
});

test('le tri des jalons ne modifie pas la liste reçue', () => {
  const recus = [{ id: 2, date: '2027-04-01' }, { id: 1, date: '2027-03-01' }];
  expect(trierJalons(recus).map((j) => j.id)).toEqual([1, 2]);
  expect(recus.map((j) => j.id)).toEqual([2, 1]);
});

test('MOB-24 : un projet de cours et un projet annuel vont chacun dans leur groupe ; un groupe vide ne paraît pas', () => {
  const { projets } = lireListe({ projets: [resume(9), resume(8, { rattachement: ANNUEL }), resume(7, { rattachement: null }), resume(6, { rattachement: { id_cours: 32, nom_cours: 'Autre' } })] });
  expect(grouperProjets(projets).map((g) => [g.cle, g.projets.map((p) => p.id)])).toEqual([['cours', [9, 6]], ['annuel', [8]], ['autres', [7]]]);
  expect(grouperProjets(projets.slice(1, 2)).map((g) => g.cle)).toEqual(['annuel']);
  expect(projetsDuCours(projets, 31).map((p) => p.id)).toEqual([9]);
  expect(projetsDuCours(undefined, 31)).toEqual([]);
});
