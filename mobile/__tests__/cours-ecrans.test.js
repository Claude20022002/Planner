// Rôle : écrans du cours de l'étudiant (COU-16) : « Mes cours » et « À faire », les deux onglets d'un cours, la fiche de l'enseignant ; anciens liens, copie hors ligne, interrupteur éteint ; données fictives.
import { bouton, doublerEcrans, parEtiquette, parRole, texteEcrit } from '../aides-test/ecrans';

const routeur = {};
const parametres = {};
const { act, monter } = doublerEcrans(jest, { routeur, parametres });
jest.doMock('../src/apercu/reseau', () => ({ useModeTelechargement: () => 'appui' }));
jest.doMock('../src/documents/fichiers', () => ({ dejaTelecharge: () => null, formatDe: () => ({ format: 'PDF' }), formatTaille: (o) => (o ? `${Math.round(o / 1024)} Ko` : '') }));
jest.doMock('../src/cours/ouvrirSupport', () => ({ ouvrirSupport: jest.fn(() => Promise.resolve()), ouvrirDocumentBibliotheque: jest.fn() }));
jest.doMock('../src/api/ficheCours', () => ({ telechargerCvCours: jest.fn() }));
jest.doMock('../src/seance/ouvrir', () => ({ ouvrirSeance: jest.fn() }));
jest.doMock('../src/cours/useAFaire', () => ({ useAFaire: jest.fn() }));
jest.doMock('../src/cours/useCours', () => ({ useListeCours: jest.fn(), useCoursDeLaListe: jest.fn(), useEspaceCours: jest.fn(), useCopieCours: jest.fn() }));

const useCours = require('../src/cours/useCours');
const { useAFaire } = require('../src/cours/useAFaire');
const { ouvrirSupport } = require('../src/cours/ouvrirSupport');
const { ouvrirSeance } = require('../src/seance/ouvrir');
const MesCours = require('../src/app/cours/index').default;
const PageDuCours = require('../src/app/cours/[classe]').default;
const AFaire = require('../src/app/cours/a-faire').default;
const Fiche = require('../src/app/cours/enseignant/[id]').default;

const ETAT = { chargement: false, erreur: false, horsLigne: false, rafraichit: false };
const VU = '2026-12-20T10:00:00Z';
const ADA = { id_user: 8, prenom: 'Ada', nom: 'Martin', presentation: 'Je travaille sur les bases de données.', bureau: 'B214' };
const cours = (id, nom, extra) => ({ id_cours: id, code_cours: `MOD-${id}`, nom_cours: nom, classes: [{ id_groupe: 4, nom_groupe: 'Promotion', questions_actives: false }], enseignants: [ADA], prochaine_seance: null, ...extra });
const section = (id, titre, ...dates) => ({ id_section: id, titre, supports: dates.map((createdAt, i) => ({ id_support: id * 10 + i, type: 'document', titre: `Support ${id}.${i}`, taille: 2048, type_mime: 'application/pdf', createdAt, auteur: ADA })) });
const devoir = (id, titre, date_limite, extra) => ({ id, titre, id_cours: 2, code_cours: 'MOD-2', nom_cours: 'Bases de données', date_limite, date_fermeture: null, depot_ouvert: true, rendu: false, rendu_le: null, en_retard: false, note: null, donne_le: '2026-12-21T10:00:00Z', theme: null, auteur: ADA, ...extra });
const DEVOIRS = [
  devoir(1, 'TP 1', '2020-01-06T23:59:00', { date_fermeture: '2099-01-07T23:59:00', theme: { id_section: 1, titre: 'Chapitre 1', nature: 'TP' } }),
  devoir(2, 'TP 2', '2099-01-05T23:59:00'),
  devoir(3, 'Rapport', '2026-12-01T10:00:00', { rendu: true, note: 15.5 }),
  devoir(4, 'Exposé', '2026-11-01T10:00:00', { rendu: true, rendu_le: '2026-10-30T10:00:00' }),
  devoir(5, 'Lecture', '2026-10-01T10:00:00', { rendu: true, en_retard: true }),
  devoir(6, 'Oublié', '2020-01-02T23:59:00', { depot_ouvert: false }),
];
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

  test('« À faire », puis les cours par prochaine séance, puis « Sans séance prévue » ; une ligne se lit en une fois et ouvre le cours', async () => {
    const lesCours = [cours(1, 'Anglais'), cours(3, 'Réseaux', { prochaine_seance: { date: '2099-12-30', heure_debut: '14:00', salle: 'C04' } }), cours(2, 'Bases de données', { prochaine_seance: { date: '2099-12-28', heure_debut: '08:30', salle: 'B12' } })];
    liste(lesCours, { donnees: { cours: lesCours, aFaire: { actif: true, devoirs: DEVOIRS } }, supportsNouveaux: { 1: 0, 2: 2, 3: 2 } });
    const rendu = await monter(MesCours);
    expect(parRole(rendu, 'button').map((b) => simple(b.props.accessibilityLabel)).slice(1)).toEqual([
      'À faire, 2 devoirs à rendre, dont 1 en retard',
      'Bases de données, Ada Martin, Promotion, Lun. 28 déc., 8 h 30, B12, À rendre le 5 janv.',
      'Réseaux, Ada Martin, Promotion, Mer. 30 déc., 14 h, C04, 2 nouveaux supports',
      'Anglais, Ada Martin, Promotion',
    ]);
    expect(entetes(rendu)).toEqual(['Mes cours', 'Sans séance prévue']);
    await toucher(rendu, /^Bases de données/);
    expect(routeur.push).toHaveBeenLastCalledWith({ pathname: '/cours/[classe]', params: { classe: '2', nom: 'Bases de données', ligne: 'MOD-2' } });
    await toucher(rendu, /^À faire/);
    expect(routeur.push).toHaveBeenLastCalledWith('/cours/a-faire');
  });

  test('devoirs éteints : pas de ligne « À faire » ; jamais lus : la ligne s\'ouvre sans dire de nombre', async () => {
    liste([cours(1, 'Anglais')], { donnees: { cours: [cours(1, 'Anglais')], aFaire: { actif: false, devoirs: [] } } });
    expect(texteEcrit(await monter(MesCours))).not.toMatch(/À faire/);
    liste([cours(1, 'Anglais')], { donnees: { cours: [cours(1, 'Anglais')], aFaire: { actif: true, devoirs: null } } });
    expect(parEtiquette(await monter(MesCours), 'À faire')).toHaveLength(1);
  });

  test('aucun « 0 support », ni code ; un sondage nouveau dit « Nouveau »', async () => {
    liste([cours(1, 'Anglais'), cours(2, 'Réseaux')], { nouveaux: new Set([2]), supportsNouveaux: { 1: 0, 2: 0 } });
    const texte = texteEcrit(await monter(MesCours));
    expect(texte).not.toMatch(/\b0\b|support|MOD-/);
    expect(texte).toMatch(/Réseaux Ada Martin, Promotion Nouveau/);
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

describe('À faire', () => {
  const poser = (extra) => useAFaire.mockReturnValue({ donnees: { devoirs: DEVOIRS, misAJour: '2026-12-24T09:15:00' }, actif: true, etat: ETAT, recharger: jest.fn(), tirer: jest.fn(), ...extra });

  test('trois groupes ; un dépôt fermé à la fin d\'« En retard » ; chaque ligne nomme son cours et ouvre la fiche du devoir', async () => {
    poser();
    const rendu = await monter(AFaire);
    expect(entetes(rendu)).toEqual(['Mes cours', 'À faire', 'En retard', 'À rendre', 'Rendus']);
    expect(parRole(rendu, 'button').slice(1).map((b) => simple(b.props.accessibilityLabel))).toEqual([
      'TP 1, Bases de données, En retard, dépôt ouvert jusqu’au mer. 7 janv., 23 h 59',
      'Oublié, Bases de données, Non rendu, dépôt fermé',
      'TP 2, Bases de données, À rendre le lun. 5 janv., 23 h 59',
      'Rapport, Bases de données, Rendu, note : 15,5/20',
      'Exposé, Bases de données, Rendu le 30 oct.',
      'Lecture, Bases de données, Rendu en retard',
    ]);
    await toucher(rendu, /^TP 2/);
    expect(routeur.push).toHaveBeenLastCalledWith({ pathname: '/devoir/[id]', params: { id: '2', type: 'fichier' } });
  });

  test('aucun devoir : la phrase ; échec sans copie : « Réessayer » ; hors ligne : la copie et son heure', async () => {
    poser({ donnees: { devoirs: [] } });
    expect(texteEcrit(await monter(AFaire))).toMatch(/Aucun devoir pour le moment/);
    const recharger = jest.fn();
    poser({ donnees: null, etat: { ...ETAT, erreur: true }, recharger });
    const echec = await monter(AFaire);
    expect(texteEcrit(echec)).toMatch(/Vos devoirs n’ont pas pu s’afficher/);
    await toucher(echec, /^Réessayer$/);
    expect(recharger).toHaveBeenCalled();
    poser({ etat: { ...ETAT, erreur: true, horsLigne: true } });
    expect(simple(texteEcrit(await monter(AFaire)))).toMatch(/copie enregistrée à 9 h 15.* TP 1/);
  });
});

describe('Page d\'un cours', () => {
  const adresse = { classe: '2-4', nom: 'Bases de données', ligne: 'MOD-2' };
  const travaux = async (rendu) => toucher(rendu, /^Travaux et devoirs$/);

  test('deux onglets ; le Flux dans l\'ordre du plan, avec les publications de la plus récente à la plus ancienne', async () => {
    parametres.classe = '2-4';
    poserPage({ ...COMPLET, devoirs: DEVOIRS.slice(0, 2) }, cours(2, 'Bases de données', { classes: [{ id_groupe: 4, nom_groupe: 'Promotion', questions_actives: true }] }));
    const rendu = await monter(PageDuCours);
    expect(parRole(rendu, 'tab').map((o) => [o.props.accessibilityLabel, o.props.accessibilityState.selected])).toEqual([['Flux', true], ['Travaux et devoirs', false]]);
    expect(entetes(rendu)).toEqual(['Mes cours', 'Bases de données', 'À venir', 'Publications']);
    const lignes = parRole(rendu, 'button').slice(1).map((b) => simple(b.props.accessibilityLabel));
    expect(lignes).toEqual([
      'Lundi 28 déc., 8 h 30, Prochaine séance, salle B12',
      'Ada Martin, Votre prof',
      expect.stringMatching(/^Questions de la classe/),
      'TP 1, En retard, dépôt ouvert jusqu’au mer. 7 janv., 23 h 59, Nouveau',
      'TP 2, À rendre le lun. 5 janv., 23 h 59, Nouveau',
      expect.stringMatching(/^Annonce : Dernière, Ada Martin/),
      expect.stringMatching(/^Support : Support 1\.1, Ada Martin, .*Nouveau$/),
      expect.stringMatching(/^Annonce : Avant-dernière/),
      expect.stringMatching(/^Support : Support 2\.0/),
      expect.stringMatching(/^Support : Support 1\.0/),
      expect.stringMatching(/^Annonce : Ancienne/),
    ]);
  });

  test('« Travaux et devoirs » : un bloc par thème, ses devoirs puis ses supports, les autres devoirs, le projet ; rien n\'y est deux fois', async () => {
    parametres.classe = '2-4';
    const sections = [{ ...espaces[0].sections[0], nature: 'TP', objectif: 'Écrire une jointure.' }, espaces[0].sections[1]];
    poserPage({ ...COMPLET, espaces: [{ ...espaces[0], sections }], devoirs: DEVOIRS });
    const rendu = await monter(PageDuCours);
    await travaux(rendu);
    expect(entetes(rendu)).toEqual(['Mes cours', 'Bases de données', 'Chapitre 1', 'Chapitre 2', 'Autres devoirs', 'Projet du cours']);
    expect(texteEcrit(rendu)).toMatch(/Chapitre 1 Travaux pratiques Écrire une jointure\. TP 1/);
    const lignes = parRole(rendu, 'button').slice(1).map((b) => simple(b.props.accessibilityLabel));
    expect(lignes.map((l) => l.split(',')[0])).toEqual(['TP 1', 'Support 1.0', 'Support 1.1', 'Support 2.0', 'TP 2', 'Rapport', 'Exposé', 'Lecture', 'Oublié', 'Gestion d’une bibliothèque']);
    expect(lignes[1]).toMatch(/^Support 1\.0, PDF, 2 Ko, 10 déc\.$/);
    expect(lignes[2]).toMatch(/Nouveau$/);
    expect(lignes.at(-1)).toMatch(/Prochain jalon : Premier rendu/);
  });

  test('chaque ligne ouvre son objet, aucune ne le gère', async () => {
    parametres.classe = '2-4';
    poserPage({ ...COMPLET, devoirs: DEVOIRS.slice(0, 3) });
    const rendu = await monter(PageDuCours);
    await toucher(rendu, /Prochaine séance/);
    expect(ouvrirSeance).toHaveBeenCalledWith(routeur, expect.objectContaining({ id: 31, start: new Date('2099-12-28T08:30:00') }));
    const attendus = [
      [/^Ada Martin/, { pathname: '/cours/enseignant/[id]', params: { ...adresse, id: '8' } }],
      [/^TP 2/, { pathname: '/devoir/[id]', params: { id: '2', type: 'fichier' } }],
      [/^Devoir : Rapport/, { pathname: '/devoir/[id]', params: { id: '3', type: 'fichier' } }],
      [/^Annonce : Dernière/, { pathname: '/annonce/[id]', params: { id: '3' } }],
    ];
    for (const [motif, route] of attendus) {
      await toucher(rendu, motif);
      expect(routeur.push).toHaveBeenLastCalledWith(route);
    }
    await toucher(rendu, /^Support : Support 1\.0/);
    expect(ouvrirSupport).toHaveBeenCalledWith(routeur, expect.objectContaining({ id_support: 10 }), 'MOD-2');
    await travaux(rendu);
    await toucher(rendu, /^Gestion d’une bibliothèque/);
    expect(routeur.push).toHaveBeenLastCalledWith('/projet/7');
    expect(bouton(rendu, 'Rendre')).toBeUndefined();
  });

  test('vingt publications, puis les plus anciennes à la demande', async () => {
    parametres.classe = '2';
    const annonces = Array.from({ length: 25 }, (_, i) => ({ id: i + 1, titre: `Annonce ${i + 1}`, date: '2026-12-01', auteur: ADA }));
    poserPage({ espaces: [], documents: [], enseignants: [ADA], annonces });
    const rendu = await monter(PageDuCours);
    const compter = () => parEtiquette(rendu, /^Annonce : /).length;
    expect(compter()).toBe(20);
    await toucher(rendu, /^Voir les publications plus anciennes$/);
    expect(compter()).toBe(25);
    expect(bouton(rendu, 'Voir les publications plus anciennes')).toBeUndefined();
  });

  test('un support qui ne s\'ouvre pas le dit sous sa ligne, dans les deux onglets ; retiré, il propose la Bibliothèque', async () => {
    parametres.classe = '2';
    poserPage(COMPLET);
    const rendu = await monter(PageDuCours);
    ouvrirSupport.mockRejectedValueOnce({ statut: 404 });
    await toucher(rendu, /^Support : Support 2\.0/);
    expect(texteEcrit(rendu)).toMatch(/Support 2\.0 .*Ce support n’est plus disponible.* Support : Support 1\.0/);
    await toucher(rendu, /^Ouvrir la Bibliothèque$/);
    expect(routeur.push).toHaveBeenLastCalledWith('/bibliotheque');
    await travaux(rendu);
    expect(texteEcrit(rendu)).toMatch(/Ce support n’est plus disponible/);
  });

  test('« Travaux et devoirs » dit qu\'il est vide, sauf si la lecture est incomplète', async () => {
    const VIDE = 'Aucun support ni devoir dans ce cours pour le moment.';
    parametres.classe = '2';
    poserPage({ ...COMPLET, espaces: [], projets: [] });
    let rendu = await monter(PageDuCours);
    expect(texteEcrit(rendu)).not.toContain(VIDE);
    await travaux(rendu);
    expect(texteEcrit(rendu)).toContain(VIDE);
    poserPage({ ...COMPLET, espaces: [], projets: [], partiel: true });
    rendu = await monter(PageDuCours);
    await travaux(rendu);
    expect(texteEcrit(rendu)).not.toContain(VIDE);
  });

  test('un cours encore vide : une seule phrase, aucune partie vide', async () => {
    parametres.classe = '2';
    poserPage({ espaces: [], documents: [], enseignants: [{ id_user: 9, prenom: 'Karim', nom: 'Benali' }] });
    const rendu = await monter(PageDuCours);
    expect(entetes(rendu)).toEqual(['Mes cours', 'Bases de données']);
    expect(texteEcrit(rendu)).toMatch(/Votre prof n’a encore rien publié dans ce cours\./);
    expect(parRole(rendu, 'button').map((b) => b.props.accessibilityLabel)).toEqual(['Retour', 'Karim Benali, Votre prof']);
    await travaux(rendu);
    expect(texteEcrit(rendu)).toMatch(/Aucun support ni devoir dans ce cours pour le moment\./);
  });

  test('deux enseignants : une ligne chacun ; un devoir seul suffit à remplir le cours', async () => {
    parametres.classe = '2';
    poserPage({ espaces: [], documents: [], enseignants: [ADA, { id_user: 9, prenom: 'Karim', nom: 'Benali', cv: true }], devoirs: [DEVOIRS[1]] });
    const rendu = await monter(PageDuCours);
    expect(parEtiquette(rendu, /, Votre prof$/)).toHaveLength(2);
    expect(texteEcrit(rendu)).not.toMatch(/encore rien publié/);
    await travaux(rendu);
    expect(entetes(rendu)).toContain('Devoirs');
  });

  test('hors ligne : la copie avec son heure ; une partie non lue le dit et propose de réessayer', async () => {
    parametres.classe = '2';
    poserPage({ ...COMPLET, misAJour: '2026-12-24T09:15:00' }, undefined, { etat: { ...ETAT, horsLigne: true } });
    expect(simple(texteEcrit(await monter(PageDuCours)))).toMatch(/copie enregistrée à 9 h 15.*Support 1\.1/);
    const recharger = jest.fn();
    poserPage({ espaces: [], documents: [], enseignants: [ADA], partiel: true }, undefined, { recharger });
    const rendu = await monter(PageDuCours);
    expect(texteEcrit(rendu)).toMatch(/Une partie de ce cours n’a pas pu s’afficher/);
    expect(texteEcrit(rendu)).not.toMatch(/encore rien publié/);
    await toucher(rendu, /^Réessayer$/);
    expect(recharger).toHaveBeenCalled();
  });

  test('lien de notification sans nom : celui du serveur ; cours introuvable : la phrase, sans onglet', async () => {
    parametres.classe = '1-2';
    poserPage({ ...COMPLET, espaces: [{ ...espaces[0], cours: { nom_cours: 'Cours du serveur', code_cours: 'S' } }] }, cours(1, '', { code_cours: '' }));
    expect(entetes(await monter(PageDuCours))).toContain('Cours du serveur');
    poserPage(null, null);
    const perdu = await monter(PageDuCours);
    expect(texteEcrit(perdu)).toMatch(/pas dans votre liste/);
    expect(parRole(perdu, 'tab')).toHaveLength(0);
  });

  test.each([['supports', 'Travaux et devoirs'], ['flux', 'Flux'], ['aPropos', 'Flux'], ['questions', 'Flux'], [undefined, 'Flux'], ['inconnue', 'Flux']])('partie=%s ouvre l\'onglet %s', async (partie, attendu) => {
    Object.assign(parametres, { classe: '2', ...(partie && { partie }) });
    poserPage(COMPLET);
    const choisi = parRole(await monter(PageDuCours), 'tab').filter((o) => o.props.accessibilityState.selected);
    expect(choisi.map((o) => o.props.accessibilityLabel)).toEqual([attendu]);
  });
});

describe('Fiche ouverte depuis le cours', () => {
  test('la fiche de l\'enseignant : biographie entière, bureau ; un enseignant retiré du cours le dit', async () => {
    Object.assign(parametres, { classe: '2', id: '8' });
    poserPage(COMPLET);
    const rendu = await monter(Fiche);
    expect(entetes(rendu)).toEqual(['Bases de données', 'Ada Martin', 'Biographie', 'Bureau et réception']);
    expect(parEtiquette(rendu, 'Bureau, B214')).toHaveLength(1);
    parametres.id = '99';
    expect(texteEcrit(await monter(Fiche))).toMatch(/Cette fiche n’est plus disponible/);
  });

  test('un prof sans fiche : sa ligne s\'ouvre et la fiche le dit (essai du chef, 28 déc.)', async () => {
    parametres.classe = '2';
    poserPage({ espaces: [], documents: [], enseignants: [{ id_user: 9, prenom: 'Karim', nom: 'Benali' }] });
    await toucher(await monter(PageDuCours), /^Karim Benali/);
    const { pathname, params } = routeur.push.mock.lastCall[0];
    expect(pathname).toBe('/cours/enseignant/[id]');
    Object.assign(parametres, params);
    expect(texteEcrit(await monter(Fiche))).toMatch(/Karim Benali n’a pas encore rempli sa fiche/);
  });

  test('profs non lus : la fiche propose de réessayer, sans dire qu\'elle n\'existe plus', async () => {
    Object.assign(parametres, { classe: '2', id: '8' });
    poserPage({ espaces: [], documents: [], enseignants: [], partiel: true });
    const texte = texteEcrit(await monter(Fiche));
    expect(texte).toMatch(/Une partie de ce cours n’a pas pu s’afficher.*Réessayer/);
    expect(texte).not.toMatch(/plus disponible/);
  });
});
