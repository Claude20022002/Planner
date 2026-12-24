/**
 * Messages d'« Appliquer » (EDT-09 E3b) : un 422 nomme la séance comme sur sa carte et reprend la solution ;
 * un 409 liste chaque séance changée avec son auteur ou « autre traitement ». Réponses simulées du § 4 bis.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fr from '../../i18n/studioPlanification.fr.js';
import { issueDAppliquer, marquerSeancesChangees, nommerSeance } from './messagesAppliquer.js';

const t = (cle, vars = {}) => {
  const texte = cle.split('.').reduce((o, k) => o?.[k], fr);
  return String(texte ?? cle).replace(/{{(\w+)}}/g, (_, nom) => (vars[nom] == null ? '' : String(vars[nom])));
};

const jeu = {
  horaires: {},
  creneaux: [{ id_creneau: 1, heure_debut: '09:00', heure_fin: '10:30' }],
  seances: [
    {
      id_affectation: 12, id_cours: 5, date_seance: '2035-01-08', id_creneau: 1,
      heure_debut: '09:00', heure_fin: '10:30',
    },
    {
      id_affectation: 13, id_cours: 5, date_seance: '2035-01-09', id_creneau: 1,
      heure_debut: '09:00', heure_fin: '10:30',
    },
  ],
};
const libelles = { cours: { 5: { code: 'STU-ALG', nom: 'Algèbre linéaire' } } };
const contexte = { t, langue: 'fr', jeu, libelles };

test('nommerSeance : cours, jour et heure, sans l’identifiant', () => {
  const nom = nommerSeance({ id: 12, ...contexte });
  assert.match(nom, /STU-ALG · Algèbre linéaire/);
  assert.match(nom, /lundi 8 janvier/);
  assert.match(nom, /de 09:00 à 10:30/);
  assert.equal(nom.includes('12'), false);
});

test('422 lot_refuse : la solution et la séance nommée, pas son numéro', () => {
  const erreur = {
    status: 422,
    response: {
      data: {
        code: 'lot_refuse', carte: 'c-1', seance: 12,
        violations: [{ code: 'conflit_salle', ressource: 'STU-101', solution: 'Choisissez une autre salle.', forcable: false }],
      },
    },
  };
  const { message, idsAMarquer } = issueDAppliquer(erreur, contexte);
  assert.match(message, /Choisissez une autre salle/);
  assert.match(message, /STU-ALG · Algèbre linéaire/);
  assert.match(message, /lundi 8 janvier/);
  assert.match(message, /de 09:00 à 10:30/);
  assert.equal(message.includes('séance 12'), false);
  assert.equal(message.includes('Carte'), false);
  assert.deepEqual(idsAMarquer, []);
});

test('422 type_pas_encore_pris_en_charge : un message à part', () => {
  const erreur = {
    status: 422,
    response: { data: { code: 'type_pas_encore_pris_en_charge', carte: 'c-1' } },
  };
  const { message } = issueDAppliquer(erreur, contexte);
  assert.equal(message, fr.appliquer.typePasEncore);
  assert.equal(message.includes('c-1'), false);
});

test('409 : chaque séance nommée, avec son auteur ou un autre traitement', () => {
  const erreur = {
    status: 409,
    response: {
      data: {
        code: 'version_changee',
        seances: [
          { id: 12, modifiee_le: '2035-01-02T00:00:00.000Z', modifiee_par: 'Samir Studio' },
          { id: 13, modifiee_le: '2035-01-02T00:00:00.000Z', modifiee_par: null },
        ],
      },
    },
  };
  const { message, idsAMarquer } = issueDAppliquer(erreur, contexte);
  assert.match(message, /STU-ALG · Algèbre linéaire, lundi 8 janvier, de 09:00 à 10:30, modifiée par Samir Studio/);
  assert.match(message, /mardi 9 janvier/);
  assert.match(message, /autre traitement/);
  assert.equal(message.includes('Séances modifiées : 2'), false);
  assert.deepEqual(idsAMarquer, [12, 13]);
});

test('409 : la carte en cause reçoit la marque seance_changee', () => {
  const lot = { cartes: [{ id: 'c-1', seance: { id: 12 } }, { id: 'c-2', seance: { id: 99 } }] };
  const suivant = marquerSeancesChangees(lot, [12]);
  assert.equal(suivant.cartes[0].marque, 'seance_changee');
  assert.equal(suivant.cartes[1].marque, undefined);
});
