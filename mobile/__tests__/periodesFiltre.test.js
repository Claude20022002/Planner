// Rôle : choix par défaut et bornes du filtre année / semestre (VSC-08, avenant 1).
import {
  ajouterJours, bornes, bornesAbsence, choixParDefaut, parametresPublications, suivreChoix,
} from '../src/etudes/periodesFiltre';

const annees = [
  {
    id_annee: 1, libelle: '2025-2026', active: false,
    date_debut: '2025-09-01', date_fin: '2026-07-15', periodes: [],
  },
  {
    id_annee: 2, libelle: '2026-2027', active: true,
    date_debut: '2026-09-01', date_fin: '2027-07-15',
    periodes: [
      { id_periode: 9, libelle: 'S1', date_debut: '2026-09-01', date_fin: '2027-01-15' },
      { id_periode: 10, libelle: 'S2', date_debut: '2027-02-01', date_fin: '2027-06-30' },
    ],
  },
];

const active = () => annees[1];

test('au milieu d’un semestre, ce semestre est choisi sur l’année active', () => {
  expect(choixParDefaut(annees, '2026-10-15')).toEqual({ idAnnee: 2, idPeriode: 9 });
});

test('entre deux semestres, toute l’année', () => {
  expect(choixParDefaut(annees, '2027-01-20')).toEqual({ idAnnee: 2, idPeriode: null });
});

test('hors de l’année, l’année active et toute l’année', () => {
  expect(choixParDefaut(annees, '2026-08-01')).toEqual({ idAnnee: 2, idPeriode: null });
});

test('les bornes d’un semestre sont ses dates', () => {
  expect(bornes(active(), 9)).toEqual({ du: '2026-09-01', au: '2027-01-15', coupee: false });
  expect(bornesAbsence(active(), 9)).toEqual({ du: '2026-09-01', au: '2027-01-15', tronquee: false });
});

test('une année plus longue que 366 jours s’arrête à la date de début plus 365 jours', () => {
  const longue = { id_annee: 3, date_debut: '2024-09-01', date_fin: '2026-07-15', periodes: [] };
  expect(ajouterJours('2024-09-01', 365)).toBe('2025-09-01');
  expect(bornes(longue, null)).toEqual({ du: '2024-09-01', au: '2025-09-01', coupee: true });
  const juste = { ...longue, date_fin: '2025-09-01' };
  expect(bornes(juste, null).coupee).toBe(false);
});

test('toute l’année n’envoie que l’année, et une réponse périmée est ignorée', () => {
  expect(parametresPublications({ idAnnee: 2, idPeriode: null })).toEqual({ annee: 2 });
  expect(parametresPublications({ idAnnee: 2, idPeriode: 9 })).toEqual({ annee: 2, periode: 9 });
  const serie = suivreChoix();
  const premier = serie.nouveau();
  const second = serie.nouveau();
  expect(serie.garde(premier)).toBe(false);
  expect(serie.garde(second)).toBe(true);
});
