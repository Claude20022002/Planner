// Rôle : onglets Disponibilités et Reports de Mon service (MOB-23, lot 2) : liste avec raison et vœu, suppression confirmée et son 403, nouvelle déclaration (contrôles du site, corps envoyé), absence sur une période (motif, reçu), reports lus.
import { bouton, doublerEcrans, texteEcrit } from '../aides-test/ecrans';

let session = { utilisateur: { id_user: 7, statut: 'vacataire' }, role: 'enseignant' };
const routeur = {};
const parametres = { partie: 'disponibilites' };
jest.mock('../src/verre/Feuille', () => require('../aides-test/feuille'));
jest.doMock('../src/auth/AuthContext', () => ({ useAuth: () => session }));
jest.doMock('../src/api/client', () => ({ planner: jest.fn() }));
const { act, monter } = doublerEcrans(jest, { routeur, parametres });

const client = require('../src/api/client');
const MonService = require('../src/app/service/index').default;
const NouvelleDeclaration = require('../src/app/service/disponibilite').default;
const AbsencePeriode = require('../src/app/service/absence').default;
const { fr, libelleCreneau } = require('../src/enseignant/service/textes');
const { deA } = require('../src/quand');

const LUNDI = { id_creneau: 2, jour_semaine: 'lundi', heure_debut: '08:00:00', heure_fin: '10:00:00', variante: 'normale' };
const DECLARATIONS = [
  { id_disponibilite: 11, disponible: false, raison_indisponibilite: 'Jury externe', preference: 'neutre', date_debut: '2027-01-05', date_fin: '2027-01-05', creneau: LUNDI },
  { id_disponibilite: 12, disponible: true, raison_indisponibilite: null, preference: 'eviter', date_debut: '2027-01-05', date_fin: '2027-06-30', creneau: { ...LUNDI, id_creneau: 3, jour_semaine: 'mardi' } },
];
const MARDI = { id_creneau: 4, jour_semaine: 'mardi', heure_debut: '14:00:00', heure_fin: '16:00:00', variante: 'normale' };
const NOM_LUNDI = libelleCreneau(LUNDI, fr, 'fr');
const REPORT = { id_demande: 31, statut_demande: 'refuse', motif_decision: 'Salle prise', nouvelle_date: '2027-01-12', date_seance_origine: '2027-01-05', affectation: { cours: { nom_cours: 'Module fictif' }, groupe: { nom_groupe: 'Groupe A' } } };

let refusSuppression = null;
const serveur = () => {
  client.planner.mockImplementation((chemin, options = {}) => {
    if (chemin === '/services/mes-services') return Promise.resolve([]);
    if (chemin === '/enseignants/7/charge') return Promise.resolve(null);
    if (chemin === '/disponibilites/enseignant/7') return Promise.resolve(DECLARATIONS);
    if (chemin === '/demandes-report/enseignant/7') return Promise.resolve([REPORT]);
    if (chemin.startsWith('/disponibilites/') && options.method === 'DELETE') return refusSuppression ? Promise.reject(refusSuppression) : Promise.resolve({});
    if (chemin.startsWith('/creneaux')) return Promise.resolve({ data: [LUNDI, MARDI], pagination: { hasNext: false } });
    if (chemin === '/calendrier/annees') return Promise.resolve([{ active: true, periodes: [{ date_debut: '2027-01-05', date_fin: '2027-06-30' }] }]);
    if (chemin === '/disponibilites' && options.method === 'POST') return Promise.resolve({ id_disponibilite: 13 });
    if (chemin === '/imprevus/absences') return Promise.resolve({ absence: {}, seances: [{}, {}] });
    return Promise.reject(Object.assign(new Error('inattendu'), { statut: 500 }));
  });
};
const appels = (chemin, methode) => client.planner.mock.calls.filter(([c, o]) => c === chemin && (o?.method ?? 'GET') === methode);
const appuyer = async (rendu, libelle) => { await act(async () => { bouton(rendu, libelle).props.onPress(); }); await act(async () => {}); };
const dernier = (rendu, libelle) => { const t = rendu.root.findAll((n) => typeof n.props.onPress === 'function' && n.props.accessibilityLabel === libelle); return t[t.length - 1]; };
const appuyerDernier = async (rendu, libelle) => { await act(async () => { dernier(rendu, libelle).props.onPress(); }); await act(async () => {}); };

beforeEach(() => {
  refusSuppression = null;
  client.planner.mockReset();
  serveur();
  routeur.back.mockClear?.();
  routeur.push.mockClear?.();
});

test('les déclarations montrent le statut, la raison et le vœu', async () => {
  const rendu = await monter(MonService);
  const texte = texteEcrit(rendu);
  expect(texte).toContain(fr.introVacataire);
  expect(texte).toContain(NOM_LUNDI);
  expect(texte).toContain('Jury externe');
  expect(texte).toContain(fr.voeux.eviter);
});

test('supprimer passe par la confirmation, puis appelle la route du site', async () => {
  const rendu = await monter(MonService);
  await appuyer(rendu, fr.supprimerQuoi(NOM_LUNDI));
  expect(appels('/disponibilites/11', 'DELETE')).toHaveLength(0);
  expect(texteEcrit(rendu)).toContain(fr.confirmerSuppression(NOM_LUNDI));
  await appuyerDernier(rendu, fr.supprimer);
  expect(appels('/disponibilites/11', 'DELETE')).toHaveLength(1);
  expect(texteEcrit(rendu)).toContain(fr.supprimee);
});

test('le 403 de la suppression s’affiche dans la confirmation', async () => {
  refusSuppression = Object.assign(new Error('Accès interdit'), { statut: 403 });
  const rendu = await monter(MonService);
  await appuyer(rendu, fr.supprimerQuoi(NOM_LUNDI));
  await appuyerDernier(rendu, fr.supprimer);
  expect(texteEcrit(rendu)).toContain(fr.refuse403);
});

test('l’onglet Reports lit les demandes, état et raison du refus', async () => {
  const rendu = await monter(MonService);
  await appuyer(rendu, fr.parties.reports);
  const texte = texteEcrit(rendu);
  expect(texte).toContain('Module fictif, Groupe A');
  expect(texte).toContain(fr.etatsReport.refuse);
  expect(texte).toContain(fr.raisonRefus('Salle prise'));
});

// Chef, essai iPhone du 27 déc. : l'absence touche les séances, elle est dans Reports, même sans demande
test('« Déclarer une absence » est dans Reports, plus dans Disponibilités', async () => {
  const rendu = await monter(MonService);
  expect(bouton(rendu, fr.declarerAbsence)).toBeUndefined();
  await appuyer(rendu, fr.parties.reports);
  await appuyer(rendu, fr.declarerAbsence);
  expect(routeur.push).toHaveBeenCalledWith('/service/absence');
  const { default: PartieReports } = require('../src/enseignant/service/PartieReports');
  const vide = await monter(PartieReports, { demandes: [], tx: fr, langue: 'fr', onAbsence: () => {} });
  expect(texteEcrit(vide)).toContain(fr.videReports);
  expect(bouton(vide, fr.declarerAbsence)).toBeDefined();
});

test('une nouvelle déclaration : le jour, puis ses heures seulement, puis le corps du site', async () => {
  const rendu = await monter(NouvelleDeclaration);
  await appuyerDernier(rendu, fr.enregistrer);
  expect(appels('/disponibilites', 'POST')).toHaveLength(0);
  expect(texteEcrit(rendu)).toContain(fr.jourRequis);
  const huit = deA('08:00', '10:00', 'fr', { majuscule: true });
  const quatorze = deA('14:00', '16:00', 'fr', { majuscule: true });
  const champListe = (debut) => rendu.root.findAll((n) => typeof n.props.onPress === 'function' && String(n.props.accessibilityLabel).startsWith(`${debut}, `))[0];
  const ouvrirListe = async (debut) => { await act(async () => { champListe(debut).props.onPress(); }); };
  expect(champListe(fr.heure).props.disabled).toBe(true);
  expect(texteEcrit(rendu)).toContain(fr.jourAvant);

  await ouvrirListe(fr.jour);
  await appuyerDernier(rendu, fr.jours.mardi);
  await ouvrirListe(fr.heure);
  expect(bouton(rendu, huit)).toBeUndefined();
  await appuyerDernier(rendu, quatorze);
  // Un autre jour : l'heure de l'ancien jour ne part pas
  await ouvrirListe(fr.jour);
  await appuyerDernier(rendu, fr.jours.lundi);
  await appuyerDernier(rendu, fr.enregistrer);
  expect(appels('/disponibilites', 'POST')).toHaveLength(0);
  expect(texteEcrit(rendu)).toContain(fr.heureRequise);
  await ouvrirListe(fr.heure);
  await appuyerDernier(rendu, huit);
  await ouvrirListe(fr.voeu);
  await appuyerDernier(rendu, fr.voeux.prefere);
  await appuyerDernier(rendu, fr.enregistrer);
  expect(appels('/disponibilites', 'POST')).toEqual([['/disponibilites', {
    method: 'POST',
    body: { id_creneau: 2, date_debut: '2027-01-05', date_fin: '2027-06-30', disponible: true, preference: 'prefere', raison_indisponibilite: null },
  }]]);
  expect(routeur.back).toHaveBeenCalled();
});

test('l’absence exige un motif, puis dit le nombre de séances touchées', async () => {
  const rendu = await monter(AbsencePeriode);
  await appuyerDernier(rendu, fr.declarer);
  expect(appels('/imprevus/absences', 'POST')).toHaveLength(0);
  expect(texteEcrit(rendu)).toContain(fr.motifRequis);
  const champ = rendu.root.findAll((n) => typeof n.props.onChangeText === 'function' && n.props.accessibilityLabel === fr.motif)[0];
  await act(async () => { champ.props.onChangeText(' Maladie '); });
  await appuyerDernier(rendu, fr.declarer);
  const [[, options]] = appels('/imprevus/absences', 'POST');
  expect(options.body.motif).toBe('Maladie');
  expect(texteEcrit(rendu)).toContain(fr.absenceEnregistree(2));
});
