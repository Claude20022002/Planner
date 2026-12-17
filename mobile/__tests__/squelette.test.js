/** Attente de l'appel (MOB-02) : rien avant 1 s, le squelette ensuite, jamais quand la lecture est finie (RI-35). */
import { DELAI_PROGRESSION_MS, DELAI_SQUELETTE_MS, doitMontrerProgression, doitMontrerSquelette } from '../src/appel/attente';

describe('doitMontrerSquelette', () => {
  test('rien pendant la première seconde : une attente courte ne se signale pas', () => {
    expect(doitMontrerSquelette(true, 0)).toBe(false);
    expect(doitMontrerSquelette(true, DELAI_SQUELETTE_MS - 1)).toBe(false);
  });

  test('le squelette dès que le seuil est atteint', () => {
    expect(doitMontrerSquelette(true, DELAI_SQUELETTE_MS)).toBe(true);
    expect(doitMontrerSquelette(true, 6000)).toBe(true);
    expect(doitMontrerSquelette(true, DELAI_PROGRESSION_MS)).toBe(true);
  });

  test('un écran qui a fini de lire ne montre jamais de squelette', () => {
    expect(doitMontrerSquelette(false, 0)).toBe(false);
    expect(doitMontrerSquelette(false, 5000)).toBe(false);
  });

  test('les deux seuils sont ceux de Planner : 1 s et 10 s', () => {
    expect(DELAI_SQUELETTE_MS).toBe(1000);
    expect(DELAI_PROGRESSION_MS).toBe(10000);
  });
});

describe('doitMontrerProgression', () => {
  test('seulement après dix secondes, et seulement pendant la lecture', () => {
    expect(doitMontrerProgression(true, DELAI_PROGRESSION_MS - 1)).toBe(false);
    expect(doitMontrerProgression(true, DELAI_PROGRESSION_MS)).toBe(true);
    expect(doitMontrerProgression(false, 12000)).toBe(false);
  });
});