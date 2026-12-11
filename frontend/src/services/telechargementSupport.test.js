/**
 * Reprise du téléchargement d'un document de cours (BIB-07a, plan § 9 bis) : coupure, lien expiré,
 * lien neuf et plage ; abandon après trois liens ; taille fausse ; repli vers le navigateur ; nom du
 * fichier lu ou de secours ; adresse du Blob libérée après l'enregistrement.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ErreurTelechargement, enregistrerFichier, nomDeSecours, nomDepuisEntete, telechargerDocument } from './telechargementSupport.js';

const FICHIER = Uint8Array.from({ length: 5000 }, (_, i) => i % 251);
const DISPOSITION = "attachment; filename*=UTF-8''cours%20r%C3%A9seaux.pdf";

/**
 * Faux stockage : chaque lien vaut pour un seul essai après sa première réponse (il « expire ») ;
 * `coupures` dit après combien d'octets chaque réponse se coupe. Note les plages demandées.
 */
const fauxStockage = ({ coupures = [], exposer = true, refuserCors = false, contenu = FICHIER } = {}) => {
  const etat = { liens: 0, plages: [], utilises: new Set() };
  const demanderLien = async () => `https://fichiers.test/doc?lien=${++etat.liens}`;
  const lire = async (url, { headers }) => {
    if (refuserCors) throw new TypeError('Failed to fetch');
    if (etat.utilises.has(url)) return new Response('<Code>AccessDenied</Code>', { status: 403 });
    etat.utilises.add(url);
    const debut = Number(/bytes=(\d+)-/.exec(headers.Range ?? '')?.[1] ?? 0);
    etat.plages.push(debut);
    const coupure = coupures.shift();
    const reste = contenu.slice(debut);
    // Premier morceau livré, puis fin ou coupure au morceau suivant (une erreur posée tout de suite
    // viderait la file avant la lecture)
    let envoye = false;
    const corps = new ReadableStream({
      pull(c) {
        if (!envoye) {
          envoye = true;
          c.enqueue(coupure === undefined ? reste : reste.slice(0, coupure));
        } else if (coupure === undefined) c.close();
        else c.error(new TypeError('network error'));
      },
    });
    const entetes = { 'content-type': 'application/pdf', ...(exposer && { 'content-disposition': DISPOSITION }) };
    if (debut) return new Response(corps, { status: 206, headers: { ...entetes, 'content-range': `bytes ${debut}-${contenu.length - 1}/${contenu.length}` } });
    return new Response(corps, { status: 200, headers: { ...entetes, 'content-length': String(contenu.length) } });
  };
  return { etat, demanderLien, lire };
};

const octets = async (blob) => new Uint8Array(await blob.arrayBuffer());

test('coupure, ancien lien refusé, lien neuf et plage : le fichier est identique octet pour octet', async () => {
  const s = fauxStockage({ coupures: [1200, 1800] });
  const { blob, nom } = await telechargerDocument({ demanderLien: s.demanderLien, lire: s.lire, tailleAttendue: FICHIER.length });
  assert.deepEqual(await octets(blob), FICHIER);
  assert.equal(blob.type, 'application/pdf');
  assert.equal(nom, 'cours réseaux.pdf');
  assert.deepEqual(s.etat.plages, [0, 1200, 3000]);
  assert.equal(s.etat.liens, 3);
});

test('trois liens neufs sans succès : interrompu, aucun fichier', async () => {
  const s = fauxStockage({ coupures: [100, 100, 100, 100] });
  await assert.rejects(telechargerDocument({ demanderLien: s.demanderLien, lire: s.lire }), (e) => e instanceof ErreurTelechargement && e.code === 'interrompu');
  assert.equal(s.etat.liens, 4);
});

test('taille différente de celle du support : incomplet', async () => {
  const s = fauxStockage();
  await assert.rejects(telechargerDocument({ demanderLien: s.demanderLien, lire: s.lire, tailleAttendue: FICHIER.length + 1 }), (e) => e.code === 'incomplet');
});

test('premier essai refusé avant le premier octet (CORS) : repli avec l\'adresse', async () => {
  const s = fauxStockage({ refuserCors: true });
  await assert.rejects(telechargerDocument({ demanderLien: s.demanderLien, lire: s.lire }), (e) => e.code === 'repli' && e.url === 'https://fichiers.test/doc?lien=1');
});

test('nom : lu dans Content-Disposition s\'il est exposé, sinon le titre du support et son extension', async () => {
  const s = fauxStockage({ exposer: false });
  const { nom } = await telechargerDocument({ demanderLien: s.demanderLien, lire: s.lire });
  assert.equal(nom, null);
  assert.equal(nomDeSecours({ titre: 'TD 2 : réseaux/IP', type_mime: 'application/vnd.openxmlformats-officedocument.presentationml.presentation' }), 'TD 2 réseaux IP.pptx');
  assert.equal(nomDeSecours({ titre: 'Chapitre.pdf', type_mime: 'application/pdf' }), 'Chapitre.pdf');
  assert.equal(nomDeSecours({}), 'document');
  assert.equal(nomDepuisEntete('attachment; filename="plan.pdf"'), 'plan.pdf');
});

test('enregistrement : un lien local cliqué, puis l\'adresse du Blob libérée après le délai', () => {
  const journal = [];
  let differe = null;
  const lien = { click: () => journal.push('clic'), remove: () => journal.push('retire') };
  const doc = { createElement: () => lien, body: { appendChild: () => journal.push('ajoute') } };
  const urls = { createObjectURL: () => 'blob:essai', revokeObjectURL: (a) => journal.push(`libere ${a}`) };
  enregistrerFichier(new Blob(['x']), 'cours.pdf', { doc, urls, attendre: (fn) => { differe = fn; } });
  assert.equal(lien.download, 'cours.pdf');
  assert.equal(lien.href, 'blob:essai');
  assert.deepEqual(journal, ['ajoute', 'clic', 'retire']);
  differe();
  assert.deepEqual(journal, ['ajoute', 'clic', 'retire', 'libere blob:essai']);
});
