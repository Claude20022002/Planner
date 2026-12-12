/**
 * Liste de Mes cours (version A, src/a/cours.js) : union des séances et des classes par code de
 * cours, prochaine séance, classe à ouvrir, nombre de supports et tri ; recherche par le nom (A26).
 * Données fictives.
 */
import { SEUIL_RECHERCHE, filtrerCours, listeCours } from '../../src/a/cours';

const maintenant = new Date(2026, 11, 10, 12, 0);
const seance = (code, nom, jour, heure, autres = {}) => {
  const start = new Date(2026, 11, jour, heure, 0);
  return { courseCode: code, course: nom, start, end: new Date(start.getTime() + 90 * 60000), status: 'planifie', raw: { id_groupe: 1 }, ...autres };
};
const classe = (code, nom, idCours, idGroupe) => ({ code_cours: code, nom_cours: nom, id_cours: idCours, id_groupe: idGroupe });

describe('Mes cours (version A)', () => {
  test('réunit les cours des séances et les classes par code, sans doublon', () => {
    const liste = listeCours({
      seances: [seance('ALG1', 'Algèbre 1', 11, 9), seance('ALG1', 'Algèbre 1', 12, 9), seance('ANG', 'Anglais', 11, 14)],
      classes: [classe('ALG1', 'Algèbre 1', 7, 1), classe('HIS', 'Histoire', 9, 1)],
      supports: { '7-1': 3, '9-1': 2 },
      maintenant,
    });
    expect(liste.map((c) => c.code)).toEqual(['ALG1', 'ANG', 'HIS']);
    expect(liste.map((c) => c.classe)).toEqual(['7-1', null, '9-1']);
    expect(liste.map((c) => c.supports)).toEqual([3, null, 2]);
  });

  test('la prochaine séance n’est ni finie, ni annulée, ni à reprogrammer', () => {
    const [cours] = listeCours({
      seances: [
        seance('ALG1', 'Algèbre 1', 10, 8), // finie à 09:30
        seance('ALG1', 'Algèbre 1', 10, 14, { status: 'annule' }),
        seance('ALG1', 'Algèbre 1', 11, 8, { status: 'a_reprogrammer' }),
        seance('ALG1', 'Algèbre 1', 12, 10),
      ],
      maintenant,
    });
    expect(cours.prochaine.start).toEqual(new Date(2026, 11, 12, 10, 0));
  });

  test('un cours qui n’a que des séances passées reste dans la liste, sans prochaine séance', () => {
    const liste = listeCours({ seances: [seance('ALG1', 'Algèbre 1', 10, 8)], maintenant });
    expect(liste).toEqual([expect.objectContaining({ code: 'ALG1', prochaine: null, classe: null })]);
  });

  test('deux classes pour un cours : celle du groupe de la prochaine séance, et la somme des supports', () => {
    const [cours] = listeCours({
      seances: [seance('ALG1', 'Algèbre 1', 11, 9, { raw: { id_groupe: 2 } })],
      classes: [classe('ALG1', 'Algèbre 1', 7, 1), classe('ALG1', 'Algèbre 1', 7, 2)],
      supports: { '7-1': 3, '7-2': 1 },
      maintenant,
    });
    expect(cours.classe).toBe('7-2');
    expect(cours.supports).toBe(4);
  });

  test('un nombre de supports non lu ne donne pas de total faux', () => {
    const [cours] = listeCours({ classes: [classe('ALG1', 'Algèbre 1', 7, 1), classe('ALG1', 'Algèbre 1', 7, 2)], supports: { '7-1': 3 }, maintenant });
    expect(cours.supports).toBeNull();
  });

  test('tri : le cours qui vient le plus tôt, puis les cours sans séance à venir, par nom', () => {
    const liste = listeCours({
      seances: [seance('ZOO', 'Zoologie', 11, 8), seance('BIO', 'Biologie', 12, 8)],
      classes: [classe('HIS', 'Histoire', 9, 1), classe('ART', 'Arts', 8, 1)],
      maintenant,
    });
    expect(liste.map((c) => c.nom)).toEqual(['Zoologie', 'Biologie', 'Arts', 'Histoire']);
  });
});

describe('recherche dans Mes cours (A26)', () => {
  const liste = [{ nom: 'Algèbre 1' }, { nom: 'Anglais général' }, { nom: 'Histoire de l’art' }];

  test('sans accents ni capitales, chaque mot doit se trouver dans le nom', () => {
    expect(filtrerCours(liste, 'algebre').map((c) => c.nom)).toEqual(['Algèbre 1']);
    expect(filtrerCours(liste, 'GÉNÉ angl').map((c) => c.nom)).toEqual(['Anglais général']);
    expect(filtrerCours(liste, 'chimie')).toEqual([]);
  });

  test('une recherche vide rend la liste entière ; le seuil est de 8 cours', () => {
    expect(filtrerCours(liste, '   ')).toBe(liste);
    expect(SEUIL_RECHERCHE).toBe(8);
  });
});
