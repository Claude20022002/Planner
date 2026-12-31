/** Lectures du cours de l'étudiant (COU-16, lot 3) : une panne partielle garde le reste, une partie fermée est absente. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { lireCours, lireListe, lireMesDevoirs, lireQuestionnaires, lireSondages, parcourirEspaces } from './lectures.js';

const refus = (status) => Object.assign(new Error('refus'), { status });
const cours = { id_cours: 1, classes: [{ id_groupe: 10 }, { id_groupe: 11 }] };
const api = (plus = {}) => ({
  mesCours: async () => [{ id_cours: 1, id_groupe: 10, nom_cours: 'Bases', nom_groupe: 'A' }],
  espace: async (c, g) => ({ classe: { id_groupe: g, nom_groupe: `G${g}` }, sections: [{ id_section: g, supports: [] }] }),
  enseignants: async () => [{ id_user: 5 }],
  annonces: async () => ({ annonces: [{ id: 1 }] }),
  projets: async () => ({ projets: [{ id_projet: 3, rattachement: { id_cours: 1 } }, { id_projet: 4, rattachement: { id_cours: 2 } }] }),
  devoirs: async () => ({ data: [{ id: 1, module: { id_cours: 1, nom: 'Bases' } }, { id: 2, module: { id_cours: 2, nom: 'Autre' } }] }),
  sondages: async (c, g) => ({ actif: true, sondages: [{ id_sondage: g }] }),
  ...plus,
});

test('un cours réunit ses classes et ne garde que ses devoirs et ses projets', async () => {
  const lu = await lireCours(api(), cours);
  assert.deepEqual(lu.espaces.map((e) => e.classe.nom_groupe), ['G10', 'G11']);
  assert.deepEqual([lu.devoirs.map((d) => d.id), lu.projets.map((p) => p.id_projet), lu.partiel], [[1], [3], false]);
});

test('une lecture en échec garde la précédente et le dit ; les autres parties s’affichent', async () => {
  const avant = await lireCours(api(), cours);
  const lu = await lireCours(api({ annonces: async () => { throw refus(500); }, devoirs: async () => { throw refus(500); } }), cours, avant);
  assert.equal(lu.partiel, true);
  assert.deepEqual([lu.annonces.length, lu.devoirs.length, lu.enseignants.length], [1, 1, 1]);
  assert.deepEqual((await lireCours(api({ annonces: async () => { throw new Error('réseau'); } }), cours)).annonces, []);
});

test('une partie fermée par l’école est absente, sans message', async () => {
  const lu = await lireCours(api({ projets: async () => { throw refus(403); }, devoirs: async () => { throw refus(503); } }), cours);
  assert.deepEqual([lu.projets, lu.devoirs, lu.partiel], [[], [], false]);
  assert.deepEqual(await lireMesDevoirs(api({ devoirs: async () => { throw refus(404); } })), { actif: false, devoirs: [], echec: false });
});

test('aucune classe lisible : le refus remonte, la panne avant la fermeture', async () => {
  await assert.rejects(lireCours(api({ espace: async () => { throw refus(404); } }), cours), { status: 404 });
  await assert.rejects(lireCours(api({ espace: async (c, g) => { throw refus(g === 10 ? 404 : 500); } }), cours), { status: 500 });
  const une = await lireCours(api({ espace: async (c, g) => { if (g === 10) throw refus(404); return { classe: { id_groupe: g }, sections: [] }; } }), cours);
  assert.deepEqual([une.espaces.length, une.partiel], [1, false]);
});

test('« Mes cours » s’affiche même si les devoirs ne se lisent pas, et échoue si les cours manquent', async () => {
  const { cours: liste, aFaire } = await lireListe(api({ devoirs: async () => { throw refus(500); } }));
  assert.deepEqual([liste.length, aFaire], [1, { actif: true, devoirs: null, echec: true }]);
  await assert.rejects(lireListe(api({ mesCours: async () => { throw refus(500); } })));
});

test('les sondages éteints ou illisibles sont absents', async () => {
  const lus = await lireSondages(api({ sondages: async (c, g) => { if (g === 10) throw refus(500); return { actif: true, sondages: [{ id_sondage: g }] }; } }), cours);
  assert.deepEqual(lus.map((s) => s.id_sondage), [11]);
  assert.deepEqual(await lireSondages(api({ sondages: async () => ({ actif: false, sondages: [{}] }) }), cours), []);
});

test('les questionnaires du cours se lisent pour ce cours ; éteints ou illisibles, ils sont absents', async () => {
  const demandes = [];
  const lus = await lireQuestionnaires(api({ questionnaires: async (c) => { demandes.push(c); return { questionnaires: [{ id_session: 7 }] }; } }), cours);
  assert.deepEqual([lus.map((q) => q.id_session), demandes], [[7], [1]]);
  for (const reponse of [async () => { throw refus(500); }, async () => null]) assert.deepEqual(await lireQuestionnaires(api({ questionnaires: reponse }), cours), []);
});

test('le parcours des espaces rend chaque cours lisible et saute les autres, trois à la fois au plus', async () => {
  const vus = [];
  let ouverts = 0;
  let maximum = 0;
  const liste = [1, 2, 3, 4, 5].map((id_cours) => ({ id_cours, classes: [{ id_groupe: 1 }] }));
  await parcourirEspaces(api({
    espace: async (c) => {
      ouverts += 1;
      maximum = Math.max(maximum, ouverts);
      await new Promise((r) => setTimeout(r, 2));
      ouverts -= 1;
      if (c === 3) throw refus(500);
      return { classe: {}, sections: [] };
    },
  }), liste, (id) => vus.push(id));
  assert.deepEqual(vus.sort(), [1, 2, 4, 5]);
  assert.equal(maximum, 3);
});
