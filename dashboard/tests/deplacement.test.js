/**
 * Tests de la maquette CU-03 (évaluation des cases et propositions).
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  SEANCES_INITIALES,
  JOURS,
  CRENEAUX,
  clonerSeances,
  evaluerCase,
  aCaseDouble,
  simulerMouvements,
  compterCreneauxLibres,
  motifAcceptable,
} from '../js/deplacement/donnees.js';
import { proposerReparations } from '../js/deplacement/reparations.js';
import { basculerEpingle, libelleEpingles } from '../js/deplacement/epingles.js';
import { estAnnulationClavier, phrasePublication } from '../js/deplacement/brouillon.js';
import { estConsultationSeule } from '../js/deplacement/consultation.js';

const racine = join(dirname(fileURLToPath(import.meta.url)), '..');

describe('CU-03 évaluation des cases', () => {
  it('case actuelle = neutre', () => {
    const s = SEANCES_INITIALES[0];
    const ev = evaluerCase(s, s.jour, s.creneau, SEANCES_INITIALES);
    assert.equal(ev.niveau, 'neutre');
  });

  it('case libre = bon', () => {
    const s = SEANCES_INITIALES.find((x) => x.id === 's1');
    const ev = evaluerCase(s, 'mer', 'c08', SEANCES_INITIALES);
    assert.equal(ev.niveau, 'bon');
    assert.equal(ev.couleur, undefined);
    assert.match(ev.regle, /Aucun conflit|fictives/i);
  });

  it('conflit enseignant = impossible', () => {
    const s = SEANCES_INITIALES.find((x) => x.id === 's1'); // Ens. A lun c09
    const ev = evaluerCase(s, 'mar', 'c09', SEANCES_INITIALES);
    assert.equal(ev.niveau, 'impossible');
    assert.match(ev.regle, /enseignant/i);
  });

  it('séances épinglées présentes', () => {
    const pins = SEANCES_INITIALES.filter((s) => s.epinglee);
    assert.ok(pins.length >= 2);
    assert.ok(pins.every((s) => s.ens && s.titre));
  });

  it('propositions sans chaîne de 3 séances', () => {
    const s = SEANCES_INITIALES.find((x) => x.id === 's1');
    const ev = evaluerCase(s, 'mar', 'c09', SEANCES_INITIALES);
    const props = proposerReparations(s, 'mar', 'c09', ev, SEANCES_INITIALES);
    assert.ok(props.length <= 3);
    assert.ok(props.every((p) => p.seancesDeplacees <= 2));
    assert.ok(props.every((p) => p.enPlusDuGeste <= 2));
    assert.equal(props.some((p) => p.seancesDeplacees === 3), false);
    assert.ok(props.every((p) => /fictif/i.test(p.gain) && /fictif/i.test(p.cout)));
  });

  it('aucune proposition applicable ne crée une case double', () => {
    for (const seance of SEANCES_INITIALES) {
      if (seance.epinglee) continue;
      for (const j of JOURS) {
        for (const c of CRENEAUX) {
          const ev = evaluerCase(seance, j.id, c.id, SEANCES_INITIALES);
          if (ev.niveau === 'neutre') continue;
          const props = proposerReparations(seance, j.id, c.id, ev, SEANCES_INITIALES);
          for (const p of props) {
            if (!p.applicable) continue;
            const apres = simulerMouvements(SEANCES_INITIALES, p.mouvements);
            assert.equal(
              aCaseDouble(apres),
              false,
              `${seance.id} → ${j.id}/${c.id} · ${p.id}`,
            );
          }
        }
      }
    }
  });

  it('Réparer · 1 séance sur case occupée n’est pas applicable', () => {
    const s = SEANCES_INITIALES.find((x) => x.id === 's1');
    const ev = evaluerCase(s, 'mar', 'c14', SEANCES_INITIALES); // s4 Physique
    assert.equal(ev.niveau, 'reserve');
    const props = proposerReparations(s, 'mar', 'c14', ev, SEANCES_INITIALES);
    const p1 = props.find((p) => p.id === 'p1');
    assert.equal(p1.applicable, false);
    assert.match(p1.detail, /Impossible|double/i);
  });

  it('clonerSeances isole les mutations', () => {
    const a = clonerSeances(SEANCES_INITIALES);
    a[0].jour = 'ven';
    assert.notEqual(SEANCES_INITIALES[0].jour, 'ven');
  });
});

describe('Q13 couleurs de l’aperçu', () => {
  it('bon, réserve et impossible remplacent vert, orange et rouge', async () => {
    const s = SEANCES_INITIALES.find((x) => x.id === 's1');
    const bon = evaluerCase(s, 'mer', 'c08', SEANCES_INITIALES);
    const reserve = evaluerCase(s, 'mar', 'c14', SEANCES_INITIALES);
    const impossible = evaluerCase(s, 'mar', 'c09', SEANCES_INITIALES);
    assert.equal(bon.niveau, 'bon');
    assert.equal(reserve.niveau, 'reserve');
    assert.equal(impossible.niveau, 'impossible');
    assert.equal(bon.couleur, undefined);
    const css = await readFile(join(racine, 'deplacement.css'), 'utf8');
    assert.match(css, /\.case-bon[\s\S]*--bleu-pale/);
    assert.match(css, /\.case-reserve[\s\S]*dotted[\s\S]*--bleu/);
    assert.match(css, /\.case-impossible[\s\S]*repeating-linear-gradient/);
    assert.match(css, /data-theme="sombre"/);
    assert.doesNotMatch(css, /case-vert|case-orange|case-rouge|statut-confirme|statut-annule/);
    const grille = await readFile(join(racine, 'js/deplacement/grille.js'), 'utf8');
    assert.match(grille, /case-icone/);
    assert.match(grille, /LIBELLES_NIVEAU/);
  });
});

describe('Q14 refus et forçage', () => {
  it('verrouillé dit ce qui bloque et compte les créneaux ; réglable exige un motif', async () => {
    const s = SEANCES_INITIALES.find((x) => x.id === 's1');
    const verrou = evaluerCase(s, 'mar', 'c09', SEANCES_INITIALES);
    assert.equal(verrou.famille, 'verrouillee');
    assert.equal(verrou.niveau, 'impossible');
    assert.match(verrou.regle, /verrouillée/);
    assert.match(verrou.regle, /enseignant/);
    assert.equal(verrou.creneauxLibres, compterCreneauxLibres(s, SEANCES_INITIALES));
    assert.match(verrou.regle, new RegExp(String(verrou.creneauxLibres)));
    const reglable = evaluerCase(s, 'mer', 'c16', SEANCES_INITIALES);
    assert.equal(reglable.famille, 'reglable');
    assert.match(reglable.regle, /réglable/);
    assert.equal(motifAcceptable(' '), false);
    assert.equal(motifAcceptable('remplacement fictif'), true);
    const html = await readFile(join(racine, 'deplacement.html'), 'utf8');
    const js = await readFile(join(racine, 'js/deplacement/forcage.js'), 'utf8');
    assert.match(html, /motif-forcer/);
    assert.match(html, /pas journalisé/i);
    assert.match(js, /motifAcceptable/);
    assert.doesNotMatch(js, /localStorage/);
  });
});

describe('Q15 épingle', () => {
  it('un seul niveau, au clic et au clavier, avec le compteur', async () => {
    assert.equal(libelleEpingles(0), '0 séances épinglées');
    assert.equal(libelleEpingles(1), '1 séance épinglée');
    assert.equal(libelleEpingles(2), '2 séances épinglées');
    const copie = clonerSeances(SEANCES_INITIALES);
    const id = copie.find((s) => !s.epinglee).id;
    assert.equal(basculerEpingle(copie, id), true);
    assert.equal(copie.find((s) => s.id === id).epinglee, true);
    basculerEpingle(copie, id);
    assert.equal(copie.find((s) => s.id === id).epinglee, false);
    const html = await readFile(join(racine, 'deplacement.html'), 'utf8');
    const grille = await readFile(join(racine, 'js/deplacement/grille.js'), 'utf8');
    assert.match(html, /compteur-epingles/);
    assert.match(grille, /seance-pin-btn/);
    assert.match(grille, /Épingler/);
    assert.match(grille, /aria-pressed/);
    assert.doesNotMatch(grille, /peut bouger/);
  });
});

describe('Q16 brouillon', () => {
  it('bandeau brouillon, bouton Publier, annulation sur plusieurs pas et Ctrl+Z', async () => {
    assert.equal(estAnnulationClavier({ ctrlKey: true, shiftKey: false, key: 'z' }), true);
    assert.equal(estAnnulationClavier({ ctrlKey: true, shiftKey: true, key: 'z' }), false);
    assert.match(phrasePublication(), /fictive/i);
    assert.match(phrasePublication(), /Rien n’est envoyé/);
    const html = await readFile(join(racine, 'deplacement.html'), 'utf8');
    const js = await readFile(join(racine, 'deplacement.js'), 'utf8');
    assert.match(html, /bandeau-brouillon/);
    assert.match(html, />Brouillon</);
    assert.match(html, /id="btn-publier"/);
    assert.match(html, />Publier</);
    assert.match(html, /administration seule/);
    assert.match(js, /estAnnulationClavier/);
    assert.match(js, /historique/);
  });
});

describe('Q18 réparation', () => {
  it('au plus 2 séances en plus du geste, trois propositions au plus, puis chercher plus loin', async () => {
    for (const seance of SEANCES_INITIALES) {
      if (seance.epinglee) continue;
      for (const j of JOURS) {
        for (const c of CRENEAUX) {
          const ev = evaluerCase(seance, j.id, c.id, SEANCES_INITIALES);
          const props = proposerReparations(seance, j.id, c.id, ev, SEANCES_INITIALES);
          assert.ok(props.length <= 3);
          for (const p of props) {
            assert.ok(p.seancesDeplacees <= 2, p.titre);
            assert.ok(p.enPlusDuGeste <= 2, p.titre);
            assert.ok((p.mouvements?.length || 0) <= 2, p.titre);
            assert.notEqual(p.seancesDeplacees, 3);
          }
        }
      }
    }
    const panneau = await readFile(join(racine, 'js/deplacement/propositions.js'), 'utf8');
    assert.match(panneau, /Chercher plus loin/);
    const page = await readFile(join(racine, 'deplacement.js'), 'utf8');
    assert.match(page, /délai fictif de 1 s/);
  });
});

describe('Q17 téléphone', () => {
  it('consultation seule à 390 px', async () => {
    assert.equal(estConsultationSeule(390), true);
    assert.equal(estConsultationSeule(391), false);
    const css = await readFile(join(racine, 'deplacement.css'), 'utf8');
    const html = await readFile(join(racine, 'deplacement.html'), 'utf8');
    const js = await readFile(join(racine, 'deplacement.js'), 'utf8');
    assert.match(css, /@media \(max-width:\s*390px\)/);
    assert.match(html, /note-consultation/);
    assert.match(html, /Consultation seule/);
    assert.match(js, /estConsultationSeule/);
  });
});

describe('sans souris', () => {
  it('clic carte puis case, cibles 44 px, focus visible, mouvement réduit', async () => {
    const grille = await readFile(join(racine, 'js/deplacement/grille.js'), 'utf8');
    const js = await readFile(join(racine, 'deplacement.js'), 'utf8');
    const css = await readFile(join(racine, 'deplacement.css'), 'utf8');
    assert.match(grille, /onCase/);
    assert.match(js, /onCase:/);
    assert.match(js, /peindreCases\([\s\S]*'apercu'\)/);
    assert.match(css, /min-height:\s*44px/);
    assert.match(css, /:focus-visible/);
    assert.match(css, /prefers-reduced-motion:\s*reduce/);
    assert.match(css, /transition:\s*none/);
  });
});

describe('CU-03 livrables statiques', () => {
  it('page et modules sans http(s) hors SVG', async () => {
    const fichiers = [
      'deplacement.html',
      'deplacement.js',
      'deplacement.css',
      'js/deplacement/donnees.js',
      'js/deplacement/grille.js',
      'js/deplacement/propositions.js',
      'js/deplacement/reparations.js',
      'js/deplacement/epingles.js',
      'js/deplacement/forcage.js',
      'js/deplacement/brouillon.js',
      'js/deplacement/consultation.js',
      'js/deplacement/chrome.js',
    ];
    for (const f of fichiers) {
      const texte = await readFile(join(racine, f), 'utf8');
      const sansSvg = texte.replaceAll('http://www.w3.org/2000/svg', '');
      assert.doesNotMatch(sansSvg, /https?:\/\//, f);
    }
  });

  it('aucun nom réel dans les données', () => {
    const texte = JSON.stringify(SEANCES_INITIALES);
    assert.doesNotMatch(texte, /\b(Dupont|Martin|Fatima|Youssef|Hestim)\b/i);
    assert.match(texte, /Ens\. [A-D]/u)
  });

  it('fichiers de la maquette sous 300 lignes', async () => {
    const fichiers = [
      'deplacement.js',
      'deplacement.css',
      'js/deplacement/donnees.js',
      'js/deplacement/grille.js',
      'js/deplacement/propositions.js',
      'js/deplacement/reparations.js',
      'js/deplacement/epingles.js',
      'js/deplacement/forcage.js',
      'js/deplacement/brouillon.js',
      'js/deplacement/consultation.js',
      'js/deplacement/chrome.js',
    ];
    for (const f of fichiers) {
      const texte = await readFile(join(racine, f), 'utf8');
      const lignes = texte.split(/\r?\n/).length;
      assert.ok(lignes <= 300, `${f} : ${lignes} lignes`);
    }
  });

  it('poids total des assets sous le plafond EP-19 (200 Ko)', async () => {
    const assets = [
      'deplacement.html',
      'deplacement.css',
      'deplacement.js',
      'style.css',
      'js/deplacement/donnees.js',
      'js/deplacement/grille.js',
      'js/deplacement/propositions.js',
      'js/deplacement/reparations.js',
      'js/deplacement/epingles.js',
      'js/deplacement/forcage.js',
      'js/deplacement/brouillon.js',
      'js/deplacement/consultation.js',
      'js/deplacement/chrome.js',
    ];
    let total = 0;
    for (const f of assets) total += (await stat(join(racine, f))).size;
    assert.ok(total < 204_800, `poids ${total} o`);
  });
});
