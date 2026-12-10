import { bandeJours, changerDeSemaine, debutSemaine, decalerJours, finSemaine, jourDeSemaine, plageSemaine } from '../../src/a/jours';

/**
 * Bande des sept jours de la version A (plan mob-version-a.md, question 6 et § 8) : la semaine
 * commence au premier jour de la semaine de l'école, aujourd'hui est marqué, et l'on passe aux
 * semaines voisines sans erreur de fuseau ni de fin de mois.
 */

// Le jeudi 10 décembre 2026
const AUJOURDHUI = '2026-12-10';

describe('Bande des sept jours (version A)', () => {
  test('la semaine commence le lundi par défaut, ou au premier jour donné', () => {
    expect(jourDeSemaine(AUJOURDHUI)).toBe(4);
    expect(debutSemaine(AUJOURDHUI)).toBe('2026-12-07');
    expect(finSemaine(AUJOURDHUI)).toBe('2026-12-13');
    // Le lundi lui-même et le dimanche restent dans leur semaine
    expect(debutSemaine('2026-12-07')).toBe('2026-12-07');
    expect(debutSemaine('2026-12-13')).toBe('2026-12-07');
    // Une école dont la semaine commence le dimanche, ou le samedi
    expect(debutSemaine(AUJOURDHUI, 0)).toBe('2026-12-06');
    expect(debutSemaine(AUJOURDHUI, 6)).toBe('2026-12-05');
  });

  test('sept jours dans l’ordre, aujourd’hui et le jour choisi marqués', () => {
    const bande = bandeJours('2026-12-11', AUJOURDHUI);
    expect(bande.map((j) => j.date)).toEqual(['2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13']);
    expect(bande.map((j) => j.jourSemaine)).toEqual([1, 2, 3, 4, 5, 6, 0]);
    expect(bande.filter((j) => j.aujourdhui).map((j) => j.date)).toEqual([AUJOURDHUI]);
    expect(bande.filter((j) => j.choisi).map((j) => j.date)).toEqual(['2026-12-11']);
    expect(bande[0].numero).toBe(7);
  });

  test('une semaine à cheval sur deux mois et deux années', () => {
    const bande = bandeJours('2026-12-31', AUJOURDHUI);
    expect(bande.map((j) => j.numero)).toEqual([28, 29, 30, 31, 1, 2, 3]);
    expect(bande[6].date).toBe('2027-01-03');
    expect(bande.some((j) => j.aujourdhui)).toBe(false);
  });

  test('semaine suivante et précédente : le premier jour, ou aujourd’hui au retour sur la semaine en cours', () => {
    expect(changerDeSemaine(AUJOURDHUI, 1, AUJOURDHUI)).toBe('2026-12-14');
    expect(changerDeSemaine(AUJOURDHUI, -1, AUJOURDHUI)).toBe('2026-11-30');
    expect(changerDeSemaine('2026-12-16', -1, AUJOURDHUI)).toBe(AUJOURDHUI);
    expect(changerDeSemaine('2026-12-03', 1, AUJOURDHUI)).toBe(AUJOURDHUI);
  });

  test('le décalage de jours passe le changement d’heure sans sauter de jour', () => {
    // Fin octobre : l'heure d'été prend fin dans de nombreux pays
    expect(decalerJours('2026-10-24', 1)).toBe('2026-10-25');
    expect(decalerJours('2026-10-25', 1)).toBe('2026-10-26');
    expect(decalerJours('2026-03-01', -1)).toBe('2026-02-28');
  });
});

describe('dates de la semaine en mots (A12)', () => {
  test('une semaine dans un seul mois, puis à cheval sur deux mois', () => {
    const plage = plageSemaine('2026-12-07', '2026-12-13', 'fr-FR');
    expect(plage).toMatch(/^7\s?–\s?13 décembre$/);
    expect(plageSemaine('2026-11-30', '2026-12-06', 'fr-FR')).toMatch(/30 novembre\s?–\s?6 décembre/);
    expect(plageSemaine('2026-12-07', '2026-12-13', 'en-GB')).toMatch(/7\s?–\s?13 December/);
  });

  test('sans formatRange, « 7 – 13 décembre »', () => {
    const avant = Intl.DateTimeFormat.prototype.formatRange;
    delete Intl.DateTimeFormat.prototype.formatRange;
    try {
      expect(plageSemaine('2026-12-07', '2026-12-13', 'fr-FR')).toBe('7 – 13 décembre');
      expect(plageSemaine('2026-11-30', '2026-12-06', 'fr-FR')).toBe('30 novembre – 6 décembre');
    } finally {
      Intl.DateTimeFormat.prototype.formatRange = avant;
    }
  });
});
