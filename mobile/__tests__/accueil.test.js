// Rôle : l'accueil (Aujourd'hui) refait (avenant 2, § 10) : la vedette n'est pas répétée dans la liste du jour ; style unique ; pas de point médian ; bandeau des changements et pastille de la cloche (avenant 5, lot 13e).
import fs from 'fs';
import path from 'path';
import { alertesNonLues, decouperJournee, horsBandeau } from '../src/accueil/useAccueil';

jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

const lire = (...m) => fs.readFileSync(path.join(__dirname, '..', 'src', ...m), 'utf8');
const seance = (id, jour, h1, h2, extra = {}) => ({ id, date: jour, start: new Date(2026, 11, Number(jour.slice(-2)), h1), end: new Date(2026, 11, Number(jour.slice(-2)), h2), status: 'planifie', ...extra });

describe('journée de l\'accueil', () => {
  const maintenant = new Date(2026, 11, 9, 9, 0);

  test('la prochaine séance est en vedette et n\'est plus répétée dans la liste du jour', () => {
    const seances = [seance(1, '2026-12-09', 10, 12), seance(2, '2026-12-09', 14, 16), seance(3, '2026-12-10', 8, 10)];
    const { vedette, duJour, prochainJour } = decouperJournee(seances, maintenant);
    expect(vedette.session.id).toBe(1);
    expect(vedette.phase).toBe('next');
    expect(duJour.map((s) => s.id)).toEqual([2]);
    expect(prochainJour.date).toBe('2026-12-10');
  });

  test('une séance en cours est la vedette ; les séances finies n\'apparaissent plus', () => {
    const seances = [seance(1, '2026-12-09', 7, 8), seance(2, '2026-12-09', 8, 10), seance(3, '2026-12-09', 11, 12)];
    const { vedette, duJour } = decouperJournee(seances, maintenant);
    expect(vedette).toMatchObject({ phase: 'live', session: { id: 2 } });
    expect(duJour.map((s) => s.id)).toEqual([3]);
  });

  test('sans séance à venir : ni vedette, ni liste, ni prochain jour', () => {
    expect(decouperJournee([seance(1, '2026-12-09', 7, 8)], maintenant)).toEqual({ vedette: null, duJour: [], prochainJour: null });
    expect(decouperJournee([], maintenant)).toEqual({ vedette: null, duJour: [], prochainJour: null });
  });

  test('régression (essai du 9 déc.) : la vedette de demain n\'est pas répétée dans la liste de demain', () => {
    const seul = decouperJournee([seance(1, '2026-12-10', 9, 11)], maintenant);
    expect(seul.vedette.session.id).toBe(1);
    expect(seul.prochainJour).toBeNull();
    const deux = decouperJournee([seance(1, '2026-12-10', 9, 11), seance(2, '2026-12-10', 14, 16)], maintenant);
    expect(deux.prochainJour.items.map((s) => s.id)).toEqual([2]);
  });

  test('le bas ne reste pas vide : un jour vidé par la vedette laisse place au jour de cours suivant', () => {
    const { prochainJour } = decouperJournee([seance(1, '2026-12-10', 9, 11), seance(2, '2026-12-11', 14, 16)], maintenant);
    expect(prochainJour.date).toBe('2026-12-11');
    expect(prochainJour.items.map((s) => s.id)).toEqual([2]);
  });

  test('une séance annulée n\'est jamais la vedette', () => {
    const { vedette } = decouperJournee([seance(1, '2026-12-09', 10, 12, { status: 'annule' }), seance(2, '2026-12-09', 14, 15)], maintenant);
    expect(vedette.session.id).toBe(2);
  });
});

describe('accueil au nouveau style', () => {
  test.each([['accueil', 'BlocChangements.jsx'], ['board', 'Spotlight.jsx'], ['app', '(onglets)/index.jsx']])('%s/%s : ni feuille de style maison, ni icônes Material, ni capitales espacées, ni point médian', (...chemin) => {
    const source = lire(...chemin.flatMap((c) => c.split('/')));
    expect(source).not.toMatch(/creerStyles|StyleSheet|MaterialCommunityIcons|letterSpacing|polices\.panneau|FlapTiles|DepartureRow/);
    expect(source.replace(/^\s*(\/\/|\*|\/\*).*$/gm, '')).not.toMatch(/ · | {2}· /);
  });

  test('le panneau à volets et ses lignes de départ ne sont plus dans l\'application', () => {
    expect(fs.existsSync(path.join(__dirname, '..', 'src', 'board', 'FlapTiles.jsx'))).toBe(false);
    expect(fs.existsSync(path.join(__dirname, '..', 'src', 'board', 'DepartureRow.jsx'))).toBe(false);
  });
});

describe('alertes d\'Aujourd\'hui (avenant 5, lot 13e)', () => {
  const maintenant = new Date(2026, 11, 13, 12);
  const annuleeAujourdhui = { id_notification: 1, titre: 'Séance annulée', message: 'Cours d’essai du 2026-12-13 est annulé.', lien: '/emploi-du-temps/etudiant', lue: false };
  const salleDemainLue = { id_notification: 2, titre: 'Changement de salle', message: 'TD d’essai du 2026-12-14 à 09:00 a lieu en salle Démo.', lien: '/emploi-du-temps/etudiant', lue: true };
  const reportAncien = { id_notification: 3, titre: 'Séance reportée', message: 'La séance est reportée.', lien: '/emploi-du-temps?date=2026-12-20', lue: false };
  const toutes = [annuleeAujourdhui, salleDemainLue, reportAncien];

  test('la cloche ne compte que les non lues', () => {
    expect(alertesNonLues(toutes).map((a) => a.id_notification)).toEqual([1, 3]);
    expect(alertesNonLues(null)).toEqual([]);
  });

  test('régression (chef, 13 déc.) : un changement du bandeau n\'est pas répété dans les changements récents', () => {
    expect(horsBandeau(alertesNonLues(toutes), toutes, maintenant).map((a) => a.id_notification)).toEqual([3]);
  });

  test('sans changement proche, le bloc garde toutes les non lues', () => {
    expect(horsBandeau([reportAncien], [reportAncien], maintenant)).toEqual([reportAncien]);
  });

  test('l\'écran lit les alertes lues aussi, place le bandeau avant la vedette et chiffre la pastille', () => {
    const hook = lire('accueil', 'useAccueil.js');
    expect(hook).toMatch(/chargerAlertes\(utilisateur\.id_user, \{ nonLues: false \}\)/);
    const ecran = lire('app', '(onglets)', 'index.jsx');
    expect(ecran.indexOf('<BandeauChangements')).toBeGreaterThan(-1);
    expect(ecran.indexOf('<BandeauChangements')).toBeLessThan(ecran.indexOf('<Spotlight'));
    expect(ecran).toMatch(/alertes=\{a\.toutesAlertes\} maintenant=\{a\.maintenant\}/);
    expect(ecran).toMatch(/nombreAlertesNonLues\(alertes\)/);
    expect(ecran).toMatch(/<BlocChangements alertes=\{a\.changementsAnciens\}/);
  });
});
