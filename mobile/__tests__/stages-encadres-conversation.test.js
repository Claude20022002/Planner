// Rôle : la conversation d'un stage et l'état d'une remise après dépôt (MOB-23, lot 3, retouches du chef du 28 déc.) : côté de chaque auteur, regroupement, bas de page, et « Déposé » ou « Remis » à la place de « À rendre ». Données fictives.
import { doublerEcrans, texteEcrit } from '../aides-test/ecrans';

const parametres = { id: '9' };
jest.doMock('../src/api/client', () => ({ planner: jest.fn(), entetesAuthentifies: () => ({}), renouvelerJetons: jest.fn() }));
const { act, monter } = doublerEcrans(jest, { parametres });

const { fr } = require('../src/enseignant/stages/textes');
const { ECART_GROUPE_MS, rangerFil } = require('../src/enseignant/stages/fil');
const client = require('../src/api/client');
const Echanges = require('../src/app/stages-encadres/echanges').default;
const RemisesStage = require('../src/enseignant/stages/RemisesStage').default;

const TX = fr.stagesEncadres;
const simple = (texte) => texte.replace(/\u00a0/g, ' ');
/** Heures du téléphone : le test ne dépend pas du fuseau du poste */
const le = (jour, h, m, s = 0) => new Date(2026, 11, jour, h, m, s).toISOString();
const message = (id, role, date, texte = `Message ${id}`) => ({ id, role, texte, date });
const recu = ({ id, role, texte, date }) => ({ id, role_auteur: role, texte, envoye_le: date });

const FIL = [
  message(1, 'etudiant', le(20, 9, 0), 'Bonjour, voici mon plan.'),
  message(2, 'etudiant', le(20, 9, 2), 'Et une question.'),
  message(3, 'referent', le(20, 9, 3), 'Je lis ce soir.'),
  message(4, 'referent', le(21, 18, 30), 'Bon plan, continuez.'),
];
let pages;
const bulle = (rendu, texte) => rendu.root.findAll((n) => typeof n.type === 'string' && (n.props.accessibilityLabel ?? '').endsWith(texte))[0];

beforeEach(() => {
  pages = { 1: { total: 4, messages: FIL.map(recu), lecture_seule: false } };
  client.planner.mockReset().mockImplementation(async (chemin, options) => (options?.method === 'POST'
    ? recu(message(50, 'referent', le(21, 18, 31), options.body.texte))
    : pages[/page=(\d+)/.exec(chemin)[1]]));
});

describe('le rangement', () => {
  const lignes = (messages) => rangerFil(messages, 'fr').map((l) => (l.message ? [l.message.id, l.debut, l.fin] : l.jour));

  test('un séparateur par jour ; les messages qui se suivent forment un groupe', () => {
    expect(lignes(FIL)).toEqual([
      'dim. 20 déc. 2026', [1, true, false], [2, false, true], [3, true, true],
      'lun. 21 déc. 2026', [4, true, true],
    ]);
  });

  test('même auteur : groupé jusqu’à cinq minutes, séparé au-delà, et jamais d’un jour à l’autre', () => {
    const depart = new Date(2026, 11, 20, 9, 0).getTime();
    const apres = (ms) => [message(1, 'etudiant', new Date(depart).toISOString()), message(2, 'etudiant', new Date(depart + ms).toISOString())];
    expect(rangerFil(apres(ECART_GROUPE_MS), 'fr').at(-1).debut).toBe(false);
    expect(rangerFil(apres(ECART_GROUPE_MS + 1), 'fr').at(-1).debut).toBe(true);
    const minuit = rangerFil([message(1, 'etudiant', le(20, 23, 59)), message(2, 'etudiant', le(21, 0, 1))], 'fr');
    expect(minuit.filter((l) => l.jour)).toHaveLength(2);
    expect(minuit.at(-1).debut).toBe(true);
  });

  test('fil vide, ou message sans date : rien ne casse, aucun séparateur inventé', () => {
    expect(rangerFil([], 'fr')).toEqual([]);
    expect(lignes([message(1, 'etudiant', null)])).toEqual([[1, true, true]]);
  });
});

describe('la conversation', () => {
  test('le référent d’un côté dans la couleur d’action, l’étudiant en face, jamais sur toute la largeur', async () => {
    const rendu = await monter(Echanges);
    const [etudiant, referent] = [bulle(rendu, 'Et une question.'), bulle(rendu, 'Je lis ce soir.')];
    expect(etudiant.props.className).toMatch(/self-start/);
    expect(referent.props.className).toMatch(/self-end/);
    const fond = (n) => n.findAll((x) => /rounded-grand/.test(x.props.className ?? ''))[0].props.className;
    expect(fond(etudiant)).toMatch(/bg-cellule/);
    expect(fond(referent)).toMatch(/bg-accent/);
    for (const b of [etudiant, referent]) expect([b.props.style].flat(3)).toContainEqual({ maxWidth: '82%' });
  });

  test('le lecteur d’écran lit l’auteur, la date et le texte ensemble, même quand l’heure n’est pas écrite', async () => {
    const rendu = await monter(Echanges);
    const lue = bulle(rendu, 'Bonjour, voici mon plan.');
    expect(lue.props.accessible).toBe(true);
    expect(simple(lue.props.accessibilityLabel)).toBe('L’étudiant, 20 déc. 2026, 9 h. Bonjour, voici mon plan.');
    expect(simple(bulle(rendu, 'Je lis ce soir.').props.accessibilityLabel)).toBe('Référent de l’école, 20 déc. 2026, 9 h 03. Je lis ce soir.');
    // L'heure ne s'écrit que sous le dernier message d'un groupe
    const ecrit = simple(texteEcrit(rendu));
    expect(ecrit).toContain('Et une question. 9 h 02');
    expect(ecrit).toContain('Bonjour, voici mon plan. Et une question.');
    expect(ecrit).toContain('lun. 21 déc. 2026');
  });

  test('le bas à l’ouverture, au clavier et après un envoi ; plus une fois remonté dans le fil', async () => {
    const rendu = await monter(Echanges);
    const zone = () => rendu.root.findAll((n) => typeof n.props.onContentSizeChange === 'function' && n.props.ref)[0].props;
    const versLeBas = jest.fn();
    const suivre = () => { zone().ref.current = { scrollToEnd: versLeBas }; };
    suivre();
    await act(async () => zone().onContentSizeChange(320, 900));
    await act(async () => zone().onLayout({ nativeEvent: { layout: { height: 300 } } }));
    expect(versLeBas).toHaveBeenCalledTimes(2);

    const place = (y) => ({ nativeEvent: { contentOffset: { y }, layoutMeasurement: { height: 300 }, contentSize: { height: 900 } } });
    await act(async () => zone().onScrollEndDrag(place(100)));
    await act(async () => zone().onLayout({ nativeEvent: { layout: { height: 200 } } }));
    expect(versLeBas).toHaveBeenCalledTimes(2);

    const champ = () => rendu.root.findAll((n) => typeof n.props.onChangeText === 'function' && n.props.accessibilityLabel === TX.message)[0];
    await act(async () => champ().props.onChangeText('Merci.'));
    await act(async () => rendu.root.findAll((n) => typeof n.props.onPress === 'function' && n.props.accessibilityLabel === TX.envoyer)[0].props.onPress());
    suivre();
    await act(async () => zone().onContentSizeChange(320, 960));
    expect(versLeBas).toHaveBeenCalledTimes(3);
    expect(bulle(rendu, 'Merci.').props.className).toMatch(/self-end/);
  });

  test('« Messages précédents » ne ramène pas en bas, même quand le fil tient à l’écran', async () => {
    pages = {
      1: { total: 21, messages: [recu(FIL[0])], lecture_seule: false },
      2: { total: 21, messages: [recu(FIL[3])], lecture_seule: false },
    };
    const rendu = await monter(Echanges);
    const zone = () => rendu.root.findAll((n) => typeof n.props.onContentSizeChange === 'function' && n.props.ref)[0].props;
    await act(async () => rendu.root.findAll((n) => typeof n.props.onPress === 'function' && n.props.accessibilityLabel === TX.precedents)[0].props.onPress());
    const versLeBas = jest.fn();
    zone().ref.current = { scrollToEnd: versLeBas };
    await act(async () => zone().onContentSizeChange(320, 900));
    expect(versLeBas).not.toHaveBeenCalled();
    expect(zone().maintainVisibleContentPosition).toEqual({ minIndexForVisible: 1 });
  });

  test('le champ est hors de la zone qui défile, et la phrase du dernier envoi part à la saisie suivante', async () => {
    const rendu = await monter(Echanges);
    const estChamp = (n) => typeof n.props.onChangeText === 'function' && n.props.accessibilityLabel === TX.message;
    const zone = rendu.root.findAll((n) => typeof n.props.onContentSizeChange === 'function')[0];
    expect(zone.findAll(estChamp)).toHaveLength(0);
    const ecrire = (texte) => act(async () => rendu.root.findAll(estChamp)[0].props.onChangeText(texte));
    await ecrire('Merci.');
    await act(async () => rendu.root.findAll((n) => typeof n.props.onPress === 'function' && n.props.accessibilityLabel === TX.envoyer)[0].props.onPress());
    expect(texteEcrit(rendu)).toContain(TX.envoye);
    await ecrire('Encore');
    expect(texteEcrit(rendu)).not.toContain(TX.envoye);
  });
});

describe('une remise, avant et après le dépôt', () => {
  const remise = (plus = {}) => ({ type: 'rapport', echeance: '2026-12-31', etat: 'a_rendre', version: 0, canal: null, deposee: null, remise: null, fichier: null, ...plus });
  const enLigne = { canal: 'numerique', deposee: '2026-12-20T10:00:00Z', version: 1 };
  const papier = { canal: 'papier', deposee: '2026-12-22T10:00:00Z', remise: '2026-12-21', version: 1 };
  const ecran = async (r) => texteEcrit(await monter(RemisesStage, { fiche: { id: 9, conserves: true, remises: [r], peut: {} } }));

  test.each([
    ['attendue', remise(), ['À rendre', 'À rendre pour le 31 déc. 2026']],
    ['attendue, échéance passée', remise({ etat: 'en_retard' }), ['En retard', 'À rendre pour le 31 déc. 2026']],
  ])('%s : l’échéance reste écrite', async (_nom, r, attendus) => {
    const lu = await ecran(r);
    for (const attendu of attendus) expect(lu).toContain(attendu);
    expect(lu).not.toMatch(/(Déposée?|Remise?)(?!\p{L})/u);
  });

  test.each([
    ['déposée en ligne', remise({ ...enLigne, etat: 'rendu' }), 'Rapport Déposé Déposé le 20 déc. 2026'],
    ['déposée en ligne après l’échéance', remise({ ...enLigne, etat: 'en_retard' }), 'Rapport Déposé en retard Déposé le 20 déc. 2026'],
    ['remise sur papier', remise({ ...papier, etat: 'rendu' }), 'Rapport Remis Remis sur papier le 21 déc. 2026'],
    ['remise sur papier après l’échéance', remise({ ...papier, etat: 'en_retard' }), 'Rapport Remis en retard Remis sur papier le 21 déc. 2026'],
    ['présentation déposée en ligne', remise({ ...enLigne, type: 'presentation', etat: 'rendu' }), 'Présentation Déposée Déposée le 20 déc. 2026'],
    ['présentation déposée en ligne après l’échéance', remise({ ...enLigne, type: 'presentation', etat: 'en_retard' }), 'Présentation Déposée en retard Déposée le 20 déc. 2026'],
    ['présentation remise sur papier', remise({ ...papier, type: 'presentation', etat: 'rendu' }), 'Présentation Remise Remise sur papier le 21 déc. 2026'],
    ['présentation remise sur papier après l’échéance', remise({ ...papier, type: 'presentation', etat: 'en_retard' }), 'Présentation Remise en retard Remise sur papier le 21 déc. 2026'],
  ])('%s : la pastille et la date, plus de « À rendre »', async (_nom, r, attendu) => {
    const lu = await ecran(r);
    expect(lu).toContain(attendu);
    expect(lu).not.toContain('À rendre');
  });
});
