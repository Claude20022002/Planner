// Rôle : vérifier à l’écran la sélection, le dépôt et le bilan de plusieurs fichiers.
import React from 'react';
import { act, create } from 'react-test-renderer';
import { Text } from 'react-native';
jest.mock('react-native-reanimated', () => require('../aides-test/animation'));
jest.mock('lucide-react-native/icons/check', () => () => null);
jest.mock('../src/ui/haptique', () => ({ reussir: jest.fn(), toucher: jest.fn() }));
jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (cle, vars = {}) => {
      const { fr } = require('../src/classes/textes');
      const nom = String(cle).replace('app.classes.', '').replace('app.tableau.', '');
      const texte = fr.classes[nom] ?? (cle === 'app.envoi.arreter' ? 'Arrêter' : cle);
      return String(texte).replace(/\{\{(\w+)\}\}/g, (_, v) => String(vars[v] ?? ''));
    },
    i18n: { language: 'fr' },
  }),
}));
jest.mock('../src/theme', () => ({ useTheme: () => ({ couleurs: { accent: 'a', lettre: 'l', lettreAttenuee: 'la', filet: 'f', surAccent: 's' } }) }));
jest.mock('../src/ui/Appui', () => {
  const { View } = require('react-native');
  return ({ children, className, exterieur, haptique, ...props }) => <View {...props}>{children}</View>;
});
jest.mock('../src/formulaire/ChampTexte', () => {
  const { Text, View } = require('react-native');
  return ({ libelle }) => <View><Text>{libelle}</Text></View>;
});
jest.mock('../src/formulaire/BoutonEnvoi', () => {
  const { Text, View } = require('react-native');
  return ({ titre, onPress }) => <View accessibilityRole="button" accessibilityLabel={titre} onPress={onPress}><Text>{titre}</Text></View>;
});
jest.mock('../src/ui/BoutonEntete', () => () => null);
jest.mock('../src/enseignant/supports/FeuilleSection', () => () => null);
jest.mock('../src/enseignant/supports/CopieSections', () => () => null);
jest.mock('lucide-react-native/icons/pencil', () => () => null);
jest.mock('../src/ui/EtatLecture', () => {
  const { Text } = require('react-native');
  return ({ phrase }) => (phrase ? <Text>{phrase}</Text> : null);
});
jest.mock('../src/ui/ProgressionEnvoi', () => () => null);

jest.mock('../src/classes/api', () => ({
  creerSection: jest.fn(),
  lecteursDuSupport: jest.fn(async () => []),
  TITRES_SECTIONS: ['Cours', 'TP', 'TD'],
  publierSupport: jest.fn(),
}));
jest.mock('../src/classes/choix', () => ({ choisirFichiersSupports: jest.fn() }));
jest.mock('../src/classes/depot', () => ({
  cleRefusDepot: () => 'app.classes.fichierRefuse',
  reponsePerdue: (erreur) => erreur.code === 'RESEAU',
  deposerFichier: jest.fn(),
}));
const { creerSection, publierSupport } = require('../src/classes/api');
const { choisirFichiersSupports } = require('../src/classes/choix');
const { deposerFichier } = require('../src/classes/depot');
const PartieSupportsEnseignant = require('../src/classes/PartieSupportsEnseignant').default;

global.IS_REACT_ACT_ENVIRONMENT = true;

const cours = { id_section: 3, titre: 'Cours', supports: [] };
const espace = { sections: [cours, { id_section: 4, titre: 'TP', supports: [] }] };
const fichiers = ['cours.pdf', 'plan.pdf', 'tp.docx'].map((nom) => ({ uri: 'file:///' + nom, nom, octets: 4 }));
const reponse = { id_support: 12, id_section: 8, visible: true };
const textes = (rendu) => rendu.root.findAllByType(Text).map((n) => [].concat(n.props.children).join(''));
const bouton = (rendu, nom) => rendu.root.findAll((n) => n.props.accessibilityLabel === nom && typeof n.props.onPress === 'function')[0];

let rendu;
let relire;
const monter = async (donnees = espace) => {
  const props = { idCours: 2, idGroupe: 10, onReessayer: relire };
  await act(async () => { rendu = create(<PartieSupportsEnseignant {...props} espace={donnees} />); });
  return (nouveau, lecture) => act(async () => { rendu.update(<PartieSupportsEnseignant {...props} espace={nouveau} lecture={lecture} />); });
};
const toucher = async (nom) => {
  const cible = bouton(rendu, nom);
  expect(cible).toBeTruthy();
  await act(async () => { await cible.props.onPress(); });
};

beforeEach(() => {
  relire = jest.fn();
  creerSection.mockReset();
  choisirFichiersSupports.mockReset().mockResolvedValue(fichiers);
  deposerFichier.mockReset().mockResolvedValue(reponse);
  publierSupport.mockReset();
});

afterEach(async () => {
  if (rendu) await act(async () => rendu.unmount());
  jest.useRealTimers();
});

test('classe vide : choix multiple immédiat, retrait, puis route de classe et section confirmée', async () => {
  const suite = await monter({ sections: [] });
  expect(bouton(rendu, 'Créer Cours, TP et TD')).toBeTruthy();
  expect(bouton(rendu, 'Ajouter un lien')).toBeTruthy();
  expect(bouton(rendu, 'Nouvelle section')).toBeTruthy();
  await toucher('Choisir des fichiers');
  expect(choisirFichiersSupports).toHaveBeenCalledTimes(1);
  expect(creerSection).not.toHaveBeenCalled();
  expect(textes(rendu)).toEqual(expect.arrayContaining(['cours.pdf', 'plan.pdf', 'tp.docx', 'Général']));
  await toucher('Retirer plan.pdf');
  expect(textes(rendu)).not.toContain('plan.pdf');
  await toucher('Publier les fichiers');
  expect(deposerFichier.mock.calls.map(([p]) => [p.idCours, p.idGroupe, p.idSection, p.nom])).toEqual([
    [2, 10, null, 'cours.pdf'], [2, 10, 8, 'tp.docx'],
  ]);
  expect(relire).toHaveBeenCalledTimes(1);
  await suite({ sections: [{ ...cours, id_section: 8, titre: 'Général' }] }, 'echec');
  expect(textes(rendu)).toEqual(expect.arrayContaining(['Bilan du dépôt', 'cours.pdf', 'tp.docx', 'Publié']));
});

test('la première section est déjà choisie avant une publication', async () => {
  choisirFichiersSupports.mockResolvedValueOnce(fichiers.slice(0, 1));
  await monter();
  await toucher('Choisir des fichiers');
  expect(textes(rendu).slice(0, 2)).toEqual(['Destination', 'Cours']);
  await toucher('Publier les fichiers');
  expect(deposerFichier).toHaveBeenCalledWith(expect.objectContaining({ idSection: 3, publier: true }));
});

test.each([
  [{ visible: false }, 'Cette section est masquée aux étudiants.'],
  [{ visible: true, visible_du: '2999-01-01' }, 'Cette section ouvre aux étudiants'],
  [{ visible: true, visible_jusqu_au: '2000-01-01' }, 'Cette section est fermée aux étudiants.'],
])('la destination peut changer et signale son ouverture (%j)', async (reglage, message) => {
  choisirFichiersSupports.mockResolvedValueOnce(fichiers.slice(0, 1));
  await monter({ sections: [cours, { id_section: 4, titre: 'TP', supports: [], ...reglage }] });
  await toucher('Choisir des fichiers');
  await toucher('Changer de section');
  const option = rendu.root.findAll((n) => typeof n.props.onPress === 'function').find((n) => n.props.accessibilityLabel?.startsWith('TP. '));
  await act(async () => option.props.onPress());
  expect(textes(rendu).slice(0, 3).join(' ')).toContain(message);
  await toucher('Garder en brouillon');
  expect(deposerFichier).toHaveBeenCalledWith(expect.objectContaining({ idSection: 4, publier: false }));
  expect(textes(rendu)).toContain('Brouillon');
});

test('un fichier du même titre apparaît à la relecture, mais le résultat reste à vérifier après la reprise', async () => {
  choisirFichiersSupports.mockResolvedValueOnce(fichiers.slice(0, 2));
  deposerFichier.mockRejectedValueOnce(Object.assign(new Error('Coupure'), { code: 'RESEAU', statut: 0 }));
  const suite = await monter();
  await toucher('Choisir des fichiers');
  await toucher('Publier les fichiers');
  expect(relire).toHaveBeenCalledTimes(1);
  await suite({ sections: [{ ...cours, supports: [{ titre: 'cours', id_support: 17, visible: true }] }] });
  expect(textes(rendu)).toEqual(expect.arrayContaining(['Bilan du dépôt', 'À vérifier', 'En attente']));
  await toucher('Reprendre');
  expect(deposerFichier.mock.calls.map(([p]) => p.nom)).toEqual(['cours.pdf', 'plan.pdf']);
  expect(textes(rendu)).toEqual(expect.arrayContaining(['À vérifier', 'Publié']));
});

test('le brouillon resté visible se masque par son identifiant, sans renvoyer le fichier', async () => {
  choisirFichiersSupports.mockResolvedValueOnce(fichiers.slice(0, 1));
  deposerFichier.mockRejectedValueOnce(Object.assign(new Error('refus'), { name: 'BrouillonNonMasque', id_support: 76, id_section: 3 }));
  await monter();
  await toucher('Choisir des fichiers');
  await toucher('Garder en brouillon');
  expect(textes(rendu)).toContain('Le support est visible. Masquez-le pour le garder en brouillon.');
  await toucher('Masquer le fichier');
  expect(publierSupport).toHaveBeenCalledWith(76, false);
  expect(deposerFichier).toHaveBeenCalledTimes(1);
  expect(textes(rendu)).toContain('Brouillon');
});

test('Arrêter apparaît après dix secondes, même si le corps est déjà parti', async () => {
  jest.useFakeTimers();
  choisirFichiersSupports.mockResolvedValueOnce(fichiers.slice(0, 2));
  deposerFichier.mockImplementationOnce(({ signal, surProgression }) => new Promise((_, rejeter) => {
    surProgression(100);
    signal.addEventListener('abort', () => rejeter(Object.assign(new Error('Arrêt'), { name: 'AbortError' })));
  }));
  await monter();
  await toucher('Choisir des fichiers');
  let envoi;
  await act(async () => { envoi = bouton(rendu, 'Publier les fichiers').props.onPress(); });
  await act(async () => jest.advanceTimersByTime(9999));
  expect(bouton(rendu, 'Arrêter')).toBeUndefined();
  await act(async () => jest.advanceTimersByTime(1));
  await toucher('Arrêter');
  await act(async () => envoi);
  expect(textes(rendu)).toEqual(expect.arrayContaining(['À vérifier', 'En attente']));
  expect(relire).toHaveBeenCalledTimes(1);
});
