// Rôle : stages encadrés de l'enseignant (MOB-23, lot 3) : liste réduite aux stages dont il est le référent, fiche, refus du serveur, et ce qui ne sort jamais (jeton et coordonnées du tuteur, motif d'absence). Données fictives.
import { doublerEcrans, texteEcrit } from '../aides-test/ecrans';

const routeur = {};
const parametres = {};
const mockCompte = { utilisateur: null };
const mockEcrits = [];
const mockEffacer = jest.fn();
jest.doMock('../src/auth/AuthContext', () => ({ useAuth: () => ({ etat: 'connecte', utilisateur: mockCompte.utilisateur }) }));
jest.doMock('../src/api/client', () => ({ planner: jest.fn(), entetesAuthentifies: () => ({}), renouvelerJetons: jest.fn() }));
jest.doMock('expo-secure-store', () => ({ getItemAsync: jest.fn(async () => null), setItemAsync: jest.fn(async (...a) => { mockEcrits.push(a); }), deleteItemAsync: jest.fn() }));
jest.doMock('expo-file-system', () => {
  class Noeud {
    constructor(...parties) { this.uri = parties.map((p) => p?.uri ?? p).join('/'); this.exists = false; }
    create() {}
    list() { return []; }
    async write(contenu) { mockEcrits.push([this.uri, contenu]); }
    writeSync(contenu) { mockEcrits.push([this.uri, contenu]); }
  }
  return { File: Noeud, Directory: Noeud, Paths: { cache: { uri: 'cache' }, document: { uri: 'documents' } } };
});
const { act, monter } = doublerEcrans(jest, { routeur, parametres });
const fichiers = require('../src/enseignant/stages/fichiers');
jest.spyOn(fichiers, 'effacerCopiesStage').mockImplementation(mockEffacer);

const AsyncStorage = require('@react-native-async-storage/async-storage');
const i18n = require('../src/i18n').default;
const { fr, en } = require('../src/enseignant/stages/textes');
// Fondus par i18n.js quand la tuile est branchée ; posés ici pour que ces tests n'en dépendent pas
i18n.addResourceBundle('fr', 'translation', { app: fr }, true, true);
i18n.addResourceBundle('en', 'translation', { app: en }, true, true);
const client = require('../src/api/client');
const api = require('../src/enseignant/stages/api');
const Liste = require('../src/app/stages-encadres/index').default;
const Fiche = require('../src/app/stages-encadres/[id]').default;

const TX = fr.stagesEncadres;
const MOI = { id_user: 5, email: 'Referent.Fictif@ecole.exemple ' };
const JETON = '0123456789abcdef0123456789abcdef';
const SECRETS = [JETON, 'Tutrice Fictive', 'tutrice@entreprise.exemple', '+000 111 222', 'Rendez-vous médical fictif', 'Missions confidentielles'];

const limitee = (id, etudiant, statut = 'signee') => ({ id, etudiant, entreprise: 'Atelier fictif', date_debut: '2026-10-01', date_fin: '2026-12-31', statut, filiere: 'Filière A', role_vue: 'referent' });
const entiere = (id, etudiant, referent) => ({
  ...limitee(id, etudiant), role_vue: undefined, missions: 'Missions confidentielles', referent,
  tuteur: { nom: 'Tutrice Fictive', email: 'tutrice@entreprise.exemple', telephone: '+000 111 222' },
});
const REMISES = [
  { type: 'rapport', echeance_le: '2026-12-31', etat: 'rendu', version: 3, canal: 'numerique', confirme_le: '2026-12-20T10:00:00Z', remis_le: null, fichier: { nom: 'rapport.pdf', type_mime: 'application/pdf', taille: 1048576, empreinte: 'e' } },
  { type: 'presentation', echeance_le: '2026-12-31', etat: 'a_rendre', version: 0, canal: null, confirme_le: null, remis_le: null, fichier: null },
];
const monStage = (plus = {}) => ({
  id: 9, statut: 'signee', contenus_conserves: true, cloture_le: '2027-01-30', remises: REMISES,
  capacites: { telecharger: true, echanger: true, ecrire_message: true, fixer_echeance: true, attester_papier: true }, ...plus,
});
const SUIVI = {
  convention: { referent: { id: 5, nom: 'Référent Fictif' } },
  lien: { actif: true, jeton: JETON },
  taux: { taux: 87.5, declarees: 8 },
  jalons: [{ type: 'demarrage', prevu_le: '2026-10-02', fait_le: '2026-10-03T08:00:00Z', en_retard: false, commentaire: 'Note' }],
  presences: [{ id: 1, date: '2026-10-05', demi_journee: 'matin', statut: 'justifie', motif: 'Rendez-vous médical fictif', saisi_par: 4 }],
};
const refus = (statut, code) => Object.assign(new Error('refus'), { statut, code });

let reponses;
const appels = () => client.planner.mock.calls.map(([c]) => c);
const ouvrirFiche = () => { parametres.id = '9'; return monter(Fiche); };
const appuyer = async (rendu, libelle) => {
  const trouves = rendu.root.findAll((n) => typeof n.props.onPress === 'function' && n.props.accessibilityLabel === libelle);
  await act(async () => trouves[trouves.length - 1].props.onPress());
};

beforeEach(() => {
  mockEcrits.length = 0;
  mockEffacer.mockClear();
  routeur.push.mockClear();
  AsyncStorage.setItem.mockClear();
  mockCompte.utilisateur = MOI;
  reponses = { '/conventions-stage/9/mon-stage': monStage(), '/conventions-stage/9': limitee(9, 'Étudiante Un'), '/conventions-stage/9/suivi': SUIVI };
  client.planner.mockReset().mockImplementation(async (chemin) => {
    const r = reponses[chemin];
    if (r === undefined) throw refus(404);
    if (r instanceof Error) throw r;
    return r;
  });
});

describe('la liste', () => {
  test('garde les stages dont il est le référent, retire ceux dont il n’est que responsable, les signés d’abord', async () => {
    reponses['/conventions-stage'] = { data: [
      limitee(1, 'Étudiant Déposé', 'deposee'),
      limitee(2, 'Étudiante Hors Filière'),
      entiere(3, 'Étudiant De Sa Filière', { nom: 'R', email: ' referent.fictif@ECOLE.exemple' }),
      entiere(4, 'Étudiant D’Un Autre', { nom: 'A', email: 'autre@ecole.exemple' }),
      entiere(5, 'Étudiant Sans Référent', null),
    ] };
    const lu = texteEcrit(await monter(Liste));
    const place = (nom) => lu.indexOf(nom);
    expect(place('Étudiante Hors Filière')).toBeGreaterThan(-1);
    expect(place('Étudiante Hors Filière')).toBeLessThan(place('Étudiant De Sa Filière'));
    expect(place('Étudiant De Sa Filière')).toBeLessThan(place('Étudiant Déposé'));
    expect(lu).not.toContain('Étudiant D’Un Autre');
    expect(lu).not.toContain('Étudiant Sans Référent');
    expect(lu).toContain('Stage chez Atelier fictif');
    expect(appels()).toEqual(['/conventions-stage']);
  });

  test('sans e-mail, l’identifiant du suivi tranche ; s’il manque ou ne se lit pas, la convention n’est pas montrée', async () => {
    const sansEmail = { nom: 'R', email: null };
    reponses['/conventions-stage'] = { data: [entiere(1, 'À Moi', sansEmail), entiere(2, 'À Un Autre', sansEmail), entiere(3, 'Sans Identifiant', sansEmail), entiere(4, 'Illisible', sansEmail)] };
    reponses['/conventions-stage/1/suivi'] = SUIVI;
    reponses['/conventions-stage/2/suivi'] = { ...SUIVI, convention: { referent: { id: 6 } } };
    reponses['/conventions-stage/3/suivi'] = { ...SUIVI, convention: { referent: null } };
    reponses['/conventions-stage/4/suivi'] = refus(500);
    expect((await api.chargerStagesEncadres(MOI)).map((c) => c.id)).toEqual([1]);
    expect(await api.chargerStagesEncadres({})).toEqual([]);
  });

  test('vide, puis hors connexion avec Réessayer', async () => {
    reponses['/conventions-stage'] = { data: [] };
    expect(texteEcrit(await monter(Liste))).toContain(TX.vide);
    reponses['/conventions-stage'] = refus(0, 'RESEAU');
    const rendu = await monter(Liste);
    expect(texteEcrit(rendu)).toContain(TX.listeEchec);
    reponses['/conventions-stage'] = { data: [limitee(2, 'Étudiante Revenue')] };
    await appuyer(rendu, i18n.t('app.tableau.reessayer'));
    expect(texteEcrit(rendu)).toContain('Étudiante Revenue');
  });
});

describe('la fiche', () => {
  test('montre l’étudiant, l’entreprise, les dates, les remises, les trois jalons et la présence', async () => {
    const rendu = await ouvrirFiche();
    const lu = texteEcrit(rendu).replace(/\u00a0/g, ' ');
    for (const attendu of ['Étudiante Un', 'Stage chez Atelier fictif', 'Du 1er oct. 2026 au 31 déc. 2026', 'Rendu', 'À rendre', 'Déposé le 20 déc. 2026', 'Lire le rapport (1,0 Mo)', 'Démarrage', 'Mi-parcours', 'Bilan', 'Justifié', '87,5 % de présence']) expect(lu).toContain(attendu);
    await appuyer(rendu, TX.lire.rapport.replace('{{poids}}', '1,0 Mo'));
    expect(routeur.push).toHaveBeenLastCalledWith({ pathname: '/apercu', params: { source: 'stage-remise', id: '9', rang: 'rapport-3', titre: 'rapport.pdf', nom: 'rapport.pdf', mime: 'application/pdf', taille: '1048576' } });
    await appuyer(rendu, TX.commenterQuoi.rapport);
    expect(routeur.push).toHaveBeenLastCalledWith({ pathname: '/stages-encadres/echanges', params: { id: '9', sujet: 'rapport' } });
    expect(mockEffacer).not.toHaveBeenCalled();
  });

  test('une remise reçue après l’échéance, et une remise papier, se disent en mots', async () => {
    reponses['/conventions-stage/9/mon-stage'] = monStage({ remises: [
      { ...REMISES[0], etat: 'en_retard' },
      { ...REMISES[1], etat: 'rendu', canal: 'papier', version: 1, confirme_le: '2026-12-22T10:00:00Z', remis_le: '2026-12-21' },
    ] });
    const lu = texteEcrit(await ouvrirFiche());
    expect(lu).toContain(TX.etats.rendu_en_retard);
    expect(lu).toContain('Remis sur papier le 21 déc. 2026');
  });

  test('stage non confié (404) : la phrase, rien de l’étudiant, aucun autre appel, et ses copies partent', async () => {
    reponses['/conventions-stage/9/mon-stage'] = refus(404);
    const lu = texteEcrit(await ouvrirFiche());
    expect(lu).toContain(TX.nonConfie);
    expect(lu).not.toContain('Étudiante Un');
    expect(appels()).toEqual(['/conventions-stage/9/mon-stage']);
    expect(mockEffacer).toHaveBeenCalledWith('9');
  });

  test('référent changé pendant la visite : la relecture efface l’étudiant de l’écran', async () => {
    const rendu = await ouvrirFiche();
    expect(texteEcrit(rendu)).toContain('Étudiante Un');
    reponses['/conventions-stage/9/mon-stage'] = refus(404);
    parametres.id = 9;
    await act(async () => rendu.update(require('react').createElement(Fiche)));
    await act(async () => {});
    expect(texteEcrit(rendu)).not.toContain('Étudiante Un');
  });

  test('convention non signée : pas de remises, pas de bouton, pas de suivi demandé', async () => {
    reponses['/conventions-stage/9'] = limitee(9, 'Étudiante Un', 'deposee');
    reponses['/conventions-stage/9/mon-stage'] = monStage({ statut: 'deposee', contenus_conserves: false, remises: [], capacites: {} });
    const lu = texteEcrit(await ouvrirFiche());
    expect(lu).toContain(TX.pasSigne);
    expect(lu).not.toContain(TX.voirEchanges);
    expect(appels()).not.toContain('/conventions-stage/9/suivi');
  });

  test('documents plus conservés : la phrase, et les copies de ce stage partent', async () => {
    reponses['/conventions-stage/9/mon-stage'] = monStage({ contenus_conserves: false, capacites: {} });
    expect(texteEcrit(await ouvrirFiche())).toContain(TX.effaces);
    expect(mockEffacer).toHaveBeenCalledWith('9');
  });

  test('suivi en échec : le reste de la fiche tient, avec Réessayer', async () => {
    reponses['/conventions-stage/9/suivi'] = refus(500);
    const lu = texteEcrit(await ouvrirFiche());
    expect(lu).toContain(TX.suiviEchec);
    expect(lu).toContain('Étudiante Un');
  });
});

test('jeton et coordonnées du tuteur, missions et motif d’absence : ni dans la sortie d’api.js, ni à l’écran, ni dans le stockage', async () => {
  const deSaFiliere = entiere(9, 'Étudiante Un', { nom: 'R', email: 'referent.fictif@ecole.exemple' });
  reponses['/conventions-stage'] = { data: [deSaFiliere] };
  reponses['/conventions-stage/9'] = deSaFiliere;
  // Le serveur envoie bien ces valeurs : sinon ce test ne prouverait rien
  const recu = JSON.stringify(reponses);
  for (const secret of SECRETS) expect(recu).toContain(secret);

  const sorties = JSON.stringify([await api.chargerStagesEncadres(MOI), await api.chargerFicheEncadree(9), await api.chargerSuiviEncadre(9)]);
  const ecrans = [await monter(Liste), await ouvrirFiche()].map((r) => JSON.stringify(r.toJSON())).join('');
  expect(ecrans).toContain('Étudiante Un');
  const stockage = JSON.stringify([mockEcrits, AsyncStorage.setItem.mock.calls, AsyncStorage.multiSet?.mock?.calls ?? [], AsyncStorage.mergeItem?.mock?.calls ?? []]);
  for (const secret of SECRETS) for (const lieu of [sorties, ecrans, stockage]) expect(lieu).not.toContain(secret);
  // Rien de l'étudiant n'est gardé hors ligne
  expect(stockage).not.toContain('Étudiante Un');
});

test('les textes français et anglais ont les mêmes clés', () => {
  const cles = (o, p = '') => Object.entries(o).flatMap(([k, v]) => (typeof v === 'string' ? [p + k] : cles(v, `${p}${k}.`)));
  expect(cles(en)).toEqual(cles(fr));
});
