jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

import { HORIZON_TABLEAU_JOURS } from '../../src/config';
import { periode } from '../../src/a/useMaintenant';

/**
 * Période chargée par Maintenant (version A) : la semaine du jour choisi ; sur la semaine en cours,
 * prolongée jusqu'à l'horizon du tableau, pour que la carte du moment trouve le prochain jour de cours.
 */

const AUJOURDHUI = '2026-12-10';

describe('Période chargée par Maintenant', () => {
  test('la semaine en cours va jusqu’à l’horizon du tableau', () => {
    expect(HORIZON_TABLEAU_JOURS).toBe(14);
    expect(periode(AUJOURDHUI, AUJOURDHUI)).toEqual({ du: '2026-12-07', au: '2026-12-24' });
    expect(periode('2026-12-13', AUJOURDHUI)).toEqual({ du: '2026-12-07', au: '2026-12-24' });
  });

  test('une autre semaine : ses sept jours seulement', () => {
    expect(periode('2026-12-16', AUJOURDHUI)).toEqual({ du: '2026-12-14', au: '2026-12-20' });
    expect(periode('2026-12-01', AUJOURDHUI)).toEqual({ du: '2026-11-30', au: '2026-12-06' });
  });
});
