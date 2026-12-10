import { momentEtudiant, SEUIL_DEVOIR_HEURES, SEUIL_MINUTES } from '../../src/a/moment';

/**
 * Carte du moment de l'étudiant, version A (plan mob-version-a.md, question 4 et § 8) : chaque cas
 * dans l'ordre, les deux seuils (60 min, 48 h), les devoirs fermés qui ne donnent jamais de carte,
 * et les séances annulées ou sans date qui ne sont jamais proposées.
 */

// Séances au modèle « mural » de shared/dates.js : une Date de l'appareil aux chiffres de l'école
const seance = (id, date, debut, fin, status = 'planifie') => {
  const [a, m, j] = date.split('-').map(Number);
  const heure = (h) => new Date(a, m - 1, j, ...h.split(':').map(Number));
  return { id, date, start: heure(debut), end: heure(fin), startLabel: debut, endLabel: fin, status, course: `Cours ${id}` };
};

const JOUR = '2026-12-10';
const a = (h) => new Date(2026, 11, 10, ...h.split(':').map(Number));
const devoir = (id, limite, autres = {}) => ({ id, titre: `Devoir ${id}`, date_limite: limite, ouvert: true, rendu: null, ...autres });

const MATIN = seance(1, JOUR, '08:30', '10:00');
const MIDI = seance(2, JOUR, '11:00', '12:30');
const DEMAIN = seance(3, '2026-12-11', '09:00', '10:30');

describe('Carte du moment de l’étudiant (version A)', () => {
  test('les seuils sont ceux de la version A', () => {
    expect(SEUIL_MINUTES).toBe(60);
    expect(SEUIL_DEVOIR_HEURES).toBe(48);
  });

  test('(a) un cours en cours passe avant tout le reste', () => {
    const m = momentEtudiant({ seances: [MIDI, MATIN, DEMAIN], nouveautes: [{ id: 'n1' }], maintenant: a('09:15') });
    // 08:30 → 10:00, à 09:15 : la moitié de passée, 45 min qui restent (A1)
    expect(m).toEqual({ type: 'enCours', seance: MATIN, reste: 45, progression: 0.5 });
  });

  test('(a) le temps qui reste s’arrondit à la minute supérieure (A1)', () => {
    expect(momentEtudiant({ seances: [MATIN], maintenant: new Date(2026, 11, 10, 9, 59, 30) })).toMatchObject({ reste: 1 });
    expect(momentEtudiant({ seances: [MATIN], maintenant: a('08:30') })).toMatchObject({ reste: 90, progression: 0 });
  });

  test('(b) le prochain cours du jour : en minutes sous 60 min, à son heure au-delà', () => {
    expect(momentEtudiant({ seances: [MATIN, MIDI], maintenant: a('10:48') })).toEqual({ type: 'prochain', seance: MIDI, minutes: 12, proche: true });
    // 59 min 30 s : arrondi à la minute supérieure, soit 60 : la carte donne l'heure
    expect(momentEtudiant({ seances: [MIDI], maintenant: new Date(2026, 11, 10, 10, 0, 30) })).toMatchObject({ minutes: 60, proche: false });
    expect(momentEtudiant({ seances: [MIDI], maintenant: a('10:01') })).toMatchObject({ minutes: 59, proche: true });
    expect(momentEtudiant({ seances: [MIDI], maintenant: a('07:00') })).toMatchObject({ type: 'prochain', minutes: 240, proche: false });
  });

  test('une séance annulée ou à reprogrammer n’est jamais proposée ; une séance reportée, si', () => {
    const annulee = seance(4, JOUR, '09:00', '10:00', 'annule');
    const sansDate = seance(5, JOUR, '10:30', '11:00', 'a_reprogrammer');
    const reportee = seance(6, JOUR, '11:30', '12:00', 'reporte');
    expect(momentEtudiant({ seances: [annulee, sansDate, reportee], maintenant: a('09:30') })).toMatchObject({ type: 'prochain', seance: reportee });
  });

  test('(c) un devoir à rendre dans les 48 h, quand il n’y a plus de cours aujourd’hui', () => {
    const instant = new Date('2026-12-10T12:00:00Z');
    const devoirs = [
      devoir('loin', '2026-12-13T12:00:00Z'),
      devoir('proche', '2026-12-11T18:00:00Z'),
      devoir('rendu', '2026-12-10T20:00:00Z', { rendu: { note: 14 } }),
      devoir('clos', '2026-12-10T20:00:00Z', { ouvert: false }),
      devoir('passe', '2026-12-10T11:00:00Z'),
    ];
    const m = momentEtudiant({ seances: [MATIN, DEMAIN], devoirs, maintenant: a('13:00'), instant, devoirsActifs: true });
    expect(m).toEqual({ type: 'devoir', devoir: devoirs[1], heures: 30 });
    // Juste à 48 h : encore dedans ; une minute de plus : dehors
    expect(momentEtudiant({ devoirs: [devoir('d', '2026-12-12T12:00:00Z')], maintenant: a('13:00'), instant, devoirsActifs: true })).toMatchObject({ type: 'devoir', heures: 48 });
    expect(momentEtudiant({ devoirs: [devoir('d', '2026-12-12T12:01:00Z')], maintenant: a('13:00'), instant, devoirsActifs: true }).type).toBe('rien');
  });

  test('des devoirs fermés ne donnent jamais de carte « devoir »', () => {
    const devoirs = [devoir('proche', '2026-12-10T20:00:00Z')];
    const instant = new Date('2026-12-10T12:00:00Z');
    expect(momentEtudiant({ devoirs, maintenant: a('13:00'), instant, devoirsActifs: false }).type).toBe('rien');
    // Valeur par défaut : celle de shared/fonctions.js, fermée aujourd'hui
    expect(momentEtudiant({ devoirs, maintenant: a('13:00'), instant }).type).toBe('rien');
  });

  test('(d) les nouveautés non lues, la plus récente portée par la carte', () => {
    const nouveautes = [{ id: 'recente' }, { id: 'ancienne' }];
    expect(momentEtudiant({ seances: [MATIN, DEMAIN], nouveautes, maintenant: a('17:00') })).toEqual({ type: 'nouveautes', nombre: 2, derniere: { id: 'recente' } });
  });

  test('(e) plus rien aujourd’hui : le prochain jour de cours, sinon rien', () => {
    expect(momentEtudiant({ seances: [MATIN, MIDI, DEMAIN], maintenant: a('17:00') })).toEqual({ type: 'prochainJour', seance: DEMAIN, date: '2026-12-11', demain: true, coursAujourdhui: true });
    // Aucun cours aujourd'hui, le prochain dans trois jours : ni « demain » ni « plus de cours » (A4)
    const LUNDI = seance(4, '2026-12-14', '09:00', '10:30');
    expect(momentEtudiant({ seances: [LUNDI], maintenant: a('08:00') })).toMatchObject({ type: 'prochainJour', demain: false, coursAujourdhui: false });
    expect(momentEtudiant({ seances: [MATIN], maintenant: a('17:00') })).toEqual({ type: 'rien' });
    expect(momentEtudiant({ maintenant: a('17:00') })).toEqual({ type: 'rien' });
  });

  test('un cours de demain ne compte jamais comme « prochain cours du jour »', () => {
    expect(momentEtudiant({ seances: [DEMAIN], maintenant: a('23:30') }).type).toBe('prochainJour');
  });
});
