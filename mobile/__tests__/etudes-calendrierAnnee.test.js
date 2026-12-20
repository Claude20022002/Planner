jest.mock('../src/api/client', () => ({
  planner: jest.fn(),
}));

/**
 * Calendrier année : chemin annees + evenements ; filtre des types étudiants.
 */
import { planner } from '../src/api/client';
import { routeEvenement } from '../src/evenement/ouvrir';
import {
  filtrerEvenementsCalendrier,
  organiserCalendrier,
  choisirAnneeActive,
  chargerCalendrierAnnee,
  fenetreMoi,
} from '../src/etudes/calendrierAnnee';

beforeEach(() => planner.mockReset());

test('filtre vacances, fériés, examens ; ignore réunion', () => {
  const liste = filtrerEvenementsCalendrier([
    { id_evenement: 1, titre: 'Noël', type_evenement: 'vacances', date_debut: '2026-12-20', date_fin: '2027-01-04' },
    { id_evenement: 2, titre: 'Réunion', type_evenement: 'reunion', date_debut: '2026-11-01', date_fin: '2026-11-01' },
    { id: 3, titre: 'Fête', type: 'ferie', date_debut: '2026-11-18', date_fin: '2026-11-18' },
  ]);
  expect(liste.map((e) => e.type)).toEqual(['ferie', 'vacances']);
});

test("choisit l'année active et organise", () => {
  const annee = choisirAnneeActive([
    { id_annee: 1, libelle: '2025-2026', active: false, date_debut: '2025-09-01', date_fin: '2026-07-15', periodes: [] },
    { id_annee: 2, libelle: '2026-2027', active: true, date_debut: '2026-09-01', date_fin: '2027-07-15', periodes: [{ id_periode: 9, code: 'S1', libelle: 'S1', date_debut: '2026-09-01', date_fin: '2027-01-31' }] },
  ]);
  expect(annee.id_annee).toBe(2);
  const org = organiserCalendrier(annee, [
    { id_evenement: 1, titre: 'Toussaint', type_evenement: 'vacances', date_debut: '2026-10-25', date_fin: '2026-11-02' },
    { id_evenement: 2, titre: 'Partiels', type_evenement: 'examen', date_debut: '2027-01-10', date_fin: '2027-01-24' },
  ]);
  expect(org.vacances).toHaveLength(1);
  expect(org.periodesExamens).toHaveLength(1);
  expect(org.periodes[0].code).toBe('S1');
});

test("toucher une invitation du calendrier mène à /evenement/<id>", () => {
  const [invitation] = filtrerEvenementsCalendrier([
    { id_evenement: 19, titre: 'Découverte', type_evenement: 'autre', date_debut: '2026-12-02', date_fin: '2026-12-02' },
    { id_evenement: 2, titre: 'Réunion', type_evenement: 'reunion', date_debut: '2026-12-02', date_fin: '2026-12-02' },
  ]);
  expect(invitation).toMatchObject({ id: 19, type: 'autre' });
  expect(routeEvenement(invitation.id)).toBe('/evenement/19');
  expect(routeEvenement(null)).toBeNull();
  expect(routeEvenement('')).toBeNull();
  const org = organiserCalendrier(null, [
    { id_evenement: 19, titre: 'Découverte', type_evenement: 'autre', date_debut: '2026-12-02', date_fin: '2026-12-02' },
  ]);
  expect(org.autres.map((e) => e.id)).toEqual([19]);
});

test('chargerCalendrierAnnee appelle annees puis evenements', async () => {
  planner
    .mockResolvedValueOnce([
      { id_annee: 2, libelle: '2026-2027', active: true, date_debut: '2026-09-01', date_fin: '2027-07-15', periodes: [] },
    ])
    .mockResolvedValueOnce([
      { id_evenement: 5, titre: 'Aïd', type_evenement: 'ferie', portee: 'etablissement', date_debut: '2027-03-20', date_fin: '2027-03-20' },
    ])
    .mockResolvedValueOnce({ evenements: [] });
  const cal = await chargerCalendrierAnnee();
  expect(planner).toHaveBeenNthCalledWith(1, '/calendrier/annees');
  expect(planner.mock.calls[1][0]).toMatch(/\/evenements\?date_from=2026-09-01&date_to=2027-07-15/);
  expect(planner.mock.calls[2][0]).toMatch(/\/emplois-du-temps\/moi\?du=\d{4}-\d{2}-\d{2}&au=\d{4}-\d{2}-\d{2}/);
  expect(cal.chemin).toBe('calendrier/annees+evenements');
  expect(cal.feries).toHaveLength(1);
});

test("la journée d'une autre classe n'apparaît pas ; un férié de l'établissement apparaît", async () => {
  const { du, au } = fenetreMoi('2026-12-09');
  const ecart = (new Date(au) - new Date(du)) / 864e5;
  expect(ecart).toBe(62);
  expect(du < '2026-12-09' && au > '2026-12-09').toBe(true);

  planner
    .mockResolvedValueOnce([
      { id_annee: 2, libelle: '2026-2027', active: true, date_debut: '2026-09-01', date_fin: '2027-07-15', periodes: [] },
    ])
    .mockResolvedValueOnce([
      { id_evenement: 30, titre: 'Journée autre classe', type_evenement: 'autre', portee: 'groupe', date_debut: '2026-11-12', date_fin: '2026-11-12' },
      { id_evenement: 4, titre: 'Fête', type_evenement: 'ferie', portee: 'etablissement', date_debut: '2026-11-18', date_fin: '2026-11-18' },
      { id_evenement: 19, titre: 'Découverte', type_evenement: 'autre', portee: 'groupe', date_debut: '2026-12-02', date_fin: '2026-12-02' },
    ])
    .mockResolvedValueOnce({ evenements: [{ id: 19, titre: 'Découverte' }] });
  const cal = await chargerCalendrierAnnee();
  expect(cal.autres.map((e) => e.id)).toEqual([19]);
  expect(cal.feries.map((e) => e.id)).toEqual([4]);
});
