// Rôle : aVenir et le calendrier de l'année se chargent chacun seul. Ils ne s'importent plus l'un l'autre.
import fs from 'fs';
import path from 'path';

jest.mock('../src/api/client', () => ({ planner: jest.fn() }));

const source = (...morceaux) => fs.readFileSync(path.join(__dirname, '..', 'src', ...morceaux), 'utf8');

test('aVenir et calendrierAnnee se chargent seuls, sans s\'importer l\'un l\'autre', () => {
  expect(source('accueil', 'aVenir.js')).not.toMatch(/calendrierAnnee/);
  expect(source('etudes', 'calendrierAnnee.js')).not.toMatch(/accueil\/aVenir/);

  jest.isolateModules(() => {
    const { evenementsDeLEtudiant } = require('../src/accueil/aVenir');
    expect(evenementsDeLEtudiant(
      [{ id_evenement: 7, portee: 'groupe', titre: 'Forum' }],
      [{ id: 7 }],
    ).map((e) => e.id_evenement)).toEqual([7]);
  });
  jest.isolateModules(() => {
    const { normaliserEvenement } = require('../src/etudes/calendrierAnnee');
    expect(normaliserEvenement({
      id_evenement: 3, titre: 'Noël', type_evenement: 'vacances', date_debut: '2026-12-20', date_fin: '2027-01-03',
    })).toMatchObject({ id: 3, type: 'vacances', date_debut: '2026-12-20' });
  });
});
