// Rôle : le bas de l'accueil n'est plus vide (chef, 9 déc.) : examens, jours sans cours, vacances et annonces, triés et bornés.
import fs from 'fs';
import path from 'path';
import { annoncesRecentes, elementsAVenir, fenetreAVenir, MAX_A_VENIR } from '../src/accueil/aVenir';
import { textesAccueil } from '../src/accueil/textes';

jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
jest.mock('../src/api/client', () => ({ planner: jest.fn() }));

const maintenant = new Date(2026, 11, 9, 11, 0);
const evenement = (id, titre, debut, fin = debut, type = 'autre') => ({ id_evenement: id, titre, date_debut: debut, date_fin: fin, type_evenement: type });
const seance = (id, course, jour, h, extra = {}) => ({ id, course, start: new Date(2026, 11, jour, h), startLabel: `${h}:00`, room: 'Salle 1', courseType: 'CM', ...extra });

describe('ce qui arrive bientôt', () => {
  test('examens, jours sans cours et vacances, dans l\'ordre du calendrier', () => {
    const lignes = elementsAVenir({
      maintenant,
      evenements: [evenement(1, 'Journée des entreprises', '2026-12-18'), evenement(2, 'Vacances d\'hiver', '2026-12-26', '2027-01-03', 'vacances')],
      seances: [seance(10, 'Examen écrit: Sécurité des systèmes', 14, 13), seance(11, 'Bases de données', 10, 9)],
    });
    expect(lignes.map((l) => l.titre)).toEqual(['Sécurité des systèmes', 'Journée des entreprises', 'Vacances d\'hiver']);
    expect(lignes[0]).toMatchObject({ type: 'examen', date: '2026-12-14', lieu: 'Salle 1' });
    expect(lignes[2]).toMatchObject({ type: 'vacances', fin: '2027-01-03' });
  });

  test('une séance ordinaire n\'y est jamais ; réunions et formations du personnel non plus', () => {
    const lignes = elementsAVenir({ maintenant, seances: [seance(1, 'Analyse', 10, 9)], evenements: [evenement(3, 'Conseil', '2026-12-12', '2026-12-12', 'reunion')] });
    expect(lignes).toEqual([]);
  });

  test('au-delà de trente jours, ou déjà passé : rien ; un événement en cours commence aujourd\'hui', () => {
    const lignes = elementsAVenir({ maintenant, evenements: [evenement(4, 'Lointain', '2027-02-20'), evenement(5, 'Passé', '2026-12-01'), evenement(6, 'En cours', '2026-12-07', '2026-12-11', 'stage')] });
    expect(lignes.map((l) => [l.titre, l.date])).toEqual([['En cours', '2026-12-09']]);
  });

  test('une convocation sans cours et sa séance « Examen écrit : X » ne comptent qu\'une fois', () => {
    const titre = 'Fondamentaux de la Sécurité des Systèmes d\'Information';
    const seanceEcrite = seance(10, `Examen écrit : ${titre}`, 14, 13);
    const convocation = {
      id: 1,
      titre: `Examen écrit : ${titre}`,
      date: '2026-12-14',
      heure_debut: '13:00',
      salles: ['Salle 1'],
    };
    const lignes = elementsAVenir({ maintenant, examens: [convocation], seances: [seanceEcrite] });
    expect(lignes).toHaveLength(1);
    expect(lignes[0].titre).toBe(titre);

    const autreHeure = elementsAVenir({
      maintenant,
      examens: [convocation, { ...convocation, id: 2, heure_debut: '16:00', titre: `Examen oral ${titre}` }],
      seances: [seanceEcrite],
    });
    expect(autreHeure).toHaveLength(2);
    expect(autreHeure.map((l) => l.titre)).toEqual([titre, titre]);
    expect(autreHeure.map((l) => l.heure)).toEqual(['13:00', '16:00']);
  });

  test('quatre lignes au plus, et un même titre à la même date une seule fois', () => {
    const evenements = Array.from({ length: 6 }, (_, i) => evenement(i, `Événement ${i}`, `2026-12-${12 + i}`));
    expect(elementsAVenir({ maintenant, evenements })).toHaveLength(MAX_A_VENIR);
    const doublon = elementsAVenir({ maintenant, evenements: [evenement(1, 'Forum', '2026-12-18'), evenement(2, 'forum', '2026-12-18')] });
    expect(doublon).toHaveLength(1);
  });

  test('fenêtre de la requête : aujourd\'hui et trente jours plus loin', () => {
    expect(fenetreAVenir(maintenant)).toEqual({ du: '2026-12-09', au: '2027-01-08' });
  });
});

describe('annonces de l\'accueil', () => {
  test('non lues d\'abord, puis les plus récentes ; deux au plus', () => {
    const annonces = [
      { id: 1, titre: 'Ancienne lue', date: '2026-12-01', lu_le: '2026-12-02' },
      { id: 2, titre: 'Récente lue', date: '2026-12-08', lu_le: '2026-12-08' },
      { id: 3, titre: 'Non lue', date: '2026-12-03', lu_le: null },
    ];
    expect(annoncesRecentes(annonces).map((a) => a.id)).toEqual([3, 2]);
    expect(annoncesRecentes(null)).toEqual([]);
  });
});

describe('textes et branchement', () => {
  test('français et anglais ont les mêmes clés, sans point médian', () => {
    expect(Object.keys(textesAccueil('en')).sort()).toEqual(Object.keys(textesAccueil('fr')).sort());
    expect(JSON.stringify(textesAccueil('fr'))).not.toMatch(/ · /);
  });

  test('l\'accueil affiche le bloc sous la journée', () => {
    const source = fs.readFileSync(path.join(__dirname, '..', 'src', 'app', '(onglets)', 'index.jsx'), 'utf8');
    expect(source).toMatch(/<BlocAVenir/);
    expect(source).toMatch(/elementsAVenir\(/);
  });
});
