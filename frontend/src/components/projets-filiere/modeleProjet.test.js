// Régressions du formulaire VSC-15, dont le refus temporaire du référentiel enseignants.
import test from 'node:test';
import assert from 'node:assert/strict';
import { champsProjet, chargerEncadrants, corpsProjet, dateCivile, nomEncadrant, purgePrevue, validerProjet } from './modeleProjet.js';
import { filieresDeCreation, porteeDirecte } from './accesProjets.js';
import fr from '../../i18n/projetsFiliere.fr.js';
import en from '../../i18n/projetsFiliere.en.js';
import ar from '../../i18n/projetsFiliere.ar.js';

const refus403 = Object.assign(new Error('Accès interdit'), { status: 403 });
const projet = {
  titre: 'Projet fictif', description: 'Construire un prototype.',
  rattachement: { id_cours: 2, nom_cours: 'Atelier' },
  gestion: { id_filiere: 3, id_annee: 4, id_encadrant_principal: 5, groupes: [6], garder: false },
  encadrant_principal: { nom: 'Exemple', prenom: 'Camille' },
  jalons: [{ id_jalon: 7, titre: 'Prototype', description: '', date_jalon: '2027-01-01' }],
};

test('un 403 rend le choix non modifiable et permet d’enregistrer en préservant l’encadrant', async () => {
  let appels = 0;
  const encadrants = await chargerEncadrants(async () => { appels += 1; throw refus403; });
  assert.equal(appels, 1);
  assert.equal(encadrants.modifiable, false);
  assert.equal(nomEncadrant(projet.encadrant_principal), 'Camille Exemple');
  const champs = { ...champsProjet(projet), titre: 'Projet fictif corrigé' };
  const corps = corpsProjet(champs, false, encadrants.modifiable);
  assert.equal(corps.titre, 'Projet fictif corrigé');
  assert.deepEqual(corps.groupes, [6]);
  assert.equal('id_encadrant_principal' in corps, false);
  assert.equal('id_encadrant_principal' in corpsProjet(champs, true, encadrants.modifiable), false);
  const enregistrer = (patch) => ({ ...projet.gestion, ...patch });
  assert.equal(enregistrer(corps).id_encadrant_principal, 5);
});

test('un encadrant peut être choisi ou détaché quand le référentiel est disponible', async () => {
  const actif = { id_user: 5, user: { actif: true } };
  const inactif = { id_user: 8, user: { actif: false } };
  const encadrants = await chargerEncadrants(async () => [actif, inactif]);
  assert.deepEqual(encadrants, { modifiable: true, enseignants: [actif] });
  assert.equal(corpsProjet(champsProjet(projet), false, encadrants.modifiable).id_encadrant_principal, 5);
  assert.equal(corpsProjet({ ...champsProjet(projet), id_encadrant_principal: '' }, false, true).id_encadrant_principal, null);
  await assert.rejects(() => chargerEncadrants(async () => { throw new Error('Indisponible'); }), /Indisponible/);
});

test('la modification fixe la filière et l’année et efface l’ancien rattachement', () => {
  const champs = { ...champsProjet(projet), type: 'annuel', nom_projet_annuel: 'Atelier fictif' };
  const corps = corpsProjet(champs, false, true);
  assert.equal(corps.id_cours, null);
  assert.equal(corps.nom_projet_annuel, 'Atelier fictif');
  assert.equal('id_filiere' in corps, false);
  assert.equal('id_annee' in corps, false);
  assert.equal('id_jalon' in corps.jalons[0], false);
});

test('la purge et l’affichage utilisent le jour civil du dernier jalon', () => {
  const jalons = [{ date_jalon: '2028-02-29' }, { date_jalon: '2027-12-31' }];
  assert.equal(purgePrevue(false, jalons), '2028-05-29');
  assert.equal(purgePrevue(true, jalons), null);
  assert.equal(purgePrevue(false, []), null);
  assert.equal(dateCivile('2028-02-29', 'fr'), '29 février 2028');
});

test('les jalons situés hors de l’année sont signalés sans modifier les champs', () => {
  const champs = champsProjet(projet);
  const validation = validerProjet(champs, { date_debut: '2027-01-02', date_fin: '2027-12-31' }, false);
  assert.equal(validation.valide, false);
  assert.equal(validation.jalonsInvalides[7].date_jalon, 'dateHorsAnnee');
  assert.equal(champs.jalons[0].date_jalon, '2027-01-01');
});

test('seules les portées de planification qui couvrent une filière ouvrent la création', () => {
  const user = { droits: ['planning.ecrire'], responsabilites: [1], portees: [
    { role: 'resp_planification', type: 'cycle', cycle: 'master' },
    { role: 'resp_planification', type: 'filiere_niveau', id_filiere: 2 },
    { role: 'resp_pedagogique', type: 'filiere', id_filiere: 2 },
  ] };
  const filieres = [{ id_filiere: 1 }, { id_filiere: 2 }, { id_filiere: 3, cycle: 'master' }];
  assert.deepEqual(filieresDeCreation(user, filieres), [filieres[0], filieres[2]]);
  assert.equal(porteeDirecte({ ...user, responsabilites: [] }), false);
});

test('les trois langues couvrent toutes les clés de l’écran', () => {
  assert.deepEqual(Object.keys(en), Object.keys(fr));
  assert.deepEqual(Object.keys(ar), Object.keys(fr));
});
