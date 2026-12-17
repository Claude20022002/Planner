/** Attente de l'appel (MOB-02) : rien avant 1 s, le squelette ensuite, jamais quand la lecture est finie (RI-35). */
import { DELAI_SQUELETTE_MS, doitMontrerSquelette } from '../src/appel/attente';

describe('doitMontrerSquelette', () => {
  test('rien pendant la première seconde : une attente courte ne se signale pas', () => {
    expect(doitMontrerSquelette(true, 0)).toBe(false);
    expect(doitMontrerSquelette(true, DELAI_SQUELETTE_MS - 1)).toBe(false);
  });

  test('le squelette dès que le seuil est atteint', () => {
    expect(doitMontrerSquelette(true, DELAI_SQUELETTE_MS)).toBe(true);
    expect(doitMontrerSquelette(true, 6000)).toBe(true);
    expect(doitMontrerSquelette(true, 30000)).toBe(true);
  });

  test('un écran qui a fini de lire ne montre jamais de squelette', () => {
    expect(doitMontrerSquelette(false, 0)).toBe(false);
    expect(doitMontrerSquelette(false, 5000)).toBe(false);
  });

  test('le seuil est celui de Planner : 1 s', () => {
    expect(DELAI_SQUELETTE_MS).toBe(1000);
  });
});