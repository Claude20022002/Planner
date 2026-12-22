// Rôle : espace de cours enseignant sur téléphone (MOB-16, lot 1a) : feuille Applications à une tuile Classes, liste Mes classes (couples cours et groupe), espace d'une classe (Fil, Supports de cours), accès perdu, réponses périmées, textes français et anglais.
import fs from 'fs';
import path from 'path';
import React from 'react';
import { Linking, Text } from 'react-native';
import { bouton, doublerEcrans, parEtiquette, parRole, texteEcrit } from '../aides-test/ecrans';

const routeur = { setParams: jest.fn() };
const parametres = {};
jest.mock('../src/verre/Verre', () => ({ FondFlou: () => null, Verre: () => null, useMargeOnglets: () => 0 }));
jest.mock('react-native-svg/css', () => {
  const { View } = require('react-native');
  return { LocalSvg: ({ asset }) => <View testID="logo-module" asset={asset} /> };
});
jest.doMock('../src/etudes/justificatifsC', () => ({ sonderAbsences: jest.fn(async () => true) }));
jest.doMock('../src/projets/api', () => ({ sonderProjets: jest.fn(async () => true) }));
jest.doMock('../src/documents/fichiers', () => ({ dejaTelecharge: () => false, formatDe: () => ({ format: 'PDF' }), formatTaille: (o) => (o ? `${Math.round(o / 1024)} Ko` : '') }));
jest.doMock('../src/api/client', () => ({ planner: jest.fn() }));
jest.doMock('../src/api/donnees', () => ({ chargerEspaceCours: jest.fn(), lienSupport: jest.fn() }));
const { act, monter } = doublerEcrans(jest, { routeur, parametres });

const i18n = require('../src/i18n').default;
const navigation = require('../src/navigation/applications');
const client = require('../src/api/client');
const donnees = require('../src/api/donnees');
const absences = require('../src/etudes/justificatifsC');
const projets = require('../src/projets/api');
const FeuilleApplications = require('../src/navigation/FeuilleApplications').default;
const MesClasses = require('../src/app/classe-enseignant/index').default;
const ClasseEnseignant = require('../src/app/classe-enseignant/[classe]').default;
const { classerErreurClasses, useClasseEnseignant } = require('../src/enseignant/classes/useClasses');
const { RUBRIQUES_ENSEIGNANT } = require('../src/enseignant/applications');
const { textesCours } = require('../src/cours/textes');

const recent = new Date(Date.now() - 2 * 864e5).toISOString();
const classe = (idGroupe, nomGroupe) => ({ id_cours: 10, code_cours: 'MOD-A', nom_cours: 'Cours fictif', id_groupe: idGroupe, nom_groupe: nomGroupe, effectif: 20 });
const supportDoc = { id_support: 41, type: 'document', titre: 'Support un', type_mime: 'application/pdf', taille: 2048, ordre: 1, visible: true, createdAt: recent };
const supportLien = { id_support: 42, type: 'lien', titre: 'Lien un', url: 'https://exemple.test/cours', ordre: 2, visible: true, createdAt: recent };
const espaceDe = (idCours, idGroupe, nom, supports = []) => ({
  classe: { id_cours: idCours, code_cours: 'MOD-A', nom_cours: nom, id_groupe: idGroupe, nom_groupe: 'TD1' },
  gere: true,
  sections: supports.length ? [{ id_section: 7, titre: 'Chapitre fictif', visible: true, supports }] : [],
});
const espace = espaceDe(10, 3, 'Cours fictif', [supportDoc]);
const entetes = (rendu) => parRole(rendu, 'header').map((n) => [n.props.children].flat().join(''));
/** Zone appuyable (Appui) dont l'étiquette lue suit le motif */
const appui = (rendu, motif) => rendu.root.findAll((n) => typeof n.props.onPress === 'function' && motif.test(n.props.accessibilityLabel ?? ''))[0];

const ouvrirFeuille = async (props) => {
  const rendu = await monter(FeuilleApplications, props);
  await act(async () => navigation.ouvrirApplications());
  await act(async () => {});
  return rendu;
};
const monterEspace = async (extra = {}) => {
  Object.assign(parametres, { classe: '10-3', nom: 'Cours fictif', ligne: 'MOD-A', groupe: 'TD1', ...extra });
  return monter(ClasseEnseignant);
};

beforeEach(() => {
  jest.clearAllMocks();
  for (const cle of Object.keys(parametres)) delete parametres[cle];
  i18n.changeLanguage('fr');
  client.planner.mockReset();
  client.planner.mockResolvedValue([]);
  donnees.chargerEspaceCours.mockReset();
  donnees.lienSupport.mockReset();
  donnees.lienSupport.mockResolvedValue('https://exemple.test/support');
});
afterEach(() => {
  act(() => navigation.fermerApplications());
  act(() => { i18n.changeLanguage('fr'); });
});

describe('feuille Applications', () => {
  test('enseignant : une seule tuile Classes, sans Études ni Ressources ni sondes étudiantes', async () => {
    const rendu = await ouvrirFeuille({ role: 'enseignant' });
    expect(texteEcrit(rendu)).toContain('Classes');
    expect(texteEcrit(rendu)).not.toMatch(/Études|Ressources|Absences|Cours/);
    expect(entetes(rendu)).toEqual(['Applications']);
    expect(absences.sonderAbsences).not.toHaveBeenCalled();
    expect(projets.sonderProjets).not.toHaveBeenCalled();
    const icones = rendu.root.findAll((n) => typeof n.type === 'string' && n.type.startsWith('icone-')).map((n) => n.type);
    expect(icones).toContain('icone-school');
    expect(icones.filter((t) => t !== 'icone-x' && t !== 'icone-school')).toEqual([]);
    expect(rendu.root.findAll((n) => n.props.testID === 'logo-module' && typeof n.type === 'string')).toHaveLength(0);
    const titres = rendu.root.findAll((n) => n.props.adjustsFontSizeToFit === true).map((n) => n.props.children);
    expect([...new Set(titres)]).toEqual(['Classes']);
  });

  test('enseignant : la tuile Classes pousse /classe-enseignant puis ferme la feuille', async () => {
    const rendu = await ouvrirFeuille({ role: 'enseignant' });
    await act(async () => bouton(rendu, 'Mes classes. Les cours et les groupes qui vous sont confiés').props.onPress());
    expect(routeur.push).toHaveBeenLastCalledWith('/classe-enseignant');
    expect(navigation.applicationsOuvertes()).toBe(false);
  });

  test('étudiant : la feuille reste Études puis Ressources, avec ses sondes', async () => {
    const rendu = await ouvrirFeuille();
    expect(entetes(rendu)).toEqual(['Applications', 'Études', 'Ressources']);
    expect(texteEcrit(rendu)).toContain('Cours');
    expect(absences.sonderAbsences).toHaveBeenCalled();
    expect(projets.sonderProjets).toHaveBeenCalled();
    expect(texteEcrit(rendu)).not.toContain('Classes');
  });

  test('une seule rubrique enseignant, Classes, avec ses textes et ses écrans en français et en anglais', () => {
    expect(RUBRIQUES_ENSEIGNANT).toEqual([{ cle: 'classes', chemin: '/classe-enseignant' }]);
    for (const langue of ['fr', 'en']) {
      for (const champ of ['titre', 'aide']) expect(i18n.exists(`app.rubriques.classes.${champ}`, { lng: langue })).toBe(true);
      expect(i18n.exists('app.applications.noms.classes', { lng: langue })).toBe(true);
    }
    const app = path.join(__dirname, '..', 'src', 'app', 'classe-enseignant');
    expect(fs.existsSync(path.join(app, 'index.jsx'))).toBe(true);
    expect(fs.existsSync(path.join(app, '[classe].jsx'))).toBe(true);
  });

  test('le layout déclare Applications pour tous, sans scan pour l’enseignant, et passe le rôle à la feuille', () => {
    const layout = fs.readFileSync(path.join(__dirname, '..', 'src', 'app', '(onglets)', '_layout.jsx'), 'utf8');
    expect(layout).toMatch(/\{enseignant \? null : \(\s*<Tabs\.Screen\s+name="scan"/);
    expect(layout).not.toMatch(/\{enseignant \? null : \(\s*<Tabs\.Screen\s+name="applications"/);
    expect(layout).toMatch(/<FeuilleApplications role=\{role\} \/>/);
    expect(layout).not.toMatch(/\{enseignant \? null : <FeuilleApplications/);
  });
});

describe('Mes classes', () => {
  test('un couple cours et groupe par ligne ; deux groupes du même cours ont chacun leur ligne et leur adresse', async () => {
    client.planner.mockResolvedValue([classe(3, 'TD1'), classe(4, 'TD2')]);
    const rendu = await monter(MesClasses);
    expect(client.planner).toHaveBeenCalledWith('/enseignants/mes-classes');
    const texte = texteEcrit(rendu);
    expect(texte).toContain('Mes classes');
    expect(texte).toContain('Cours fictif');
    expect(texte).toContain('Groupe TD1');
    expect(texte).toContain('Groupe TD2');
    expect(parEtiquette(rendu, 'Cours fictif, Groupe TD1')).toHaveLength(1);
    expect(parEtiquette(rendu, 'Cours fictif, Groupe TD2')).toHaveLength(1);
    await act(async () => bouton(rendu, 'Cours fictif, Groupe TD2').props.onPress());
    expect(routeur.push).toHaveBeenLastCalledWith({
      pathname: '/classe-enseignant/[classe]',
      params: { classe: '10-4', nom: 'Cours fictif', ligne: 'MOD-A', groupe: 'TD2' },
    });
  });

  test('liste vide : la phrase et Actualiser relance la lecture', async () => {
    client.planner.mockResolvedValueOnce([]).mockResolvedValueOnce([classe(3, 'TD1')]);
    const rendu = await monter(MesClasses);
    expect(texteEcrit(rendu)).toContain('Aucune classe ne vous est attribuée.');
    await act(async () => bouton(rendu, 'Actualiser').props.onPress());
    await act(async () => {});
    expect(client.planner).toHaveBeenCalledTimes(2);
    expect(texteEcrit(rendu)).toContain('Groupe TD1');
  });

  test('hors ligne : la phrase et Réessayer relance ; échec serveur : le message d’échec', async () => {
    client.planner.mockRejectedValueOnce({ code: 'RESEAU' }).mockResolvedValueOnce([classe(3, 'TD1')]);
    const rendu = await monter(MesClasses);
    expect(texteEcrit(rendu)).toContain('Pas de connexion. Réessayez une fois en ligne.');
    await act(async () => bouton(rendu, 'Réessayer').props.onPress());
    await act(async () => {});
    expect(texteEcrit(rendu)).toContain('Groupe TD1');
    client.planner.mockRejectedValueOnce({ statut: 500 });
    const echec = await monter(MesClasses);
    expect(texteEcrit(echec)).toContain('Vos classes n’ont pas pu s’afficher. Vérifiez votre connexion, puis réessayez.');
    expect(bouton(echec, 'Réessayer')).toBeDefined();
  });
});

describe('Espace d’une classe', () => {
  test('ouvre sur Fil : le nom du cours, le groupe, les pastilles Fil et Supports de cours ; un support récent s’y ouvre dans l’aperçu', async () => {
    donnees.chargerEspaceCours.mockResolvedValue(espace);
    const rendu = await monterEspace();
    expect(donnees.chargerEspaceCours).toHaveBeenCalledWith(10, 3);
    expect(texteEcrit(rendu)).toContain('Cours fictif');
    expect(texteEcrit(rendu)).toContain('Groupe TD1');
    const pastilles = parRole(rendu, 'tab');
    expect(pastilles.map((o) => [o.props.accessibilityLabel, o.props.accessibilityState.selected])).toEqual([['Fil', true], ['Supports de cours', false]]);
    await act(async () => bouton(rendu, 'Supports de cours').props.onPress());
    expect(routeur.setParams).toHaveBeenCalledWith({ partie: 'supports' });
    expect(parEtiquette(rendu, /^Support un\. Nouveau support de cours/)).toHaveLength(1);
    await act(async () => appui(rendu, /^Support un\. /).props.onPress());
    expect(routeur.push).toHaveBeenLastCalledWith({ pathname: '/apercu', params: { source: 'support', id: '41', titre: 'Support un', mime: 'application/pdf', taille: '2048' } });
  });

  test('Supports de cours : le support avec son format et son poids ; une classe sans support le dit', async () => {
    donnees.chargerEspaceCours.mockResolvedValue(espace);
    const rendu = await monterEspace({ partie: 'supports' });
    expect(texteEcrit(rendu)).toContain('Chapitre fictif');
    expect(parEtiquette(rendu, 'Support un, PDF, 2 Ko')).toHaveLength(1);
    await act(async () => bouton(rendu, 'Support un, PDF, 2 Ko').props.onPress());
    expect(routeur.push).toHaveBeenLastCalledWith({ pathname: '/apercu', params: { source: 'support', id: '41', titre: 'Support un', mime: 'application/pdf', taille: '2048' } });
    donnees.chargerEspaceCours.mockResolvedValue(espaceDe(10, 3, 'Cours fictif', []));
    const vide = await monterEspace({ partie: 'supports' });
    expect(texteEcrit(vide)).toContain('Aucun support dans cette classe pour le moment.');
  });

  test('Fil sans nouveauté depuis 30 jours : la phrase, aucun élément du fil', async () => {
    const ancien = { ...supportDoc, id_support: 40, createdAt: new Date(Date.now() - 40 * 864e5).toISOString() };
    donnees.chargerEspaceCours.mockResolvedValue(espaceDe(10, 3, 'Cours fictif', [ancien]));
    const rendu = await monterEspace();
    expect(texteEcrit(rendu)).toContain('Aucune nouveauté pour le moment.');
    expect(parEtiquette(rendu, /^Support un\. /)).toHaveLength(0);
  });

  test('accès perdu (403 ou 404) : la phrase, sans pastilles ni Réessayer ; un cours sans groupe n’appelle pas le serveur', async () => {
    donnees.chargerEspaceCours.mockRejectedValueOnce({ statut: 403 });
    const rendu = await monterEspace();
    expect(texteEcrit(rendu)).toContain('Vous n’avez plus accès à cette classe.');
    expect(parRole(rendu, 'tab')).toHaveLength(0);
    expect(bouton(rendu, 'Réessayer')).toBeUndefined();
    donnees.chargerEspaceCours.mockRejectedValueOnce({ statut: 404 });
    const introuvable = await monterEspace();
    expect(texteEcrit(introuvable)).toContain('Vous n’avez plus accès à cette classe.');
    const appels = donnees.chargerEspaceCours.mock.calls.length;
    const sansGroupe = await monterEspace({ classe: '10' });
    expect(donnees.chargerEspaceCours.mock.calls.length).toBe(appels);
    expect(texteEcrit(sansGroupe)).toContain('Vous n’avez plus accès à cette classe.');
  });

  test('hors ligne puis Réessayer : la lecture repart et affiche la classe ; échec serveur : le message d’échec', async () => {
    donnees.chargerEspaceCours.mockRejectedValueOnce({ code: 'RESEAU' }).mockResolvedValueOnce(espace);
    const rendu = await monterEspace();
    expect(texteEcrit(rendu)).toContain('Pas de connexion. Réessayez une fois en ligne.');
    await act(async () => bouton(rendu, 'Réessayer').props.onPress());
    await act(async () => {});
    expect(parRole(rendu, 'tab').map((o) => o.props.accessibilityLabel)).toEqual(['Fil', 'Supports de cours']);
    expect(texteEcrit(rendu)).toContain('Support un');
    donnees.chargerEspaceCours.mockRejectedValueOnce({ statut: 500 });
    const echec = await monterEspace();
    expect(texteEcrit(echec)).toContain(textesCours('fr').espace.echec);
  });

  test('un lien qui ne s’obtient pas : le message hors ligne puis Réessayer rouvre le support', async () => {
    donnees.chargerEspaceCours.mockResolvedValue(espaceDe(10, 3, 'Cours fictif', [supportLien]));
    donnees.lienSupport.mockRejectedValueOnce({ code: 'RESEAU' }).mockResolvedValueOnce('https://exemple.test/lien');
    const ouvrir = jest.spyOn(Linking, 'openURL').mockResolvedValue(true);
    const rendu = await monterEspace({ partie: 'supports' });
    await act(async () => bouton(rendu, 'Lien un, Lien').props.onPress());
    await act(async () => {});
    expect(donnees.lienSupport).toHaveBeenCalledWith(42);
    expect(texteEcrit(rendu)).toContain(textesCours('fr').supports.horsLigne);
    await act(async () => bouton(rendu, 'Réessayer').props.onPress());
    await act(async () => {});
    expect(donnees.lienSupport).toHaveBeenCalledTimes(2);
    expect(ouvrir).toHaveBeenCalledWith('https://exemple.test/lien');
    ouvrir.mockRestore();
  });

  test('support retiré (404) : la phrase et le bouton Bibliothèque', async () => {
    donnees.chargerEspaceCours.mockResolvedValue(espaceDe(10, 3, 'Cours fictif', [supportLien]));
    donnees.lienSupport.mockRejectedValueOnce({ statut: 404 });
    const rendu = await monterEspace({ partie: 'supports' });
    await act(async () => bouton(rendu, 'Lien un, Lien').props.onPress());
    await act(async () => {});
    expect(texteEcrit(rendu)).toContain(textesCours('fr').supports.retire);
    const action = bouton(rendu, textesCours('fr').supports.ouvrirBibliotheque);
    expect(action).toBeDefined();
    await act(async () => action.props.onPress());
    expect(routeur.push).toHaveBeenLastCalledWith('/bibliotheque');
  });
});

describe('en anglais', () => {
  test('les mêmes écrans : My classes, Group, Stream, Course materials', async () => {
    i18n.changeLanguage('en');
    client.planner.mockResolvedValue([classe(3, 'TD1')]);
    const liste = await monter(MesClasses);
    expect(texteEcrit(liste)).toContain('My classes');
    expect(texteEcrit(liste)).toContain('Group TD1');
    donnees.chargerEspaceCours.mockResolvedValue(espace);
    const rendu = await monterEspace();
    expect(parRole(rendu, 'tab').map((o) => o.props.accessibilityLabel)).toEqual(['Stream', 'Course materials']);
    expect(texteEcrit(rendu)).toContain('Group TD1');
    donnees.chargerEspaceCours.mockResolvedValue(espaceDe(10, 3, 'Cours fictif', []));
    const vide = await monterEspace();
    expect(texteEcrit(vide)).toContain('No updates yet.');
    donnees.chargerEspaceCours.mockResolvedValue(espaceDe(10, 3, 'Cours fictif', []));
    const supports = await monterEspace({ partie: 'supports' });
    expect(texteEcrit(supports)).toContain('No materials in this class yet.');
  });
});

describe('useClasseEnseignant et classement des erreurs', () => {
  const Sonde = ({ idCours, idGroupe }) => {
    const { espace: lu, etat } = useClasseEnseignant(idCours, idGroupe);
    return <Text>{`${lu?.classe?.nom_cours ?? '-'}|${etat.erreur ?? '-'}`}</Text>;
  };
  const differe = () => {
    let resoudre;
    let rejeter;
    const promesse = new Promise((res, rej) => { resoudre = res; rejeter = rej; });
    return { promesse, resoudre, rejeter };
  };

  test('classe les erreurs : 403 et 404 accès perdu, réseau hors ligne, le reste échec', () => {
    expect(classerErreurClasses({ statut: 403 })).toBe('accesPerdu');
    expect(classerErreurClasses({ status: 404 })).toBe('accesPerdu');
    expect(classerErreurClasses({ code: 'RESEAU' })).toBe('horsLigne');
    expect(classerErreurClasses({ statut: 0 })).toBe('horsLigne');
    expect(classerErreurClasses({ statut: 500 })).toBe('echec');
    expect(classerErreurClasses(new Error('inconnue'))).toBe('echec');
  });

  test('un couple incomplet n’interroge pas le serveur : accès perdu', async () => {
    const rendu = await monter(Sonde, { idCours: null, idGroupe: null });
    expect(donnees.chargerEspaceCours).not.toHaveBeenCalled();
    expect(texteEcrit(rendu)).toBe('-|accesPerdu');
  });

  test('une réponse de l’ancienne classe arrivée après un changement est ignorée', async () => {
    const d1 = differe();
    const d2 = differe();
    donnees.chargerEspaceCours.mockImplementationOnce(() => d1.promesse).mockImplementationOnce(() => d2.promesse);
    const rendu = await monter(Sonde, { idCours: 10, idGroupe: 3 });
    await act(async () => { rendu.update(<Sonde idCours={10} idGroupe={4} />); });
    await act(async () => { d2.resoudre(espaceDe(10, 4, 'Cours B')); await Promise.resolve(); });
    expect(texteEcrit(rendu)).toContain('Cours B|-');
    await act(async () => { d1.resoudre(espaceDe(10, 3, 'Cours A')); await Promise.resolve(); });
    expect(texteEcrit(rendu)).toBe('Cours B|-');
  });

  test('le rejet périmé d’une ancienne classe est ignoré lui aussi', async () => {
    const d1 = differe();
    const d2 = differe();
    donnees.chargerEspaceCours.mockImplementationOnce(() => d1.promesse).mockImplementationOnce(() => d2.promesse);
    const rendu = await monter(Sonde, { idCours: 10, idGroupe: 3 });
    await act(async () => { rendu.update(<Sonde idCours={10} idGroupe={4} />); });
    await act(async () => { d1.rejeter({ statut: 500 }); await Promise.resolve(); });
    expect(texteEcrit(rendu)).toBe('-|-');
    await act(async () => { d2.resoudre(espaceDe(10, 4, 'Cours B')); await Promise.resolve(); });
    expect(texteEcrit(rendu)).toBe('Cours B|-');
  });
});
