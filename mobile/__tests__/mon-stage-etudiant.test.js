// Rôle : « Mon stage » de l'étudiant (STA-05, lot D1) : quatre parties selon le serveur, conversation vue de son côté, dépôt avec la coche après la réponse seulement. Données fictives.
import { doublerEcrans, texteEcrit } from '../aides-test/ecrans';

const parametres = { id: '9' };
const mockChoisir = jest.fn();
const mockDeposer = jest.fn();
const mockEffacer = jest.fn();
jest.doMock('../src/api/client', () => ({ planner: jest.fn(), entetesAuthentifies: () => ({}), renouvelerJetons: jest.fn() }));
jest.doMock('../src/stage/depots', () => ({ choisirRemise: mockChoisir, deposerRemise: mockDeposer }));
jest.doMock('../src/justificatifs/depot', () => ({ effacerCopie: jest.fn() }));
const routeur = {};
const { act, monter } = doublerEcrans(jest, { routeur, parametres });
const fichiers = require('../src/enseignant/stages/fichiers');
jest.spyOn(fichiers, 'effacerCopiesStage').mockImplementation(mockEffacer);

const { fr, en } = require('../src/stage/textes');
const { fr: referentFr } = require('../src/enseignant/stages/textes');
const client = require('../src/api/client');
const Ecran = require('../src/app/stage/moi/[id]').default;
const Echanges = require('../src/app/stages-encadres/echanges').default;

const TX = fr.monStage;
const PARTIES = Object.values(TX.partie);
const CONVENTION = { id: 9, statut: 'signee', entreprise: 'Atelier fictif', ville: 'Ville fictive', poste: 'Poste fictif', date_debut: '2026-10-01', date_fin: '2026-12-31' };
const REMISES = [
  { type: 'rapport', echeance_le: '2026-12-31', etat: 'a_rendre', version: 0, canal: null, fichier: null },
  { type: 'presentation', echeance_le: '2026-12-31', etat: 'rendu', version: 1, canal: 'papier', confirme_le: '2026-12-20T10:00:00Z', remis_le: '2026-12-19', fichier: null },
];
const OUVERT = { deposer: true, telecharger: true, echanger: true, ecrire_message: true };
const monStage = (plus = {}) => ({ id: 9, statut: 'signee', contenus_conserves: true, cloture_le: '2027-01-30', purge_le: '2027-04-30', remises: REMISES, capacites: OUVERT, ...plus });
const message = (id, role, texte) => ({ id, role_auteur: role, texte, envoye_le: new Date(2026, 11, 20, 9, id).toISOString() });
const FIL = { total: 2, lecture_seule: false, messages: [message(1, 'etudiant', 'Voici mon plan.'), message(2, 'referent', 'Bien reçu.')] };
const FICHIER = { ok: true, uri: 'file:///r.pdf', nom: 'rapport.pdf', taille: 2 * 1024 * 1024 };
const deposee = { type: 'rapport', echeance: '2026-12-31', etat: 'rendu', version: 1, canal: 'numerique', deposee: '2026-12-28T10:00:00Z', remise: null, fichier: { nom: 'rapport.pdf', type_mime: 'application/pdf', taille: FICHIER.taille } };
const vueApres = { signee: true, conserves: true, cloture: '2027-01-30', effacement: '2027-04-30', remises: [deposee], peut: { deposer: true, telecharger: true, echanger: true, ecrire: true } };

let reponses;
const actifs = (rendu, libelle) => rendu.root.findAll((n) => typeof n.props.onPress === 'function' && n.props.accessibilityLabel === libelle);
const appuyer = (rendu, libelle) => act(async () => { await actifs(rendu, libelle).at(-1).props.onPress(); });
const onglets = (rendu) => PARTIES.filter((p) => rendu.root.findAll((n) => n.props.accessibilityRole === 'tab' && n.props.accessibilityLabel === p).length);
const bulle = (rendu, texte) => rendu.root.findAll((n) => typeof n.type === 'string' && (n.props.accessibilityLabel ?? '').endsWith(texte))[0];
const champ = (rendu) => rendu.root.findAll((n) => typeof n.props.onChangeText === 'function')[0];
const ouvrir = async (partie) => {
  const rendu = await monter(Ecran);
  if (partie) await appuyer(rendu, TX.partie[partie]);
  return rendu;
};

beforeEach(() => {
  mockChoisir.mockReset().mockResolvedValue(FICHIER);
  mockDeposer.mockReset();
  mockEffacer.mockClear();
  reponses = {
    '/conventions-stage/9': CONVENTION,
    '/conventions-stage/9/mon-stage': monStage(),
    '/conventions-stage/9/suivi': { taux: { taux: 90, declarees: 10 }, jalons: [], presences: [] },
    '/conventions-stage/9/messages': FIL,
  };
  client.planner.mockReset().mockImplementation(async (chemin, options) => {
    if (options?.method === 'POST') return message(3, 'etudiant', options.body.texte);
    const reponse = reponses[chemin.split('?')[0]];
    if (reponse instanceof Error) throw reponse;
    return reponse;
  });
});

describe('les parties', () => {
  test('signé : les quatre, et la déclaration d’abord', async () => {
    const rendu = await ouvrir();
    expect(onglets(rendu)).toEqual(PARTIES);
    expect(texteEcrit(rendu)).toContain('Poste fictif');
    await appuyer(rendu, TX.partie.suivi);
    expect(texteEcrit(rendu)).toMatch(/90\s% de présence/);
  });

  test('avant la signature : la déclaration seule, sans onglet ni lecture inutile', async () => {
    reponses['/conventions-stage/9'] = { ...CONVENTION, statut: 'brouillon' };
    const rendu = await ouvrir();
    expect(onglets(rendu)).toEqual([]);
    expect(texteEcrit(rendu)).toContain('Déposer la convention de stage');
    expect(client.planner).toHaveBeenCalledTimes(1);
  });

  test('dépôts illisibles : une phrase et « Réessayer », la déclaration reste', async () => {
    reponses['/conventions-stage/9/mon-stage'] = Object.assign(new Error('panne'), { statut: 500 });
    const rendu = await ouvrir('depots');
    expect(texteEcrit(rendu)).toContain(TX.echec);
    reponses['/conventions-stage/9/mon-stage'] = monStage();
    await appuyer(rendu, 'Réessayer');
    expect(texteEcrit(rendu)).toContain(TX.format.rapport);
  });

  test('contenus effacés : une phrase, plus d’échanges, et les copies du téléphone partent', async () => {
    reponses['/conventions-stage/9/mon-stage'] = monStage({ contenus_conserves: false, capacites: {} });
    const rendu = await ouvrir('depots');
    expect(onglets(rendu)).toEqual(PARTIES.slice(0, 3));
    expect(texteEcrit(rendu)).toContain(referentFr.stagesEncadres.effaces);
    expect(mockEffacer).toHaveBeenCalledWith('9');
  });
});

describe('la conversation', () => {
  const cote = (b) => [/self-end/.test(b.props.className), b.findAll((x) => /bg-accent/.test(x.props.className ?? '')).length > 0];

  test('« moi » en couleur et de mon côté, pour les deux comptes', async () => {
    const etudiant = await ouvrir('echanges');
    expect(cote(bulle(etudiant, 'Voici mon plan.'))).toEqual([true, true]);
    expect(cote(bulle(etudiant, 'Bien reçu.'))).toEqual([false, false]);
    const referent = await monter(Echanges);
    expect(cote(bulle(referent, 'Voici mon plan.'))).toEqual([false, false]);
    expect(cote(bulle(referent, 'Bien reçu.'))).toEqual([true, true]);
  });

  test('le coin serré est du côté de l’auteur, sans gauche ni droite : la bulle se retourne en arabe', async () => {
    const rendu = await ouvrir('echanges');
    const styles = [bulle(rendu, 'Voici mon plan.'), bulle(rendu, 'Bien reçu.')].map((b) => JSON.stringify(b.findAll((x) => /rounded-grand/.test(x.props.className ?? ''))[0].props.style));
    expect(styles).toEqual(['{"borderEndEndRadius":6}', '{"borderEndStartRadius":6}']);
  });

  test('l’étudiant lit et envoie avec ses mots, et un message commencé survit au changement de partie', async () => {
    const rendu = await ouvrir('echanges');
    expect(bulle(rendu, 'Voici mon plan.').props.accessibilityLabel).toMatch(/^Vous, /);
    expect(texteEcrit(rendu)).toContain(TX.messageAide);
    await act(async () => champ(rendu).props.onChangeText('Merci.'));
    await appuyer(rendu, TX.partie.suivi);
    await appuyer(rendu, TX.partie.echanges);
    expect(champ(rendu).props.value).toBe('Merci.');
    await appuyer(rendu, TX.envoyer);
    expect(cote(bulle(rendu, 'Merci.'))).toEqual([true, true]);
    expect(texteEcrit(rendu)).toContain(TX.envoye);
  });

  test('textes : les mêmes clés en français et en anglais, et tout ce que la conversation demande', () => {
    const cles = (o, p = '') => Object.entries(o).flatMap(([k, v]) => (typeof v === 'object' ? cles(v, `${p}${k}.`) : [`${p}${k}`])).sort();
    expect(cles(en.monStage)).toEqual(cles(TX));
    expect(Object.keys(TX.refus).sort()).toEqual(Object.keys(referentFr.stagesEncadres.refus).sort());
  });
});

describe('le dépôt', () => {
  test('le poids avant l’envoi, la coche seulement après la réponse, puis le fichier à lire', async () => {
    let repondre;
    mockDeposer.mockReturnValue(new Promise((r) => { repondre = r; }));
    const rendu = await ouvrir('depots');
    await appuyer(rendu, TX.choisir.rapport);
    expect(texteEcrit(rendu)).toContain('rapport.pdf (2,0 Mo)');
    await act(async () => { actifs(rendu, TX.deposer.rapport).at(-1).props.onPress(); });
    expect(texteEcrit(rendu)).not.toContain(TX.arrive.rapport);
    await act(async () => repondre({ ok: true, vue: vueApres }));
    const lu = texteEcrit(rendu);
    expect(lu).toContain(TX.arrive.rapport);
    expect(lu).toContain('Lire le rapport (2,0 Mo)');
    expect(actifs(rendu, TX.remplacer.rapport)).not.toHaveLength(0);
    expect(actifs(rendu, TX.deposer.rapport)).toHaveLength(0);
  });

  test('un échec garde le fichier choisi, sans coche ; le second essai part avec lui', async () => {
    mockDeposer.mockResolvedValueOnce({ ok: false, raison: 'nonConfirme' }).mockResolvedValueOnce({ ok: true, vue: vueApres });
    const rendu = await ouvrir('depots');
    await appuyer(rendu, TX.choisir.rapport);
    await appuyer(rendu, TX.deposer.rapport);
    expect(texteEcrit(rendu)).toContain(TX.raisons.nonConfirme);
    expect(texteEcrit(rendu)).not.toContain(TX.arrive.rapport);
    await appuyer(rendu, TX.deposer.rapport);
    expect(mockDeposer.mock.calls.map((c) => c[2].uri)).toEqual([FICHIER.uri, FICHIER.uri]);
    expect(texteEcrit(rendu)).toContain(TX.arrive.rapport);
  });

  test('un mauvais format se dit pour cette remise', async () => {
    mockChoisir.mockResolvedValue({ ok: false, raison: 'format' });
    const rendu = await ouvrir('depots');
    await appuyer(rendu, TX.choisir.rapport);
    expect(texteEcrit(rendu)).toContain(TX.raisons.format.rapport);
  });

  test('remise sur papier : rien à déposer ; dépôts clos : plus aucun bouton, et jusqu’à quand lire', async () => {
    const rendu = await ouvrir('depots');
    expect(actifs(rendu, TX.choisir.presentation)).toHaveLength(0);
    expect(actifs(rendu, TX.remplacer.presentation)).toHaveLength(0);
    reponses['/conventions-stage/9/mon-stage'] = monStage({ capacites: { ...OUVERT, deposer: false, ecrire_message: false } });
    const clos = await ouvrir('depots');
    expect(actifs(clos, TX.choisir.rapport)).toHaveLength(0);
    expect(texteEcrit(clos)).toContain('restent lisibles jusqu’au 30 avr. 2027');
  });

  test('un échec inattendu du retour réseau ne vide pas l’écran', async () => {
    const rendu = await ouvrir('depots');
    await appuyer(rendu, TX.choisir.rapport);
    mockDeposer.mockResolvedValue({ ok: true, vue: null });
    reponses['/conventions-stage/9'] = Object.assign(new Error('coupure'), { statut: 0, code: 'RESEAU' });
    await appuyer(rendu, TX.deposer.rapport);
    expect(texteEcrit(rendu)).toContain(TX.arrive.rapport);
    expect(texteEcrit(rendu)).toContain('Vous êtes hors connexion');
  });
});

describe('écrire au référent : une seule façon à la fois', () => {
  const REFERENT = { nom: 'Référent Fictif', email: 'referent@ecole.example' };
  const panne = Object.assign(new Error('panne'), { statut: 500 });
  test.each([
    ['avant la signature', 'brouillon', null, true],
    ['signée, Échanges ouvert', 'signee', monStage(), false],
    ['signée, Échanges fermé par le serveur', 'signee', monStage({ capacites: { ...OUVERT, echanger: false, ecrire_message: false } }), true],
    ['signée, échanges clos : lisibles, mais plus d’envoi', 'signee', monStage({ capacites: { ...OUVERT, ecrire_message: false } }), true],
    ['signée, lecture en échec', 'signee', panne, true],
  ])('%s', async (_nom, statut, lue, courriel) => {
    reponses['/conventions-stage/9'] = { ...CONVENTION, statut, referent: REFERENT };
    reponses['/conventions-stage/9/mon-stage'] = lue;
    const rendu = await ouvrir();
    expect(actifs(rendu, `Écrire à ${REFERENT.nom}`).length > 0).toBe(courriel);
    // L'adresse reste lisible dans tous les cas
    expect(texteEcrit(rendu)).toContain(REFERENT.email);
  });
});
