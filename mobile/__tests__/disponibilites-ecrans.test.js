// Rôle : onglets Disponibilités et Reports de Mon service (MOB-23, lot 2) : liste avec raison et vœu, suppression confirmée et son 403, absence sur une période (motif, reçu), reports lus.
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
const AbsencePeriode = require('../src/app/service/absence').default;
const { fr, libelleCreneau } = require('../src/enseignant/service/textes');

const LUNDI = { id_creneau: 2, jour_semaine: 'lundi', heure_debut: '08:00:00', heure_fin: '10:00:00', variante: 'normale' };
const DECLARATIONS = [
  { id_disponibilite: 11, disponible: false, raison_indisponibilite: 'Jury externe', preference: 'neutre', date_debut: '2027-01-05', date_fin: '2027-01-05', creneau: LUNDI },
  { id_disponibilite: 12, disponible: true, raison_indisponibilite: null, preference: 'eviter', date_debut: '2027-01-05', date_fin: '2027-06-30', creneau: { ...LUNDI, id_creneau: 3, jour_semaine: 'mardi' } },
];
const NOM_LUNDI = libelleCreneau(LUNDI, fr, 'fr');
const REPORT = { id_demande: 31, statut_demande: 'refuse', motif_decision: 'Salle prise', nouvelle_date: '2027-01-12', date_seance_origine: '2027-01-05', affectation: { cours: { nom_cours: 'Module fictif' }, groupe: { nom_groupe: 'Groupe A' } } };

let refusSuppression = null;
let refusAbsence = null;
const serveur = () => {
  client.planner.mockImplementation((chemin, options = {}) => {
    if (chemin === '/services/mes-services') return Promise.resolve([]);
    if (chemin === '/enseignants/7/charge') return Promise.resolve(null);
    if (chemin === '/disponibilites/enseignant/7') return Promise.resolve(DECLARATIONS);
    if (chemin === '/demandes-report/enseignant/7') return Promise.resolve([REPORT]);
    if (chemin.startsWith('/disponibilites/') && options.method === 'DELETE') return refusSuppression ? Promise.reject(refusSuppression) : Promise.resolve({});
    if (chemin === '/imprevus/absences') return refusAbsence ? Promise.reject(refusAbsence) : Promise.resolve({ absence: {}, seances: [{}, {}] });
    return Promise.reject(Object.assign(new Error('inattendu'), { statut: 500 }));
  });
};
const appels = (chemin, methode) => client.planner.mock.calls.filter(([c, o]) => c === chemin && (o?.method ?? 'GET') === methode);
const appuyer = async (rendu, libelle) => { await act(async () => { bouton(rendu, libelle).props.onPress(); }); await act(async () => {}); };
const dernier = (rendu, libelle) => { const t = rendu.root.findAll((n) => typeof n.props.onPress === 'function' && n.props.accessibilityLabel === libelle); return t[t.length - 1]; };
const appuyerDernier = async (rendu, libelle) => { await act(async () => { dernier(rendu, libelle).props.onPress(); }); await act(async () => {}); };

beforeEach(() => {
  refusSuppression = null;
  refusAbsence = null;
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

test('l’écran dit qui lit le motif, et le refus de deux absences aux mêmes dates', async () => {
  refusAbsence = Object.assign(new Error('refus'), { statut: 400, code: 'ABSENCE_DEJA_DECLAREE' });
  const rendu = await monter(AbsencePeriode);
  expect(texteEcrit(rendu)).toContain(fr.absenceMotifAide);
  expect(texteEcrit(rendu)).toContain(fr.absenceDuree);
  const champ = rendu.root.findAll((n) => typeof n.props.onChangeText === 'function' && n.props.accessibilityLabel === fr.motif)[0];
  await act(async () => { champ.props.onChangeText('Déplacement'); });
  await appuyerDernier(rendu, fr.declarer);
  expect(Object.keys(appels('/imprevus/absences', 'POST')[0][1].body).sort()).toEqual(['date_debut', 'date_fin', 'motif']);
  expect(texteEcrit(rendu)).toContain(fr.absenceDejaDeclaree);
});
