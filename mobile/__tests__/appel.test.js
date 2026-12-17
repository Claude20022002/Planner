/** MOB-02 : règles de l'appel d'une séance (statut d'une ligne, compteur, droit d'appel, refus) et son lien. */
import { compter, peutFaireLAppel, raisonDuRefus, statutDe, statutSuivant } from '../src/appel/statuts';
import { alerteOuvrable, ecranDeLien } from '../src/alertes/liens';

// Séance du 8 décembre 2026 à 9 h, telle que la construit shared/session.js (heure murale)
const seance = (extra = {}) => ({ id: 12, start: new Date(2026, 11, 8, 9, 0), status: 'planifie', peutAppeler: true, ...extra });
const leJour = new Date(2026, 11, 8, 10, 30);

describe('statutSuivant', () => {
  test('le cycle est présent, retard, absent, puis de nouveau présent', () => {
    expect(statutSuivant('present')).toBe('retard');
    expect(statutSuivant('retard')).toBe('absent');
    expect(statutSuivant('absent')).toBe('present');
  });
  test('un statut inconnu repart de présent', () => {
    expect(statutSuivant(undefined)).toBe('present');
    expect(statutSuivant('excuse')).toBe('present');
  });
});

describe('statutDe', () => {
  test('les trois statuts passent, une ligne sans statut est absente', () => {
    expect(statutDe({ statut: 'present' })).toBe('present');
    expect(statutDe({ statut: 'retard' })).toBe('retard');
    expect(statutDe({})).toBe('absent');
    expect(statutDe(null)).toBe('absent');
  });
});

describe('compter', () => {
  test('les retards comptent comme présents et sont rappelés à part', () => {
    const lignes = [{ statut: 'present' }, { statut: 'present' }, { statut: 'retard' }, { statut: 'absent' }, {}];
    expect(compter(lignes)).toEqual({ presents: 3, retards: 1, attendus: 5 });
  });
  test('liste vide : zéro partout', () => {
    expect(compter()).toEqual({ presents: 0, retards: 0, attendus: 0 });
  });
});

describe('peutFaireLAppel', () => {
  test('sa séance du jour, quand le serveur donne le droit', () => {
    expect(peutFaireLAppel(seance(), leJour)).toBe(true);
  });
  test('une séance d’un autre jour ne s’appelle pas', () => {
    expect(peutFaireLAppel(seance(), new Date(2026, 11, 9, 10, 30))).toBe(false);
    expect(peutFaireLAppel(seance({ start: new Date(2026, 11, 9, 9, 0) }), leJour)).toBe(false);
  });
  test('la séance d’un autre enseignant ne s’appelle pas', () => {
    expect(peutFaireLAppel(seance({ peutAppeler: false }), leJour)).toBe(false);
    expect(peutFaireLAppel(seance({ peutAppeler: undefined }), leJour)).toBe(false);
  });
  test('une séance annulée, ou sans date, ne s’appelle pas', () => {
    expect(peutFaireLAppel(seance({ status: 'annule' }), leJour)).toBe(false);
    expect(peutFaireLAppel(seance({ start: null }), leJour)).toBe(false);
    expect(peutFaireLAppel(null, leJour)).toBe(false);
  });
});

describe('raisonDuRefus', () => {
  test('chaque refus a sa raison lisible, jamais le code du serveur', () => {
    expect(raisonDuRefus({ code: 'RESEAU', statut: 0 })).toBe('reseau');
    expect(raisonDuRefus({ statut: 403 })).toBe('droit');
    expect(raisonDuRefus({ statut: 404 })).toBe('introuvable');
    expect(raisonDuRefus({ statut: 409 })).toBe('moment');
    expect(raisonDuRefus({ statut: 500 })).toBe('echec');
    expect(raisonDuRefus(null)).toBe('echec');
  });
});

describe('le lien d’un rappel d’appel', () => {
  test('/appel/:id ouvre l’écran d’appel, et l’alerte est ouvrable', () => {
    expect(ecranDeLien('/appel/12')).toBe('/appel/12');
    expect(alerteOuvrable('/appel/12')).toBe(true);
  });
  test('un identifiant qui n’est pas un nombre ramène aux alertes', () => {
    expect(ecranDeLien('/appel/abc')).toBe('/alertes');
    expect(ecranDeLien('/appel/12/13')).toBe('/alertes');
  });
});