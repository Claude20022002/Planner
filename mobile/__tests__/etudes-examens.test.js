jest.mock('../src/api/client', () => ({
  planner: jest.fn(),
}));

/**
 * Examens publiés : tri à venir puis passés ; normalisation ; convocation (salle, place, heure)
 * sans nom ni numéro ; cache limité aux listes.
 */
import { planner } from '../src/api/client';
import {
  chargerExamens,
  estAVenir,
  lignesConvocation,
  normaliserExamen,
  passesAffiches,
  resumeExamensAffichables,
  trierExamens,
  LIMITE_PASSES_AFFICHES,
} from '../src/etudes/examens';

const maintenant = new Date(2026, 11, 9, 12, 0, 0);

beforeEach(() => planner.mockReset());

test('normalise date, heures, salles et cours (noms de salle en texte ou en objet du serveur)', () => {
  const x = normaliserExamen({
    id: 1,
    titre: 'Partiel',
    date: '2026-12-15T00:00:00.000Z',
    heure_debut: '09:00:00',
    heure_fin: '11:00:00',
    cours: { code: 'ALG', nom: 'Algo' },
    salles: ['A101', null, { salle: { nom_salle: 'B2' } }],
  });
  expect(x).toEqual({
    id: 1,
    titre: 'Partiel',
    date: '2026-12-15',
    heure_debut: '09:00',
    heure_fin: '11:00',
    cours: { code: 'ALG', nom: 'Algo' },
    salles: ['A101', 'B2'],
    convocation: null,
  });
});

test('mes-examens : id_session, cours.code_cours et nom_cours sont lus', () => {
  const x = normaliserExamen({ id_session: 9, titre: 'Final', date: '2026-12-18', heure_debut: '08:00:00', heure_fin: '10:00:00', cours: { code_cours: 'X1', nom_cours: 'Économie' } });
  expect(x.id).toBe(9);
  expect(x.cours).toEqual({ code: 'X1', nom: 'Économie' });
});

test('la convocation garde salle, place et heure, et écarte le nom, le prénom et le numéro', () => {
  const x = normaliserExamen({
    id: 3,
    date: '2026-12-18',
    heure_debut: '08:00:00',
    convocation: { salle: 'C1', place: 12, heure_convocation: '07:30:00', nom: 'Dupont', prenom: 'Léa', numero: 'E123' },
  });
  expect(x.convocation).toEqual({ salle: 'C1', place: 12, heure_convocation: '07:30' });
  expect(JSON.stringify(x)).not.toMatch(/Dupont|Léa|E123/);
});

test('lignesConvocation : salle, place et heure ; rien sans convocation (contrôle, sans placement)', () => {
  const avec = normaliserExamen({ id: 4, date: '2026-12-18', convocation: { salle: 'C1', place: 7, heure_convocation: '07:30:00' } });
  expect(lignesConvocation(avec)).toEqual({ salle: 'C1', place: 7, heure: '07:30' });
  const sans = normaliserExamen({ id: 5, date: '2026-12-18', convocation: null });
  expect(lignesConvocation(sans)).toBeNull();
  const vide = normaliserExamen({ id: 6, date: '2026-12-18', convocation: { salle: null, place: null, heure_convocation: null } });
  expect(lignesConvocation(vide)).toBeNull();
});

test("à venir d'abord, puis passés du plus récent", () => {
  const { aVenir, passes, tous } = trierExamens(
    [
      { id: 1, date: '2026-12-01', heure_debut: '10:00', titre: 'passé' },
      { id: 2, date: '2026-12-20', heure_debut: '14:00', titre: 'loin' },
      { id: 3, date: '2026-12-10', heure_debut: '09:00', titre: 'bientôt' },
    ],
    maintenant
  );
  expect(aVenir.map((x) => x.id)).toEqual([3, 2]);
  expect(passes.map((x) => x.id)).toEqual([1]);
  expect(tous.map((x) => x.id)).toEqual([3, 2, 1]);
  expect(estAVenir(aVenir[0], maintenant)).toBe(true);
});

test('un examen du jour dont l’heure est passée est classé dans « passés »', () => {
  const { aVenir, passes } = trierExamens([{ id: 7, date: '2026-12-09', heure_debut: '09:00' }], maintenant);
  expect(aVenir).toHaveLength(0);
  expect(passes.map((x) => x.id)).toEqual([7]);
});

test('chargerExamens lit /examens/mes-examens (liste complète, une requête) et classe les examens', async () => {
  planner.mockResolvedValue([
    { id_session: 7, titre: 'Final', date: '2026-12-18', heure_debut: '08:00:00', heure_fin: '10:00:00', cours: { code_cours: 'X', nom_cours: 'Y' }, salles: [{ salle: { nom_salle: 'C1' } }], convocation: { salle: 'C1', place: 3, heure_convocation: '07:30:00', nom: 'Moi', numero: 'N1' } },
    { id_session: 8, titre: 'Ancien', date: '2026-11-02', heure_debut: '08:00:00', heure_fin: '10:00:00', cours: null, salles: [], convocation: null },
  ]);
  const lot = await chargerExamens({ maintenant });
  expect(planner).toHaveBeenCalledTimes(1);
  expect(planner).toHaveBeenCalledWith('/examens/mes-examens');
  expect(lot.aVenir.map((x) => x.id)).toEqual([7]);
  expect(lot.passes.map((x) => x.id)).toEqual([8]);
  expect(lot.aVenir[0].convocation).toEqual({ salle: 'C1', place: 3, heure_convocation: '07:30' });
  expect(lot).not.toHaveProperty('convocationsDisponibles');
});

test('cache : seule la liste complète est gardée, et le classement se refait à l’heure de l’école', async () => {
  planner.mockResolvedValue([{ id_session: 1, date: '2026-12-18', heure_debut: '08:00:00', convocation: { nom: 'Moi' } }]);
  const lot = await chargerExamens({ maintenant });
  const cache = resumeExamensAffichables(lot);
  expect(Object.keys(cache)).toEqual(['tous']);
  expect(JSON.stringify(cache)).not.toContain('Moi');
  const tous = [
    { id: 1, date: '2026-12-10', heure_debut: '09:00', titre: 'demain' },
    { id: 2, date: '2026-12-08', heure_debut: '09:00', titre: 'hier' },
  ];
  const garde = resumeExamensAffichables({ aVenir: [tous[0]], passes: [tous[1]], tous });
  expect(garde).toEqual({ tous });
  const lendemain = new Date(2026, 11, 10, 12, 0, 0);
  const { aVenir, passes } = trierExamens(garde.tous, lendemain);
  expect(aVenir).toHaveLength(0);
  expect(passes.map((x) => x.id)).toEqual([1, 2]);
});

test('l’écran ne montre que les vingt passés les plus récents ; la liste reste complète', () => {
  const examens = Array.from({ length: 25 }, (_, i) => {
    const jour = new Date(2026, 9, 1 + i);
    const date = `${jour.getFullYear()}-${String(jour.getMonth() + 1).padStart(2, '0')}-${String(jour.getDate()).padStart(2, '0')}`;
    return { id: i + 1, date, heure_debut: '08:00' };
  });
  const { passes } = trierExamens(examens, maintenant);
  expect(passes).toHaveLength(25);
  expect(LIMITE_PASSES_AFFICHES).toBe(20);
  expect(passesAffiches(passes)).toHaveLength(20);
  expect(passesAffiches(passes).map((x) => x.id)).toEqual(passes.slice(0, 20).map((x) => x.id));
  expect(passes[0].id).toBe(25);
});
