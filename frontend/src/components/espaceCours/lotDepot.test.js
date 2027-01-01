/**
 * Lot de dépôt de supports (COU-21) : ordre, refus isolé, pause, réponse perdue, reprise, arrêt,
 * brouillon avec un serveur plus ancien. Lancé par `npm run test:unit`.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  ETATS,
  abandonnerRestants,
  assurerBrouillon,
  bilanDe,
  creerLot,
  executerLot,
  fichiersAReprendre,
  lotEnSuspens,
  preparerReprise,
} from './lotDepot.js';

const fichier = (nom, taille = 12) => ({ name: nom, size: taille, lastModified: 1 });

const lotDe = (noms, plus = {}) =>
  creerLot({ fichiers: noms.map((n) => fichier(n)), idCours: 1, idGroupe: 2, titreSection: 'Général', ...plus });

test('les fichiers partent un par un, dans l\'ordre du choix', async () => {
  const ordre = [];
  const lot = lotDe(['a.pdf', 'b.pdf', 'c.pdf'], { idSection: 9 });
  await executerLot(lot, {
    deposer: async (ligne) => {
      ordre.push(ligne.nom);
      return { id_support: ordre.length, id_section: 9, visible: true };
    },
    masquer: async () => ({}),
  });
  assert.deepEqual(ordre, ['a.pdf', 'b.pdf', 'c.pdf']);
  assert.equal(lot.etat, 'termine');
  assert.equal(bilanDe(lot).publies.length, 3);
});

test('un fichier refusé n\'arrête pas les autres', async () => {
  const lot = lotDe(['gros.pdf', 'ok.pdf'], { idSection: 4 });
  await executerLot(lot, {
    deposer: async (ligne) => {
      if (ligne.nom === 'gros.pdf') throw Object.assign(new Error('Type refusé'), { status: 400 });
      return { id_support: 2, id_section: 4, visible: true };
    },
    masquer: async () => ({}),
  });
  assert.equal(lot.lignes[0].etat, ETATS.REFUSE);
  assert.equal(lot.lignes[0].raison, 'Type refusé');
  assert.equal(lot.lignes[1].etat, ETATS.PUBLIE);
  assert.equal(lot.etat, 'termine');
});

test('un fichier trop gros est refusé sans envoi, les suivants partent', async () => {
  const envoyes = [];
  const lot = creerLot({
    fichiers: [fichier('lourd.pdf', 21 * 1024 * 1024), fichier('leger.pdf')],
    idSection: 4,
    idCours: 1,
    idGroupe: 2,
  });
  await executerLot(lot, {
    deposer: async (ligne) => {
      envoyes.push(ligne.nom);
      return { id_support: 1, id_section: 4, visible: true };
    },
    masquer: async () => ({}),
  });
  assert.deepEqual(envoyes, ['leger.pdf']);
  assert.equal(lot.lignes[0].raison, 'tropGros');
  assert.equal(lot.lignes[1].etat, ETATS.PUBLIE);
});

test('la limite horaire met le lot en pause, le fichier reste à reprendre', async () => {
  const lot = lotDe(['a.pdf', 'b.pdf'], { idSection: 4 });
  await executerLot(lot, {
    deposer: async (ligne) => {
      if (ligne.nom === 'b.pdf') throw Object.assign(new Error('Trop de dépôts'), { status: 429 });
      return { id_support: 1, id_section: 4, visible: true };
    },
    masquer: async () => ({}),
  });
  assert.equal(lot.etat, 'pause');
  assert.equal(lot.pause, 'quota');
  assert.equal(lot.lignes[1].etat, ETATS.ATTENTE);
  assert.deepEqual(fichiersAReprendre(lot).map((l) => l.nom), ['b.pdf']);
  // Un nouveau choix effacerait b.pdf : il attend la reprise ou l'abandon
  assert.equal(lotEnSuspens(lot), true);
  const abandonne = abandonnerRestants(lot);
  assert.equal(lotEnSuspens(abandonne), false);
  assert.deepEqual(abandonne.lignes.map((l) => [l.nom, l.etat]), [['a.pdf', ETATS.PUBLIE]]);
  assert.equal(lotEnSuspens(null), false);
});

test('le réseau coupé met le lot en pause', async () => {
  const lot = lotDe(['a.pdf', 'b.pdf'], { idSection: 4 });
  await executerLot(lot, {
    deposer: async () => ({ id_support: 1, id_section: 4, visible: true }),
    masquer: async () => ({}),
    enLigne: () => false,
  });
  assert.equal(lot.etat, 'pause');
  assert.equal(lot.pause, 'reseau');
  assert.equal(lot.lignes[0].etat, ETATS.ATTENTE);
});

test('une réponse perdue marque le fichier à vérifier, jamais renvoyé tout seul', async () => {
  const lot = lotDe(['a.pdf', 'b.pdf'], { idSection: 4 });
  await executerLot(lot, {
    deposer: async (ligne) => {
      if (ligne.nom === 'a.pdf') throw Object.assign(new Error('Connexion interrompue'), { reseau: true });
      return { id_support: 2, id_section: 4, visible: true };
    },
    masquer: async () => ({}),
  });
  assert.equal(lot.lignes[0].etat, ETATS.A_VERIFIER);
  assert.equal(lot.lignes[1].etat, ETATS.ATTENTE);
  assert.equal(lot.pause, 'reseau');
  assert.deepEqual(fichiersAReprendre(lot).map((l) => l.nom), ['b.pdf']);
});

test('reprendre relance seulement les fichiers sans écriture possible', async () => {
  const envoyes = [];
  const lot = lotDe(['a.pdf', 'b.pdf', 'c.pdf'], { idSection: 4 });
  await executerLot(lot, {
    deposer: async (ligne) => {
      envoyes.push(ligne.nom);
      if (ligne.nom === 'b.pdf') throw Object.assign(new Error('Trop de dépôts'), { status: 429 });
      return { id_support: 1, id_section: 4, visible: true };
    },
    masquer: async () => ({}),
  });
  preparerReprise(lot);
  await executerLot(lot, {
    deposer: async (ligne) => {
      envoyes.push(`reprise:${ligne.nom}`);
      return { id_support: 3, id_section: 4, visible: true };
    },
    masquer: async () => ({}),
  });
  assert.deepEqual(envoyes, ['a.pdf', 'b.pdf', 'reprise:b.pdf', 'reprise:c.pdf']);
  assert.equal(lot.etat, 'termine');
});

test('arrêter marque le fichier en cours à vérifier et met le lot en pause', async () => {
  const lot = lotDe(['a.pdf', 'b.pdf'], { idSection: 4 });
  const ctrl = new AbortController();
  await executerLot(lot, {
    deposer: async (ligne) => {
      if (ligne.nom === 'a.pdf') {
        ctrl.abort();
        throw Object.assign(new Error('arrete'), { name: 'AbortError' });
      }
      return { id_support: 2, id_section: 4, visible: true };
    },
    masquer: async () => ({}),
    signal: ctrl.signal,
  });
  assert.equal(lot.lignes[0].etat, ETATS.A_VERIFIER);
  assert.equal(lot.lignes[1].etat, ETATS.ATTENTE);
  assert.equal(lot.pause, 'arret');
  assert.deepEqual(fichiersAReprendre(lot).map((l) => l.nom), ['b.pdf']);
});

test('classe vide : le premier dépôt fixe la section des suivants', async () => {
  const cibles = [];
  const lot = lotDe(['a.pdf', 'b.pdf']);
  await executerLot(lot, {
    deposer: async (_ligne, { cible }) => {
      cibles.push(cible);
      return { id_support: cibles.length, id_section: 17, visible: true };
    },
    masquer: async () => ({}),
  });
  assert.deepEqual(cibles[0], { idCours: 1, idGroupe: 2 });
  assert.deepEqual(cibles[1], { idSection: 17 });
  assert.equal(lot.idSection, 17);
});

test('brouillon : un serveur plus ancien rend visible, le client masque aussitôt', async () => {
  const masques = [];
  const lot = lotDe(['a.pdf'], { idSection: 4, brouillon: true });
  await executerLot(lot, {
    deposer: async () => ({ id_support: 8, id_section: 4, visible: true }),
    masquer: async (id) => {
      masques.push(id);
      return { id_support: 8, visible: false };
    },
  });
  assert.deepEqual(masques, [8]);
  assert.equal(lot.lignes[0].etat, ETATS.BROUILLON);
  assert.equal(lot.lignes[0].ancienServeur, true);
});

test('brouillon : si le masquage échoue, le fichier est à vérifier', async () => {
  const suite = await assurerBrouillon(
    { id_support: 8, visible: true },
    { brouillon: true, masquer: async () => { throw new Error('refus'); } },
  );
  assert.equal(suite.masque, false);
  const lot = lotDe(['a.pdf'], { idSection: 4, brouillon: true });
  await executerLot(lot, {
    deposer: async () => ({ id_support: 8, id_section: 4, visible: true }),
    masquer: async () => { throw new Error('refus'); },
  });
  assert.equal(lot.lignes[0].etat, ETATS.A_VERIFIER);
  assert.equal(lot.lignes[0].raison, 'masqueEchoue');
});

test('un 503 laisse le fichier en attente, un 502 le marque à vérifier', async () => {
  const stockage = lotDe(['a.pdf', 'b.pdf'], { idSection: 4 });
  await executerLot(stockage, {
    deposer: async () => {
      throw Object.assign(new Error('Le stockage des fichiers n\'est pas encore configuré sur ce serveur'), { status: 503 });
    },
    masquer: async () => ({}),
  });
  assert.equal(stockage.etat, 'pause');
  assert.equal(stockage.pause, 'stockage');
  assert.equal(stockage.messagePause, 'Le stockage des fichiers n\'est pas encore configuré sur ce serveur');
  assert.equal(stockage.lignes[0].etat, ETATS.ATTENTE);
  assert.deepEqual(fichiersAReprendre(stockage).map((l) => l.nom), ['a.pdf', 'b.pdf']);

  const serveur = lotDe(['a.pdf', 'b.pdf'], { idSection: 4 });
  await executerLot(serveur, {
    deposer: async () => {
      throw Object.assign(new Error('Stockage injoignable'), { status: 502 });
    },
    masquer: async () => ({}),
  });
  assert.equal(serveur.etat, 'pause');
  assert.equal(serveur.pause, 'serveur');
  assert.equal(serveur.lignes[0].etat, ETATS.A_VERIFIER);
  assert.equal(serveur.lignes[1].etat, ETATS.ATTENTE);
});

test('un 408 laisse le fichier en attente et montre le message du serveur', async () => {
  const lot = lotDe(['a.pdf', 'b.pdf'], { idSection: 4 });
  await executerLot(lot, {
    deposer: async () => {
      throw Object.assign(new Error('L\'envoi du support s\'est interrompu. Réessayez quand la connexion est stable.'), {
        status: 408,
        code: 'DELAI_LECTURE_DEPOT',
      });
    },
    masquer: async () => ({}),
  });
  assert.equal(lot.etat, 'pause');
  assert.equal(lot.pause, 'delai');
  assert.equal(lot.messagePause, 'L\'envoi du support s\'est interrompu. Réessayez quand la connexion est stable.');
  assert.equal(lot.lignes[0].etat, ETATS.ATTENTE);
  assert.deepEqual(fichiersAReprendre(lot).map((l) => l.nom), ['a.pdf', 'b.pdf']);
});

test('un 429 de dépôts en cours garde le message du serveur, sans la limite de l\'heure', async () => {
  const lot = lotDe(['a.pdf', 'b.pdf'], { idSection: 4 });
  await executerLot(lot, {
    deposer: async () => {
      throw Object.assign(new Error('Trop de dépôts en cours sur le serveur : réessayez dans une minute.'), {
        status: 429,
        code: 'DEPOTS_EN_COURS',
      });
    },
    masquer: async () => ({}),
  });
  assert.equal(lot.etat, 'pause');
  assert.equal(lot.pause, 'occupe');
  assert.equal(lot.messagePause, 'Trop de dépôts en cours sur le serveur : réessayez dans une minute.');
  assert.equal(lot.lignes[0].etat, ETATS.ATTENTE);

  const horaire = lotDe(['c.pdf'], { idSection: 4 });
  await executerLot(horaire, {
    deposer: async () => {
      throw Object.assign(new Error('Trop de dépôts'), { status: 429 });
    },
    masquer: async () => ({}),
  });
  assert.equal(horaire.pause, 'quota');
});

test('un arrêt entre deux fichiers laisse le suivant en attente', async () => {
  const lot = lotDe(['a.pdf', 'b.pdf'], { idSection: 4 });
  const ctrl = new AbortController();
  await executerLot(lot, {
    deposer: async (ligne) => {
      if (ligne.nom === 'a.pdf') ctrl.abort();
      return { id_support: 1, id_section: 4, visible: true };
    },
    masquer: async () => ({}),
    signal: ctrl.signal,
  });
  assert.equal(lot.lignes[0].etat, ETATS.PUBLIE);
  assert.equal(lot.lignes[1].etat, ETATS.ATTENTE);
  assert.equal(lot.pause, 'arret');
  assert.deepEqual(fichiersAReprendre(lot).map((l) => l.nom), ['b.pdf']);
});

test('brouillon déjà invisible : aucun masquage', async () => {
  let appels = 0;
  const suite = await assurerBrouillon(
    { id_support: 3, visible: false },
    { brouillon: true, masquer: async () => { appels += 1; } },
  );
  assert.equal(suite.masque, true);
  assert.equal(appels, 0);
});
