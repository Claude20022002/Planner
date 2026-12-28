// Rôle : écrans de MOB-24, lot A : « Mes cours » par prochaine séance, page d'un cours sans onglet, supports d'une section, fiche de l'enseignant ; anciens liens, copie hors ligne ; données fictives.
import { ScrollView, View } from 'react-native';
import { doublerEcrans, parEtiquette, parRole, texteEcrit } from '../aides-test/ecrans';

const routeur = {};
const parametres = {};
const { act, monter } = doublerEcrans(jest, { routeur, parametres });
jest.doMock('../src/apercu/reseau', () => ({ useModeTelechargement: () => 'appui' }));
jest.doMock('../src/documents/fichiers', () => ({ dejaTelecharge: () => null, formatDe: () => ({ format: 'PDF' }), formatTaille: (o) => (o ? `${Math.round(o / 1024)} Ko` : '') }));
jest.doMock('../src/cours/ouvrirSupport', () => ({ ouvrirSupport: jest.fn(() => Promise.resolve()), ouvrirDocumentBibliotheque: jest.fn() }));
jest.doMock('../src/api/ficheCours', () => ({ telechargerCvCours: jest.fn() }));
jest.doMock('../src/seance/ouvrir', () => ({ ouvrirSeance: jest.fn() }));
jest.doMock('../src/cours/useCours', () => ({ useListeCours: jest.fn(), useCoursDeLaListe: jest.fn(), useEspaceCours: jest.fn(), useCopieCours: jest.fn() }));

const useCours = require('../src/cours/useCours');
const { ouvrirSupport } = require('../src/cours/ouvrirSupport');
const { ouvrirSeance } = require('../src/seance/ouvrir');
const MesCours = require('../src/app/cours/index').default;
const PageDuCours = require('../src/app/cours/[classe]').default;
const Supports = require('../src/app/cours/supports/[nature]').default;
const Fiche = require('../src/app/cours/enseignant/[id]').default;

const ETAT = { chargement: false, erreur: false, horsLigne: false, rafraichit: false };
const VU = '2026-12-20T10:00:00Z';
const ADA = { id_user: 8, prenom: 'Ada', nom: 'Martin', presentation: 'Je travaille sur les bases de données.', bureau: 'B214' };
const cours = (id, nom, extra) => ({ id_cours: id, code_cours: `MOD-${id}`, nom_cours: nom, classes: [{ id_groupe: 4, nom_groupe: 'Promotion', questions_actives: false }], enseignants: [ADA], prochaine_seance: null, ...extra });
const section = (id, titre, ...dates) => ({ id_section: id, titre, supports: dates.map((createdAt, i) => ({ id_support: id * 10 + i, type: 'document', titre: `Support ${id}.${i}`, taille: 2048, type_mime: 'application/pdf', createdAt })) });
const espaces = [{ classe: { id_groupe: 4, nom_groupe: 'Promotion' }, sections: [section(1, 'Chapitre 1', '2026-12-10T10:00:00Z', '2026-12-22T10:00:00Z'), section(2, 'Chapitre 2', '2026-12-11T10:00:00Z')] }];
const COMPLET = {
  espaces, documents: [], enseignants: [ADA],
  seances: [{ id: 31, date: '2099-12-28', startLabel: '08:30', room: 'B12', start: '2099-12-28T08:30:00' }],
  projets: [{ id: 7, titre: 'Gestion d’une bibliothèque', prochainJalon: { titre: 'Premier rendu', date: '2099-01-15' } }],
  annonces: [{ id: 1, titre: 'Ancienne', date: '2026-12-01', auteur: ADA }, { id: 3, titre: 'Dernière', date: '2026-12-24', auteur: ADA }, { id: 2, titre: 'Avant-dernière', date: '2026-12-20', auteur: ADA }],
};
const simple = (t) => t.replace(/\u00a0/g, ' ');
const toucher = async (rendu, motif) => act(async () => rendu.root.findAll((n) => typeof n.props.onPress === 'function' && motif.test(n.props.accessibilityLabel ?? ''))[0].props.onPress());
const entetes = (rendu) => parRole(rendu, 'header').map((n) => [].concat(n.props.children).join(''));

const poserPage = (donnees, leCours = cours(2, 'Bases de données'), reste = {}) => {
  useCours.useCoursDeLaListe.mockReturnValue({ cours: leCours, introuvable: !leCours });
  useCours.useEspaceCours.mockReturnValue({ donnees, sondages: [], vuLe: VU, etat: ETAT, recharger: jest.fn(), tirer: jest.fn(), rechargerSondages: jest.fn(), ...reste });
  useCours.useCopieCours.mockReturnValue({ donnees, etat: ETAT, recharger: jest.fn(), ...reste });
};

beforeEach(() => {
  jest.clearAllMocks();
  for (const cle of Object.keys(parametres)) delete parametres[cle];
});

describe('Mes cours', () => {
  const liste = (lesCours, extra = {}) => useCours.useListeCours.mockReturnValue({ donnees: { cours: lesCours }, nouveaux: new Set(), supportsNouveaux: {}, etat: ETAT, recharger: jest.fn(), tirer: jest.fn(), ...extra });

  test('par prochaine séance, avec la date, puis « Sans séance prévue » ; une rangée se lit en une fois et ouvre le cours', async () => {
    liste([cours(1, 'Anglais'), cours(3, 'Réseaux', { prochaine_seance: { date: '2099-12-30', heure_debut: '14:00', salle: 'C04' } }), cours(2, 'Bases de données', { prochaine_seance: { date: '2099-12-28', heure_debut: '08:30', salle: 'B12' } })], { supportsNouveaux: { 1: 0, 2: 2 } });
    const rendu = await monter(MesCours);
    const texte = simple(texteEcrit(rendu));
    expect(texte).toMatch(/28 déc\. Bases de données Ada Martin 8 h 30, B12 2 nouveaux supports .*30 déc\. Réseaux .*Sans séance prévue Anglais/);
    expect(parRole(rendu, 'button').map((b) => simple(b.props.accessibilityLabel)).slice(1)).toEqual([
      'Bases de données, Ada Martin, lun. 28 déc., 8 h 30, B12, 2 nouveaux supports',
      'Réseaux, Ada Martin, mer. 30 déc., 14 h, C04',
      'Anglais, Ada Martin',
    ]);
    await toucher(rendu, /^Bases de données/);
    expect(routeur.push).toHaveBeenCalledWith({ pathname: '/cours/[classe]', params: { classe: '2', nom: 'Bases de données', ligne: 'MOD-2' } });
  });

  test('aucun « 0 support », ni code, ni groupe ; un sondage nouveau dit « Nouveau »', async () => {
    liste([cours(1, 'Anglais'), cours(2, 'Réseaux')], { nouveaux: new Set([2]), supportsNouveaux: { 1: 0, 2: 0 } });
    const texte = texteEcrit(await monter(MesCours));
    expect(texte).not.toMatch(/\b0\b|support|MOD-|Promotion/);
    expect(texte).toMatch(/Réseaux Ada Martin Nouveau/);
  });

  test('liste vide : la phrase et « Actualiser » ; échec : le message d\'échec', async () => {
    const recharger = jest.fn();
    liste([], { recharger });
    const vide = await monter(MesCours);
    expect(texteEcrit(vide)).toMatch(/Vos cours apparaissent dès que l’école publie votre emploi du temps/);
    await toucher(vide, /^Actualiser$/);
    expect(recharger).toHaveBeenCalled();
    liste([], { donnees: null, etat: { ...ETAT, erreur: true } });
    expect(texteEcrit(await monter(MesCours))).toMatch(/Vos cours n’ont pas pu s’afficher/);
  });
});

describe('Devoirs à rendre (lot D1)', () => {
  const devoir = (id, titre, date_limite, extra) => ({ id, titre, type: 'fichier', date_limite, rendu: false, en_retard: false, note: null, ...extra });
  const devoirs = [
    devoir(1, 'TP 1', '2020-01-06T23:59:00'), devoir(2, 'TP 2', '2099-01-05T23:59:00'),
    devoir(3, 'Rapport', '2026-12-01T10:00:00', { rendu: true, note: 15.5 }), devoir(4, 'Exposé', '2026-11-01T10:00:00', { rendu: true }), devoir(5, 'Lecture', '2026-10-01T10:00:00', { rendu: true, en_retard: true }),
  ];

  test('page du cours : les devoirs et leur état avant le projet ; au toucher, la fiche du devoir', async () => {
    parametres.classe = '2';
    poserPage({ ...COMPLET, devoirs });
    const rendu = await monter(PageDuCours);
    expect(simple(texteEcrit(rendu))).toMatch(/À rendre TP 1 En retard, à rendre depuis le lun\. 6 janv\., 23 h 59 TP 2 À rendre le lun\. 5 janv\., 23 h 59 Rapport Rendu, note : 15\.5\/20 Exposé Rendu Lecture Rendu en retard Projet : /);
    await toucher(rendu, /^TP 2/);
    expect(routeur.push).toHaveBeenLastCalledWith({ pathname: '/devoir/[id]', params: { id: '2', type: 'fichier' } });
  });

  test('un devoir seul, sans support : la page ne dit pas « encore rien partagé »', async () => {
    parametres.classe = '2';
    poserPage({ espaces: [], documents: [], enseignants: [], devoirs: [devoirs[1]] });
    const texte = texteEcrit(await monter(PageDuCours));
    expect(texte).toMatch(/À rendre TP 2/);
    expect(texte).not.toMatch(/encore rien partagé/);
  });

  test('liste : l\'échéance passe avant les supports ; une date passée ne compte plus', async () => {
    useCours.useListeCours.mockReturnValue({
      donnees: { cours: [cours(1, 'Anglais', { echeances: ['2020-01-06T23:59:00', '2099-01-05T23:59:00'] }), cours(2, 'Réseaux', { echeances: ['2020-01-06T23:59:00'] })] },
      nouveaux: new Set(), supportsNouveaux: { 1: 2, 2: 1 }, etat: ETAT, recharger: jest.fn(), tirer: jest.fn(),
    });
    const texte = simple(texteEcrit(await monter(MesCours)));
    expect(texte).toMatch(/Anglais Ada Martin À rendre le 5 janv\. Réseaux Ada Martin 1 nouveau support/);
    expect(texte).not.toMatch(/2 nouveaux/);
  });
});

describe('Page d\'un cours', () => {
  test('les parties dans l\'ordre du plan, sans onglet', async () => {
    parametres.classe = '2';
    poserPage(COMPLET, cours(2, 'Bases de données', { classes: [{ id_groupe: 4, nom_groupe: 'Promotion', questions_actives: true }] }));
    const rendu = await monter(PageDuCours);
    expect(parRole(rendu, 'tab')).toHaveLength(0);
    expect(entetes(rendu)).toEqual(['Mes cours', 'Bases de données', 'Votre prof', 'Supports', 'À rendre', 'Annonces']);
    const texte = simple(texteEcrit(rendu));
    expect(texte).toMatch(/Prochaine séance Lundi 28 déc\., 8 h 30 Salle B12 Questions de la classe .*Votre prof .*Je travaille/);
    expect(texte).toMatch(/Chapitre 1 2 supports, dont 1 nouveau Chapitre 2 1 support/);
    expect(texte).toMatch(/Projet : Gestion d’une bibliothèque Prochain jalon : Premier rendu/);
    expect(texte.indexOf('Dernière')).toBeLessThan(texte.indexOf('Avant-dernière'));
    expect(texte).not.toMatch(/Ancienne|Séances|encore rien partagé/);
  });

  test('chaque ligne ouvre sa page', async () => {
    parametres.classe = '2-4';
    poserPage(COMPLET);
    const rendu = await monter(PageDuCours);
    await toucher(rendu, /^Prochaine séance/);
    expect(ouvrirSeance).toHaveBeenCalledWith(routeur, expect.objectContaining({ id: 31, start: new Date('2099-12-28T08:30:00') }));
    const adresse = { classe: '2-4', nom: 'Bases de données', ligne: 'MOD-2' };
    await toucher(rendu, /^Ada Martin/);
    expect(routeur.push).toHaveBeenLastCalledWith({ pathname: '/cours/enseignant/[id]', params: { ...adresse, id: '8' } });
    await toucher(rendu, /^Chapitre 1/);
    expect(routeur.push).toHaveBeenLastCalledWith({ pathname: '/cours/supports/[nature]', params: { ...adresse, nature: 'tous', vu: VU, section: '1' } });
    await toucher(rendu, /^Projet : /);
    expect(routeur.push).toHaveBeenLastCalledWith('/projet/7');
    await toucher(rendu, /^Dernière/);
    expect(routeur.push).toHaveBeenLastCalledWith({ pathname: '/annonce/[id]', params: { id: '3' } });
  });

  test('un cours encore vide : une seule phrase, aucune partie vide ; un enseignant sans fiche ne s\'ouvre pas', async () => {
    parametres.classe = '2';
    poserPage({ espaces: [], documents: [], enseignants: [{ id_user: 9, prenom: 'Karim', nom: 'Benali' }] });
    const rendu = await monter(PageDuCours);
    expect(entetes(rendu)).toEqual(['Mes cours', 'Bases de données', 'Votre prof']);
    expect(texteEcrit(rendu)).toMatch(/Votre enseignant n’a encore rien partagé dans ce cours\./);
    expect(texteEcrit(rendu)).not.toMatch(/Voir sa fiche|Prochaine séance/);
    expect(parRole(rendu, 'button').map((b) => b.props.accessibilityLabel)).toEqual(['Retour']);
  });

  test('deux enseignants : une ligne chacun ; plus de cinq sections : les quatre premières, puis tous les supports', async () => {
    parametres.classe = '2';
    const sections = [1, 2, 3, 4, 5, 6].map((n) => section(n, `Chapitre ${n}`, '2026-12-22T10:00:00Z'));
    poserPage({ ...COMPLET, enseignants: [ADA, { id_user: 9, prenom: 'Karim', nom: 'Benali', cv: true }], espaces: [{ ...espaces[0], sections }] });
    const rendu = await monter(PageDuCours);
    expect(entetes(rendu)).toContain('Vos profs');
    expect(texteEcrit(rendu)).toMatch(/Ada Martin .*Karim Benali .*Chapitre 4 .*Voir tous les supports 6 supports, dont 6 nouveaux/);
    expect(texteEcrit(rendu)).not.toMatch(/Chapitre 5/);
    await toucher(rendu, /^Voir tous les supports/);
    expect(routeur.push.mock.lastCall[0].params).not.toHaveProperty('section');
  });

  test('hors ligne : la copie avec son heure, et ses parties', async () => {
    parametres.classe = '2';
    poserPage({ ...COMPLET, misAJour: '2026-12-24T09:15:00' }, undefined, { etat: { ...ETAT, horsLigne: true } });
    const texte = simple(texteEcrit(await monter(PageDuCours)));
    expect(texte).toMatch(/copie enregistrée à 9 h 15/);
    expect(texte).toMatch(/Chapitre 1/);
  });

  test('lien de notification sans nom : celui du serveur ; cours introuvable : la phrase', async () => {
    parametres.classe = '1-2';
    poserPage({ ...COMPLET, espaces: [{ ...espaces[0], cours: { nom_cours: 'Cours du serveur', code_cours: 'S' } }] }, cours(1, '', { code_cours: '' }));
    expect(entetes(await monter(PageDuCours))).toContain('Cours du serveur');
    poserPage(null, null);
    expect(texteEcrit(await monter(PageDuCours))).toMatch(/pas dans votre liste/);
  });

  test.each([['supports'], ['flux'], ['aPropos'], ['questions']])('partie=%s ouvre la page à la hauteur du contenu, jusqu\'à ce que le doigt défile', async (partie) => {
    Object.assign(parametres, { classe: '2', partie });
    poserPage(COMPLET, cours(2, 'Bases de données', { classes: [{ id_groupe: 4, nom_groupe: 'P', questions_actives: true }] }));
    const rendu = await monter(PageDuCours);
    const zone = rendu.root.findByType(ScrollView);
    const scrollTo = jest.spyOn(zone.instance, 'scrollTo').mockImplementation(() => {});
    const [cible, ...autres] = rendu.root.findAll((n) => n.type === View && typeof n.props.onLayout === 'function');
    expect(autres).toHaveLength(0);
    const poser = (y) => act(() => cible.props.onLayout({ nativeEvent: { layout: { y } } }));
    poser(240);
    poser(300);
    expect(scrollTo.mock.calls).toEqual([[{ y: 240, animated: false }], [{ y: 300, animated: false }]]);
    act(() => zone.props.onScrollBeginDrag());
    poser(500);
    expect(scrollTo).toHaveBeenCalledTimes(2);
  });
});

describe('Pages ouvertes depuis le cours', () => {
  test('une section : son titre, ses supports, « Nouveau » et le poids ; un support s\'ouvre', async () => {
    Object.assign(parametres, { classe: '2', nature: 'tous', section: '1', vu: VU });
    poserPage(COMPLET);
    const rendu = await monter(Supports);
    expect(entetes(rendu)).toEqual(['Bases de données', 'Chapitre 1']);
    expect(texteEcrit(rendu)).not.toMatch(/Chapitre 2/);
    expect(parEtiquette(rendu, 'Support 1.0, PDF, 2 Ko')).toHaveLength(1);
    expect(parEtiquette(rendu, 'Support 1.1, PDF, 2 Ko, Nouveau')).toHaveLength(1);
    await toucher(rendu, /^Support 1\.0/);
    expect(ouvrirSupport).toHaveBeenCalledWith(routeur, expect.objectContaining({ id_support: 10 }), 'MOD-2');
  });

  test('tous les supports : rangés par section ; un support retiré le dit et propose la Bibliothèque', async () => {
    Object.assign(parametres, { classe: '2', nature: 'tous', vu: VU });
    poserPage(COMPLET);
    const rendu = await monter(Supports);
    expect(entetes(rendu)).toEqual(['Bases de données', 'Supports', 'Chapitre 1', 'Chapitre 2']);
    ouvrirSupport.mockRejectedValueOnce({ statut: 404 });
    await toucher(rendu, /^Support 2\.0/);
    expect(texteEcrit(rendu)).toMatch(/Ce support n’est plus disponible/);
    await toucher(rendu, /^Ouvrir la Bibliothèque$/);
    expect(routeur.push).toHaveBeenLastCalledWith('/bibliotheque');
  });

  test('la fiche de l\'enseignant : biographie entière, bureau ; un enseignant retiré du cours le dit', async () => {
    Object.assign(parametres, { classe: '2', id: '8' });
    poserPage(COMPLET);
    const rendu = await monter(Fiche);
    expect(entetes(rendu)).toEqual(['Bases de données', 'Ada Martin', 'Biographie', 'Bureau et réception']);
    expect(parEtiquette(rendu, 'Bureau, B214')).toHaveLength(1);
    parametres.id = '99';
    expect(texteEcrit(await monter(Fiche))).toMatch(/Cette fiche n’est plus disponible/);
  });
});
