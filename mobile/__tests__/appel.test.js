/** MOB-02 (PR B) : règles de l'appel d'une séance — statut d'une ligne, compteur, droit d'appel, refus. */
import { compter, peutFaireLAppel, peutPreparerHorsLigne, raisonDuRefus, statutDe, statutSuivant } from '../src/appel/statuts';
import { alerteOuvrable, ecranDeLien } from '../src/alertes/liens';

// Séance du 8 décembre 2026 à 09:00, telle que la construit shared/session.js (heure murale)
const seance = (extra = {}) => ({ id: 12, start: new Date(2026, 11, 8, 9, 0), status: 'planifie', peutAppeler: true, ...extra });
const leJour = new Date(2026, 11, 8, 10, 30);

describe('statutSuivant', () => {
  test('le cycle est présent → retard → absent → présent', () => {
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
  test('les trois statuts passent, un absent sans ligne reste absent', () => {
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
  test('la séance d’un autre enseignant (peut_appeler faux) ne s’appelle pas', () => {
    expect(peutFaireLAppel(seance({ peutAppeler: false }), leJour)).toBe(false);
    expect(peutFaireLAppel(seance({ peutAppeler: undefined }), leJour)).toBe(false);
  });
  test('une séance annulée, ou sans date, ne s’appelle pas', () => {
    expect(peutFaireLAppel(seance({ status: 'annule' }), leJour)).toBe(false);
    expect(peutFaireLAppel(seance({ start: null }), leJour)).toBe(false);
    expect(peutFaireLAppel(null, leJour)).toBe(false);
  });
});

describe('peutPreparerHorsLigne', () => {
  test('la séance du jour ou d’ici sept jours se prépare', () => {
    expect(peutPreparerHorsLigne(seance(), leJour)).toBe(true);
    expect(peutPreparerHorsLigne(seance({ start: new Date(2026, 11, 15, 9, 0) }), leJour)).toBe(true);
  });
  test('une fiche de séance donne sa date en texte', () => {
    expect(peutPreparerHorsLigne({ id: 3, date: '2026-12-11', peutAppeler: true }, leJour)).toBe(true);
  });
  test('au-delà de sept jours, ou un jour passé, on ne prépare pas', () => {
    expect(peutPreparerHorsLigne(seance({ start: new Date(2026, 11, 16, 9, 0) }), leJour)).toBe(false);
    expect(peutPreparerHorsLigne(seance({ start: new Date(2026, 11, 7, 9, 0) }), leJour)).toBe(false);
  });
  test('sans droit du serveur, annulée ou sans date, pas de préparation', () => {
    expect(peutPreparerHorsLigne(seance({ peutAppeler: false }), leJour)).toBe(false);
    expect(peutPreparerHorsLigne(seance({ status: 'annule' }), leJour)).toBe(false);
    expect(peutPreparerHorsLigne(seance({ start: null }), leJour)).toBe(false);
    expect(peutPreparerHorsLigne(null, leJour)).toBe(false);
  });
});

describe('raisonDuRefus', () => {
  test('chaque refus du serveur a sa raison, jamais son code', () => {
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
