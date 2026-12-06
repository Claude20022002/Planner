import assert from 'node:assert/strict';
import { test as testNode } from 'node:test';
import {
  appliquer,
  copieRetenue,
  decider,
  effetAnnulation,
  ficheReprise,
  plageDemandee,
} from '../src/documents/reprise.js';

const sousJest = typeof globalThis.expect === 'function';
const test = sousJest ? globalThis.test : testNode;
const egal = (a, b) => (sousJest ? globalThis.expect(a).toEqual(b) : assert.deepEqual(a, b));
const vrai = (v) => (sousJest ? globalThis.expect(v).toBe(true) : assert.equal(v, true));

const juger = (champs) => decider({
  octetsGardes: 0,
  etagGarde: null,
  tailleAnnoncee: null,
  contentRange: null,
  etag: null,
  tailleCorps: null,
  ...champs,
});

test('un 206 à l\'octet gardé ajoute la suite et le fichier fait 5 octets', () => {
  const morceau = Uint8Array.of(1, 2, 3);
  const corps = Uint8Array.of(4, 5);
  const decision = juger({
    octetsGardes: 3,
    etagGarde: '"v"',
    tailleAnnoncee: 5,
    statut: 206,
    contentRange: 'bytes 3-4/5',
    etag: '"v"',
    tailleCorps: 2,
  });
  egal(decision.action, 'ajouter');
  egal([...appliquer(morceau, corps, decision).lisible], [1, 2, 3, 4, 5]);
});

test('un 200 remplace le morceau par le corps reçu, sans collage', () => {
  const decision = juger({ octetsGardes: 3, statut: 200, tailleCorps: 2 });
  egal(decision.action, 'remplacer');
  egal([...appliquer(Uint8Array.of(1, 2, 3), Uint8Array.of(9, 8), decision).lisible], [9, 8]);
});

test('un 200 au premier morceau est le repli sur le fichier entier', () => {
  const corps = Uint8Array.of(7, 7, 7, 7);
  const decision = juger({ statut: 200, tailleAnnoncee: 4, tailleCorps: 4 });
  egal(decision.action, 'remplacer');
  egal([...appliquer(Uint8Array.of(), corps, decision).lisible], [7, 7, 7, 7]);
});

test('un 206 qui ne commence pas à l\'octet gardé efface le morceau', () => {
  const decision = juger({
    octetsGardes: 3,
    etagGarde: '"v"',
    tailleAnnoncee: 5,
    statut: 206,
    contentRange: 'bytes 0-1/5',
    etag: '"v"',
    tailleCorps: 2,
  });
  egal(decision.action, 'effacer');
  const resultat = appliquer(Uint8Array.of(1, 2, 3), Uint8Array.of(9, 8), decision);
  egal(resultat.octets.length, 0);
  egal(resultat.lisible, null);
});

test('un ETag différent ou manquant efface le morceau', () => {
  const base = {
    octetsGardes: 3,
    etagGarde: '"a"',
    tailleAnnoncee: 5,
    statut: 206,
    contentRange: 'bytes 3-4/5',
    tailleCorps: 2,
  };
  egal(juger({ ...base, etag: '"b"' }).action, 'effacer');
  egal(juger({ ...base, etag: null }).action, 'effacer');
  egal(appliquer(Uint8Array.of(1, 2, 3), Uint8Array.of(4, 5), juger({ ...base, etag: '"b"' })).octets.length, 0);
});

test('une taille finale différente de file_size ne rend rien de lisible', () => {
  const decision = juger({ octetsGardes: 3, tailleAnnoncee: 5, statut: 200, tailleCorps: 2 });
  egal(decision.action, 'erreur');
  egal(appliquer(Uint8Array.of(1, 2, 3), Uint8Array.of(9, 8), decision).lisible, null);
});

test('un 206 dont le total contredit file_size ne rend rien de lisible', () => {
  const decision = juger({
    tailleAnnoncee: 9,
    statut: 206,
    contentRange: 'bytes 0-4/5',
    etag: '"v"',
    tailleCorps: 5,
  });
  egal(decision.action, 'erreur');
  egal(appliquer(Uint8Array.of(1, 2, 3), Uint8Array.of(4, 5), decision).lisible, null);
});

test('un 403 au milieu du transfert garde le morceau et redemande une adresse', () => {
  const morceau = Uint8Array.of(1, 2, 3);
  const decision = juger({ octetsGardes: 3, etagGarde: '"v"', tailleAnnoncee: 10, statut: 403 });
  egal(decision.action, 'redemander');
  const resultat = appliquer(morceau, Uint8Array.of(9), decision);
  egal([...resultat.octets], [1, 2, 3]);
  egal(resultat.lisible, null);
});

test('dejaTelecharge ignore un .part non vide', () => {
  const part = { nom: 'doc.part', existe: true, taille: 8 };
  const absent = { nom: 'doc-8.pdf', existe: false, taille: 0 };
  egal(copieRetenue(absent, part), null);
  const lisible = { nom: 'doc-8.pdf', existe: true, taille: 8 };
  egal(copieRetenue(lisible, part), lisible);
  vrai(!String(copieRetenue(lisible, part).nom).endsWith('.part'));
});

test('Annuler efface et une erreur réseau garde le .part', () => {
  egal(effetAnnulation(true), 'effacer');
  egal(effetAnnulation(false), 'garder');
});

test('une plage demandée tient sur 1 Mio et la fiche n\'a pas d\'adresse', () => {
  egal(plageDemandee(0), 'bytes=0-1048575');
  egal(plageDemandee(1048576), 'bytes=1048576-2097151');
  const fiche = ficheReprise({ octets: 3, etag: '"v"' }, 10);
  egal(Object.keys(fiche).sort(), ['etag', 'octets', 'taille']);
  egal(fiche.taille, 10);
});
