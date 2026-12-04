/**
 * Tests de comportement CU-04b. Chacun échoue si le mutant nommé revient.
 * La lecture du texte source ne suffit pas.
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  SEANCES_INITIALES,
  clonerSeances,
  evaluerCase,
  aCaseDouble,
  simulerMouvements,
  compterCreneauxLibres,
  JOURS,
  CRENEAUX,
} from '../js/deplacement/donnees.js';
import { proposerReparations } from '../js/deplacement/reparations.js';
import { estConsultationSeule, phraseAide, phraseAuRepos } from '../js/deplacement/consultation.js';
import { depotAutorise, seanceDeplacable, forcageOffert } from '../js/deplacement/geste.js';
import { appliquerAvecHistorique } from '../js/deplacement/brouillon.js';
import { traceIconeImpossible } from '../js/deplacement/grille.js';
import { prochainFocus } from '../js/deplacement/forcage.js';

function cours(partiel) {
  return {
    id: 'x', titre: 'Cours', ens: 'Ens. A', groupe: 'Gr. G1', salle: 'S. A12',
    jour: 'lun', creneau: 'c08', epinglee: false, ...partiel,
  };
}

/** Première case libre ignorée = la cible : sans la garde, la chaîne double. */
function semaineOuLaPremiereCaseDouble() {
  return [
    cours({ id: 'a', titre: 'Alpha', jour: 'mar', creneau: 'c08' }),
    cours({
      id: 'b', titre: 'Bravo', ens: 'Ens. B', groupe: 'Gr. G2', salle: 'S. B03',
      jour: 'lun', creneau: 'c08',
    }),
    cours({
      id: 'c', titre: 'Charlie', ens: 'Ens. C', groupe: 'Gr. G3', salle: 'S. C21',
      jour: 'lun', creneau: 'c09',
    }),
  ];
}

describe('mutants CU-04b', () => {
  it('la proposition à deux en plus refuse une case double', () => {
    const seances = semaineOuLaPremiereCaseDouble();
    const a = seances[0];
    const ev = evaluerCase(a, 'lun', 'c08', seances);
    const props = proposerReparations(a, 'lun', 'c08', ev, seances);
    const p3 = props.find((p) => p.enPlusDuGeste === 2);
    assert.ok(p3, 'la proposition à deux en plus doit exister');
    assert.equal(p3.applicable, true);
    assert.equal(p3.seancesDeplacees, 3);
    assert.equal(props.length <= 3, true);
    const apres = simulerMouvements(seances, p3.mouvements);
    assert.equal(aCaseDouble(apres), false);
    const atterrissage = p3.mouvements.find((m) => m.id === 'c');
    assert.notEqual(`${atterrissage.jour}|${atterrissage.creneau}`, 'lun|c08');
  });

  it('la proposition à deux séances reste là quand elle existe', () => {
    const s = SEANCES_INITIALES.find((x) => x.id === 's1');
    const ev = evaluerCase(s, 'mar', 'c14', SEANCES_INITIALES);
    const props = proposerReparations(s, 'mar', 'c14', ev, SEANCES_INITIALES);
    const p2 = props.find((p) => p.enPlusDuGeste === 1);
    assert.ok(p2);
    assert.equal(p2.applicable, true);
    assert.equal(p2.mouvements.length, 2);
    assert.equal(aCaseDouble(simulerMouvements(SEANCES_INITIALES, p2.mouvements)), false);
  });

  it('un occupant épinglé n’est pas déplacé', () => {
    const seances = semaineOuLaPremiereCaseDouble();
    seances[1].epinglee = true;
    const a = seances[0];
    const ev = evaluerCase(a, 'lun', 'c08', seances);
    const props = proposerReparations(a, 'lun', 'c08', ev, seances);
    const p2 = props.find((p) => p.enPlusDuGeste === 1);
    assert.equal(p2.applicable, false);
    for (const p of props) {
      if (!p.applicable) continue;
      assert.equal(p.mouvements.some((m) => m.id === 'b'), false);
    }
    const s1 = SEANCES_INITIALES.find((x) => x.id === 's1');
    const evPin = evaluerCase(s1, 'lun', 'c10', SEANCES_INITIALES);
    const surEpingle = proposerReparations(s1, 'lun', 'c10', evPin, SEANCES_INITIALES);
    for (const p of surEpingle) {
      if (!p.applicable) continue;
      for (const m of p.mouvements) {
        const qui = SEANCES_INITIALES.find((x) => x.id === m.id);
        assert.notEqual(qui.epinglee, true);
      }
    }
  });

  it('le décompte des créneaux libres ignore l’emplacement actuel', () => {
    const s = SEANCES_INITIALES.find((x) => x.id === 's1');
    let attendu = 0;
    for (const j of JOURS) {
      for (const c of CRENEAUX) {
        if (j.id === s.jour && c.id === s.creneau) continue;
        if (evaluerCase(s, j.id, c.id, SEANCES_INITIALES).niveau === 'bon') attendu += 1;
      }
    }
    assert.equal(compterCreneauxLibres(s, SEANCES_INITIALES), attendu);
    assert.equal(evaluerCase(s, s.jour, s.creneau, SEANCES_INITIALES).niveau, 'neutre');
  });

  it('le dépôt est refusé à 390 et à 600 px, permis à 601', () => {
    const libre = SEANCES_INITIALES.find((x) => x.id === 's1');
    const epinglee = SEANCES_INITIALES.find((x) => x.id === 's2');
    assert.equal(estConsultationSeule(600), true);
    assert.equal(estConsultationSeule(601), false);
    assert.equal(depotAutorise(390, libre), false);
    assert.equal(depotAutorise(600, libre), false);
    assert.equal(depotAutorise(601, libre), true);
    assert.equal(depotAutorise(1280, null), false);
    assert.equal(depotAutorise(601, epinglee), false);
  });

  it('une séance épinglée n’est pas déplaçable', () => {
    const libre = SEANCES_INITIALES.find((x) => x.id === 's1');
    const epinglee = SEANCES_INITIALES.find((x) => x.id === 's2');
    assert.equal(seanceDeplacable(libre), true);
    assert.equal(seanceDeplacable(epinglee), false);
    assert.equal(seanceDeplacable(null), false);
    const seances = clonerSeances(SEANCES_INITIALES);
    const avant = seances.find((x) => x.id === 's2').jour;
    const suivi = appliquerAvecHistorique(seances, [], [
      { id: 's2', jour: 'mer', creneau: 'c08' },
    ]);
    assert.equal(suivi.seances.find((x) => x.id === 's2').jour, avant);
  });

  it('le forçage n’est offert que pour une règle stricte réglable', () => {
    const s = SEANCES_INITIALES.find((x) => x.id === 's1');
    assert.equal(forcageOffert(evaluerCase(s, 'mer', 'c16', SEANCES_INITIALES)), true);
    assert.equal(forcageOffert(evaluerCase(s, 'mar', 'c09', SEANCES_INITIALES)), false);
    assert.equal(forcageOffert(evaluerCase(s, 'mar', 'c14', SEANCES_INITIALES)), false);
    assert.equal(forcageOffert(evaluerCase(s, 'mer', 'c08', SEANCES_INITIALES)), false);
    assert.equal(forcageOffert(evaluerCase(s, s.jour, s.creneau, SEANCES_INITIALES)), false);
  });

  it('appliquer une proposition empile un pas annulable', () => {
    const seances = clonerSeances(SEANCES_INITIALES);
    const avant = seances.find((x) => x.id === 's1').jour;
    const suivi = appliquerAvecHistorique(seances, [], [
      { id: 's1', jour: 'mer', creneau: 'c08' },
    ]);
    assert.equal(suivi.historique.length, 1);
    assert.equal(suivi.historique[0].find((x) => x.id === 's1').jour, avant);
    assert.equal(suivi.seances.find((x) => x.id === 's1').jour, 'mer');
    suivi.seances[0].jour = 'jeu';
    assert.equal(suivi.historique[0].find((x) => x.id === 's1').jour, avant);
  });

  it('l’icône d’impossible n’existe que pour ce niveau', () => {
    assert.ok(traceIconeImpossible('impossible').length > 0);
    assert.equal(traceIconeImpossible('bon'), '');
    assert.equal(traceIconeImpossible('reserve'), '');
    assert.equal(traceIconeImpossible('neutre'), '');
  });

  it('Tab boucle dans le dialogue', () => {
    const liste = ['motif', 'forcer', 'annuler'];
    assert.equal(prochainFocus(liste, 'annuler', false), 'motif');
    assert.equal(prochainFocus(liste, 'motif', true), 'annuler');
    assert.equal(prochainFocus(liste, 'forcer', false), null);
    assert.equal(prochainFocus(liste, 'dehors', false), 'motif');
    assert.equal(prochainFocus(['seul'], 'seul', false), 'seul');
  });

  it('l’aide de consultation ne parle ni de glisser ni de survol', () => {
    const aide = phraseAide(true);
    assert.match(aide, /Consultation seule/);
    assert.doesNotMatch(aide, /gliss/i);
    assert.doesNotMatch(aide, /survol/i);
    assert.match(phraseAide(false), /Glisser/);
    assert.doesNotMatch(phraseAuRepos(true), /survol|gliss/i);
    assert.match(phraseAuRepos(false), /Survolez/);
  });
});
