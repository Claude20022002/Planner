// Rôle : projets de filière côté enseignant (MOB-23, lot 4) : règles du formulaire, filières où il peut créer, liste et « Créer un projet », création en brouillon, publication avec son effet écrit avant, livrables d'un jalon (filtres, refus 403, fichier dans l'aperçu, lien). Données fictives.
import { AccessibilityInfo } from 'react-native';
import { doublerEcrans, texteEcrit } from '../aides-test/ecrans';

const routeur = {};
const parametres = {};
const mockCompte = { utilisateur: { id_user: 5, role: 'enseignant', responsabilites: [2] } };
jest.doMock('../src/auth/AuthContext', () => ({ useAuth: () => ({ etat: 'connecte', utilisateur: mockCompte.utilisateur }) }));
jest.doMock('../src/api/client', () => {
  class ErreurApi extends Error {
    constructor(statut, message) {
      super(message);
      this.statut = statut;
    }
  }
  return { planner: jest.fn(), ErreurApi, entetesAuthentifies: () => ({}), renouvelerJetons: jest.fn() };
});
jest.doMock('../src/api/donnees', () => ({ chargerFilieres: jest.fn(async () => [{ id: 1, code: 'GI', nom: 'Génie informatique' }, { id: 2, code: 'RT', nom: 'Réseaux' }]) }));
const { act, monter } = doublerEcrans(jest, { routeur, parametres });

const client = require('../src/api/client');
const Liste = require('../src/app/projets-enseignant/index').default;
const { peutCreer } = require('../src/app/projets-enseignant/index');
const Nouveau = require('../src/app/projets-enseignant/nouveau').default;
const Fiche = require('../src/app/projets-enseignant/[id]').default;
const { fr } = require('../src/enseignant/projets/textes');
const { CHAMPS_VIDES, corpsProjet, publiable, validerProjet } = require('../src/enseignant/projets/formulaire');
const { filieresDeCreation } = require('../src/enseignant/projets/api');

const TX = fr.projetsEnseignant;
const ANNEES = [{ id: 7, nom: '2026-2027', debut: '2026-09-01', fin: '2027-07-31', active: true }];
const DETAIL = {
  id_projet: 9, titre: 'Capteur fictif', rattachement: { nom_projet_annuel: 'Projet de fin d’année' }, description: 'Un prototype.', gerable: true,
  etat: 'brouillon', gestion: { groupes: [42] }, livrables: { mode_livrable: 'individuel' }, jalons: [{ id_jalon: 3, titre: 'Prototype', description: '', date_jalon: '2027-03-16', type_livrable: 'fichier' }], pieces_jointes: [],
};
// Projet créé au téléphone : sans mode de livrable, le serveur n'envoie ni « livrables » ni « type_livrable » (projetsFiliere.js, detail)
const sansReglage = ({ livrables: _l, ...projet }) => ({ ...projet, jalons: projet.jalons.map(({ type_livrable: _t, ...jalon }) => jalon) });

let reponses;
const serveur = () => {
  client.planner.mockImplementation((chemin, options = {}) => {
    for (const [motif, reponse] of reponses) {
      if (motif.test(`${options.method ?? 'GET'} ${chemin}`)) return typeof reponse === 'function' ? reponse(options.body, chemin) : Promise.resolve(reponse);
    }
    return Promise.resolve(null);
  });
};
const appuyer = async (rendu, libelle) => {
  const trouves = rendu.root.findAll((n) => typeof n.props.onPress === 'function' && n.props.accessibilityLabel === libelle);
  await act(async () => trouves[trouves.length - 1].props.onPress());
  await act(async () => {});
};
const champ = (rendu, libelle) => rendu.root.findAll((n) => typeof n.props.onChangeText === 'function' && n.props.accessibilityLabel === libelle)[0];
const choisir = async (rendu, libelle, valeur) => {
  const c = rendu.root.findAll((n) => typeof n.props.onChoisir === 'function' && n.props.libelle === libelle)[0];
  await act(async () => c.props.onChoisir(valeur));
  await act(async () => {});
};
const appels = (methode, motif) => client.planner.mock.calls.filter(([c, o]) => (o?.method ?? 'GET') === methode && motif.test(c));
const ouvrir = async (Ecran, params = {}) => {
  Object.keys(parametres).forEach((k) => delete parametres[k]);
  Object.assign(parametres, params);
  return monter(Ecran);
};

beforeEach(() => {
  client.planner.mockReset();
  routeur.push.mockClear();
  routeur.replace.mockClear();
  mockCompte.utilisateur = { id_user: 5, role: 'enseignant', responsabilites: [2] };
  reponses = [
    [/^GET \/projets-filiere\?page=1/, { page: 1, limite: 20, total: 21, projets: [{ id_projet: 9, titre: 'Capteur fictif', gerable: true, rattachement: { id_cours: 4, nom_cours: 'Réseaux 1' }, prochain_jalon: { titre: 'Prototype', date_jalon: '2027-03-16' } }] }],
    [/^GET \/projets-filiere\?page=2/, { page: 2, limite: 20, total: 21, projets: [{ id_projet: 8, titre: 'Station météo', gerable: false, rattachement: null, prochain_jalon: null }] }],
    [/^GET \/calendrier\/annees/, [{ id_annee: 7, libelle: '2026-2027', date_debut: '2026-09-01', date_fin: '2027-07-31', active: true }]],
    [/^GET \/cours\?id_filiere=2/, { data: [{ id_cours: 4, nom_cours: 'Réseaux 1' }] }],
    [/^GET \/groupes\?id_filiere=2&id_annee=7/, { data: [{ id_groupe: 42, nom_groupe: 'RT1' }] }],
    [/^POST \/projets-filiere$/, { id_projet: 9 }],
    [/^GET \/projets-filiere\/9$/, DETAIL],
    [/^PATCH \/projets-filiere\/9$/, { ...DETAIL, etat: 'publie' }],
    [/^GET \/projets-filiere\/9\/jalons\/3\/rendus\?.*etat=rendu/, { page: 1, limite: 20, total: 2, rendus: [
      { id_rendu: 31, etat: 'en_retard', canal: 'numerique', retard: true, deposant: { prenom: 'Alice', nom: 'Martin' }, fichier: { nom: 'rapport.pdf', type_mime: 'application/pdf', taille: 2097152 } },
      { id_rendu: 32, etat: 'rendu', canal: 'numerique', deposant: { prenom: 'Bruno', nom: 'Durand' }, lien: 'https://depot.exemple/projet', fichier: null },
    ] }],
    [/^GET \/projets-filiere\/9\/jalons\/3\/rendus\?.*etat=a_rendre/, { page: 1, limite: 20, total: 1, etudiants: [{ id_etudiant: 12, prenom: 'Chloé', nom: 'Petit' }] }],
  ];
  serveur();
  jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => {});
});
afterEach(() => jest.restoreAllMocks());

describe('règles', () => {
  const base = { ...CHAMPS_VIDES, idFiliere: 2, idAnnee: 7, titre: ' Capteur ', idCours: 4, groupes: [42, 42] };

  test('champs requis, rattachement exclusif, jalon complet et dans l’année', () => {
    expect(validerProjet(CHAMPS_VIDES, ANNEES)).toEqual({ filiere: 'filiereRequise', annee: 'anneeRequise', titre: 'titreRequis', rattachement: 'coursRequis' });
    expect(validerProjet({ ...base, type: 'annuel' }, ANNEES)).toEqual({ rattachement: 'nomAnnuelRequis' });
    expect(validerProjet({ ...base, jalonTitre: 'Rendu' }, ANNEES)).toEqual({ jalon: 'jalonIncomplet' });
    expect(validerProjet({ ...base, jalonTitre: 'Rendu', jalonDate: '2027-09-01' }, ANNEES)).toEqual({ jalon: 'jalonHorsAnnee' });
    expect(validerProjet({ ...base, jalonTitre: 'Rendu', jalonDate: '2027-03-16' }, ANNEES)).toEqual({});
  });

  test('corps : brouillon, un seul rattachement, groupes sans doublon, jalon seulement s’il est rempli', () => {
    expect(corpsProjet(base)).toEqual({ id_filiere: 2, id_annee: 7, titre: 'Capteur', id_cours: 4, etat: 'brouillon', groupes: [42], jalons: [] });
    expect(corpsProjet({ ...base, type: 'annuel', nomAnnuel: ' PFA ', jalonTitre: 'Rendu', jalonDate: '2027-03-16' })).toEqual({
      id_filiere: 2, id_annee: 7, titre: 'Capteur', nom_projet_annuel: 'PFA', etat: 'brouillon', groupes: [42], jalons: [{ titre: 'Rendu', date_jalon: '2027-03-16' }],
    });
  });

  test('filières de création et droit de créer, comme le site', () => {
    const filieres = [{ id: 1 }, { id: 2 }];
    expect(filieresDeCreation({ responsabilites: [2] }, filieres)).toEqual([{ id: 2 }]);
    expect(filieresDeCreation({ droits: ['planning.ecrire'], portees: [{ role: 'resp_planification', type: 'ecole' }] }, filieres)).toEqual(filieres);
    expect(filieresDeCreation({}, filieres)).toEqual([]);
    expect(peutCreer({ responsabilites: [2] })).toBe(true);
    expect(peutCreer({ responsabilites: [] })).toBe(false);
  });

  test('publiable : brouillon avec au moins un groupe et un jalon', () => {
    expect(publiable({ etat: 'brouillon', nbGroupes: 1, jalons: [{}] })).toBe(true);
    expect(publiable({ etat: 'brouillon', nbGroupes: 0, jalons: [{}] })).toBe(false);
    expect(publiable({ etat: 'publie', nbGroupes: 1, jalons: [{}] })).toBe(false);
  });
});

describe('Mes projets', () => {
  test('liste, « Créer un projet » pour un responsable, page suivante', async () => {
    const rendu = await ouvrir(Liste);
    const texte = texteEcrit(rendu);
    expect(texte).toContain('Capteur fictif');
    expect(texte).toContain(TX.aGerer);
    expect(texte).toContain(TX.creer);
    await appuyer(rendu, TX.plus);
    expect(texteEcrit(rendu)).toContain('Station météo');
    await appuyer(rendu, 'Capteur fictif');
    expect(routeur.push).toHaveBeenCalledWith('/projets-enseignant/9');
  });

  test('sans filière gérée, pas de « Créer un projet »', async () => {
    mockCompte.utilisateur = { id_user: 5, role: 'enseignant', responsabilites: [] };
    expect(texteEcrit(await ouvrir(Liste))).not.toContain(TX.creer);
  });
});

describe('créer un projet', () => {
  const remplir = async (rendu) => {
    await act(async () => champ(rendu, TX.titreProjet).props.onChangeText('Capteur fictif'));
    await choisir(rendu, TX.cours, 4);
    const groupe = rendu.root.findAll((n) => n.props.accessibilityRole === 'checkbox' && n.props.accessibilityLabel === 'RT1' && typeof n.props.onPress === 'function').pop();
    await act(async () => groupe.props.onPress());
  };

  test('seule la filière gérée est proposée ; le brouillon part, puis la fiche s’ouvre', async () => {
    const rendu = await ouvrir(Nouveau);
    // Les filières sont dans une liste : elle s'ouvre pour être lue
    await appuyer(rendu, `${TX.filiere}, liste de choix, Réseaux`);
    const filieres = rendu.root.findAll((n) => typeof n.type === 'string' && n.props.accessibilityRole === 'radiogroup' && n.props.accessibilityLabel === TX.filiere)[0];
    expect(filieres.findAll((n) => typeof n.type === 'string' && n.props.accessibilityRole === 'radio').map((n) => n.props.accessibilityLabel)).toEqual(['Réseaux']);
    expect(texteEcrit(rendu)).not.toContain('Génie informatique');
    await appuyer(rendu, 'Fermer');
    await remplir(rendu);
    await appuyer(rendu, TX.enregistrer);
    expect(appels('POST', /^\/projets-filiere$/)[0][1].body).toEqual({ id_filiere: 2, id_annee: 7, titre: 'Capteur fictif', id_cours: 4, etat: 'brouillon', groupes: [42], jalons: [] });
    expect(routeur.replace).toHaveBeenCalledWith({ pathname: '/projets-enseignant/9', params: { cree: '1' } });
  });

  test('titre manquant : rien ne part ; refus 403 : sa phrase, la saisie reste', async () => {
    const rendu = await ouvrir(Nouveau);
    await appuyer(rendu, TX.enregistrer);
    expect(texteEcrit(rendu)).toContain(TX.titreRequis);
    expect(appels('POST', /^\/projets-filiere$/)).toHaveLength(0);
    reponses.unshift([/^POST \/projets-filiere$/, () => Promise.reject(new client.ErreurApi(403, 'Vous ne pouvez pas gérer les projets de cette filière.'))]);
    await remplir(rendu);
    await appuyer(rendu, TX.enregistrer);
    expect(champ(rendu, TX.titreProjet).props.value).toBe('Capteur fictif');
    expect(routeur.replace).not.toHaveBeenCalled();
  });
});

describe('fiche du projet', () => {
  test('reçu du brouillon ; l’effet de la publication est écrit avant le bouton ; publier envoie l’état', async () => {
    const rendu = await ouvrir(Fiche, { id: '9', cree: '1' });
    const texte = texteEcrit(rendu);
    expect(texte).toContain(TX.brouillonEnregistre);
    expect(texte.indexOf(TX.effetPublication)).toBeGreaterThan(-1);
    expect(texte.indexOf(TX.effetPublication)).toBeLessThan(texte.indexOf(TX.publier));
    await appuyer(rendu, TX.publier);
    expect(appels('PATCH', /^\/projets-filiere\/9$/)[0][1].body).toEqual({ etat: 'publie' });
    expect(texteEcrit(rendu)).toContain(TX.projetPublie);
  });

  test('publié, puis une relecture ratée et reprise : la réussite n’est annoncée qu’une fois', async () => {
    let panne = false;
    reponses.unshift(
      [/^PATCH \/projets-filiere\/9$/, () => { panne = true; return Promise.resolve({ ...DETAIL, etat: 'publie' }); }],
      [/^GET \/projets-filiere\/9$/, () => (panne ? Promise.reject(new Error('coupé')) : Promise.resolve(DETAIL))],
    );
    const rendu = await ouvrir(Fiche, { id: '9' });
    AccessibilityInfo.announceForAccessibility.mockClear(); // le test d'avant publie aussi
    await appuyer(rendu, TX.publier);
    panne = false;
    await appuyer(rendu, 'Réessayer');
    expect(texteEcrit(rendu)).toContain('Capteur fictif');
    expect(texteEcrit(rendu)).not.toContain(TX.projetPublie);
    expect(AccessibilityInfo.announceForAccessibility.mock.calls.filter(([dit]) => dit === TX.projetPublie).length).toBeLessThanOrEqual(1);
  });

  test('sans groupe, la publication n’est pas proposée et dit pourquoi', async () => {
    reponses.unshift([/^GET \/projets-filiere\/9$/, { ...DETAIL, gestion: { groupes: [] } }]);
    const texte = texteEcrit(await ouvrir(Fiche, { id: '9' }));
    expect(texte).toContain(TX.publicationImpossible);
    expect(texte).not.toContain(TX.effetPublication);
  });

  test('livrables : rendus avec le retard, fichier dans l’aperçu, lien, puis « À rendre »', async () => {
    const rendu = await ouvrir(Fiche, { id: '9' });
    await appuyer(rendu, `${TX.livrables}, Prototype`);
    const texte = texteEcrit(rendu);
    expect(texte).toContain('Alice Martin');
    expect(texte).toContain('rapport.pdf, en retard');
    await appuyer(rendu, 'Télécharger (2,0 Mo)');
    expect(routeur.push).toHaveBeenCalledWith(expect.objectContaining({ pathname: '/apercu', params: expect.objectContaining({ source: 'projet-rendu', id: '9', jalon: '3', rendu: '31' }) }));
    expect(texteEcrit(rendu)).toContain(TX.ouvrirLien);
    await choisir(rendu, 'Prototype', 'a_rendre');
    expect(texteEcrit(rendu)).toContain('Chloé Petit');
  });

  test('projet créé au téléphone, sans livrable réglé : la phrase le dit, sans bouton ni appel ; le renvoi au site seulement si le projet est gérable', async () => {
    reponses.unshift([/^GET \/projets-filiere\/9$/, sansReglage(DETAIL)], [/rendus\?/, () => Promise.reject(new client.ErreurApi(404, 'Projet ou fichier introuvable'))]);
    const texte = texteEcrit(await ouvrir(Fiche, { id: '9' }));
    expect(texte).toContain(TX.sansLivrable);
    expect(texte).toContain(TX.demanderSurSite);
    expect(texte).not.toContain(TX.livrables);
    expect(texte).not.toContain(TX.rendusEchec);
    expect(appels('GET', /rendus/)).toHaveLength(0);
    const { gestion: _g, ...lecteur } = sansReglage(DETAIL);
    reponses.unshift([/^GET \/projets-filiere\/9$/, { ...lecteur, etat: undefined, gerable: false }]);
    const lu = texteEcrit(await ouvrir(Fiche, { id: '9' }));
    expect(lu).toContain(TX.sansLivrable);
    expect(lu).not.toContain(TX.demanderSurSite);
  });

  test('livrables activés, type nul : la phrase remplace le bouton', async () => {
    reponses.unshift([/^GET \/projets-filiere\/9$/, { ...DETAIL, jalons: [{ ...DETAIL.jalons[0], type_livrable: null }] }]);
    const texte = texteEcrit(await ouvrir(Fiche, { id: '9' }));
    expect(texte).toContain(TX.sansLivrable);
    expect(texte).not.toContain(TX.livrables);
  });

  test('un seul jalon sur deux attend un livrable : un bouton, une phrase', async () => {
    const jalons = [...DETAIL.jalons, { id_jalon: 4, titre: 'Soutenance', description: '', date_jalon: '2027-04-20', type_livrable: null }];
    reponses.unshift([/^GET \/projets-filiere\/9$/, { ...DETAIL, jalons }]);
    const rendu = await ouvrir(Fiche, { id: '9' });
    const boutons = (titre) => rendu.root.findAll((n) => typeof n.props.onPress === 'function' && n.props.accessibilityLabel === `${TX.livrables}, ${titre}`);
    expect(boutons('Prototype').length).toBeGreaterThan(0);
    expect(boutons('Soutenance')).toHaveLength(0);
    expect(texteEcrit(rendu).split(TX.sansLivrable)).toHaveLength(2);
  });

  test('réponse hors contrat (livrables activés, type absent) : le bouton reste', async () => {
    reponses.unshift([/^GET \/projets-filiere\/9$/, { ...sansReglage(DETAIL), livrables: DETAIL.livrables }]);
    const texte = texteEcrit(await ouvrir(Fiche, { id: '9' }));
    expect(texte).toContain(TX.livrables);
    expect(texte).not.toContain(TX.sansLivrable);
  });

  test('livrables refusés (403) : la phrase dit qui peut les voir', async () => {
    reponses.unshift([/rendus\?/, () => Promise.reject(new client.ErreurApi(403, 'Projet ou fichier introuvable'))]);
    const rendu = await ouvrir(Fiche, { id: '9' });
    await appuyer(rendu, `${TX.livrables}, Prototype`);
    expect(texteEcrit(rendu)).toContain(TX.rendusInterdits);
  });
});
