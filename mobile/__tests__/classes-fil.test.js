// Rôle : MOB-16, lot 1a, sur les écrans de MOB-23 (tests repris de #619) : le Fil d'une classe, « accès perdu » sur 403 et 404 sans Réessayer, et une réponse en retard qui n'écrase pas l'écran.
import React from 'react';
import { act, create } from 'react-test-renderer';
import { Text } from 'react-native';

jest.mock('react-native-reanimated', () => ({ __esModule: true, default: {}, useReducedMotion: () => true }));
jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (cle) => {
      const { fr } = require('../src/classes/textes');
      if (cle === 'app.tableau.reessayer') return 'Réessayer';
      if (!String(cle).startsWith('app.classes.')) return cle;
      const valeur = String(cle).replace('app.classes.', '').split('.').reduce((o, k) => o?.[k], fr.classes);
      return valeur ?? cle;
    },
    i18n: { language: 'fr' },
  }),
}));
let mockParams = { classe: '2-10' };
const mockRouter = { push: jest.fn(), back: jest.fn() };
// Le dernier rappel de useFocusEffect : le relancer simule un retour sur l'écran
const mockFocus = { rappel: null };
jest.mock('expo-router', () => {
  const { useEffect } = require('react');
  return {
    useFocusEffect: (rappel) => {
      mockFocus.rappel = rappel;
      useEffect(rappel, [rappel]);
    },
    useLocalSearchParams: () => mockParams,
    useRouter: () => mockRouter,
  };
});
jest.mock('lucide-react-native/icons/arrow-left', () => () => null);
jest.mock('lucide-react-native/icons/file-text', () => () => null);
jest.mock('lucide-react-native/icons/library', () => () => null);
jest.mock('lucide-react-native/icons/link', () => () => null);
jest.mock('lucide-react-native/icons/megaphone', () => () => null);
jest.mock('lucide-react-native/icons/chevron-right', () => () => null);
jest.mock('../src/theme', () => ({ useTheme: () => ({ couleurs: { accent: 'a' } }) }));
jest.mock('../src/ui/Appui', () => {
  const { View } = require('react-native');
  return ({ children, className, exterieur, haptique, ...props }) => <View {...props}>{children}</View>;
});
jest.mock('../src/ui/Icone', () => () => null);
jest.mock('../src/ui/BoutonEntete', () => () => null);
jest.mock('../src/board/Ecran', () => {
  const { Text, View } = require('react-native');
  return ({ titre, children }) => <View><Text>{titre}</Text>{children}</View>;
});
jest.mock('../src/ui/EtatLecture', () => {
  const { Text, View } = require('react-native');
  const reel = jest.requireActual('../src/ui/EtatLecture');
  return {
    __esModule: true,
    classerLecture: reel.classerLecture,
    default: ({ phrase, libelleReessayer, onReessayer }) => (
      <View>
        {phrase ? <Text>{phrase}</Text> : null}
        {libelleReessayer && onReessayer ? <Text>{libelleReessayer}</Text> : null}
      </View>
    ),
  };
});
jest.mock('../src/cours/Parties', () => {
  const { Text, View } = require('react-native');
  return ({ parties, onChoisir }) => (
    <View>{parties.map((p) => <Text key={p.cle} accessibilityRole="tab" onPress={() => onChoisir(p.cle)}>{p.libelle}</Text>)}</View>
  );
});
jest.mock('../src/classes/PartieSupportsEnseignant', () => () => null);
jest.mock('../src/classes/PartieAnnoncesClasse', () => () => null);
jest.mock('../src/classes/PartieEleves', () => () => null);
jest.mock('../src/enseignant/devoirs/PartieDevoirs', () => () => null);
jest.mock('../src/classes/annonces', () => ({ chargerAnnoncesClasse: jest.fn(async () => []), courrielsDuJour: () => 0, PLAFOND_COURRIELS: 20 }));
jest.mock('../src/classes/api', () => ({
  chargerEspace: jest.fn(),
  chargerEleves: jest.fn(async () => ({ etudiants: [] })),
  chargerMesClasses: jest.fn(),
  compterSupports: () => 0,
}));
jest.mock('../src/cours/ouvrirSupport', () => ({ ouvrirSupport: jest.fn(async () => {}) }));

const { chargerEspace, chargerMesClasses } = require('../src/classes/api');
const { ouvrirSupport } = require('../src/cours/ouvrirSupport');
const { classerLectureClasse, dernierAppel } = require('../src/classes/lecture');
const PartieFil = require('../src/classes/PartieFil').default;
const UneClasse = require('../src/app/classes/[classe]').default;
const MesClasses = require('../src/app/classes/index').default;

global.IS_REACT_ACT_ENVIRONMENT = true;

const MAINTENANT = new Date('2026-12-20T10:00:00Z');
const ilYa = (jours) => new Date(MAINTENANT.getTime() - jours * 86_400_000).toISOString();
const support = (id, titre, jours, visible = true) => ({ id_support: id, titre, type: 'fichier', createdAt: ilYa(jours), visible });
const espaceDe = (nom, supports = []) => ({
  classe: { nom_cours: 'Algèbre', nom_groupe: nom, code_cours: 'ALG' },
  // Comme la réponse du serveur (lireEspace) : une section porte toujours son interrupteur
  sections: [{ id_section: 1, titre: 'Cours', visible: true, supports }],
});
const textes = (rendu) => rendu.root.findAllByType(Text).map((n) => [].concat(n.props.children).join(''));
const refus = (statut) => Object.assign(new Error('refus'), { statut });
const enAttente = () => {
  let resoudre;
  const promesse = new Promise((r) => { resoudre = r; });
  return { promesse, resoudre };
};
const monter = async (element) => {
  let rendu;
  await act(async () => { rendu = create(element); });
  return rendu;
};

beforeEach(() => {
  jest.clearAllMocks();
  mockParams = { classe: '2-10' };
});

describe('classes/lecture', () => {
  test('403 et 404 disent « accès perdu » ; le reste suit classerLecture', () => {
    expect(classerLectureClasse(refus(403))).toBe('accesPerdu');
    expect(classerLectureClasse(refus(404))).toBe('accesPerdu');
    expect(classerLectureClasse({ code: 'RESEAU' })).toBe('horsLigne');
    expect(classerLectureClasse(refus(500))).toBe('echec');
    expect(classerLectureClasse(null)).toBeNull();
  });

  test('dernierAppel : seul le dernier numéro est le dernier', () => {
    const appels = dernierAppel();
    const premier = appels.lancer();
    const second = appels.lancer();
    expect(appels.estDernier(premier)).toBe(false);
    expect(appels.estDernier(second)).toBe(true);
  });
});

describe('PartieFil', () => {
  test('supports publiés des 30 derniers jours, du plus récent au plus ancien, sans brouillon', async () => {
    const espace = espaceDe('G1', [
      support(1, 'Ancien', 40),
      support(2, 'Chapitre 1', 5),
      support(3, 'Chapitre 2', 1),
      support(4, 'Brouillon', 2, false),
    ]);
    const rendu = await monter(<PartieFil espace={espace} maintenant={MAINTENANT} />);
    const vus = textes(rendu).filter((x) => ['Ancien', 'Chapitre 1', 'Chapitre 2', 'Brouillon'].includes(x));
    expect(vus).toEqual(['Chapitre 2', 'Chapitre 1']);
  });

  test('un support du Fil s’ouvre au toucher', async () => {
    const espace = espaceDe('G1', [support(2, 'Chapitre 1', 5)]);
    const rendu = await monter(<PartieFil espace={espace} maintenant={MAINTENANT} />);
    const ligne = rendu.root.findAll((n) => n.props.accessibilityRole === 'button' && String(n.props.accessibilityLabel).startsWith('Chapitre 1'))[0];
    await act(async () => { await ligne.props.onPress(); });
    expect(ouvrirSupport).toHaveBeenCalledWith(mockRouter, expect.objectContaining({ id_support: 2 }), 'ALG');
  });

  // Le Fil ne montre que ce que voient les étudiants (coordinateur, 24 déc., 11 h 22) : la règle d'estOuvert du serveur
  const ouverts = async (sections) => {
    const espace = { classe: { nom_cours: 'Algèbre', nom_groupe: 'G1', code_cours: 'ALG' }, sections };
    const rendu = await monter(<PartieFil espace={espace} maintenant={MAINTENANT} />);
    return textes(rendu).filter((x) => /^(Ouvert|Fermé|Caché)/.test(x));
  };

  test('un support dont l’ouverture est à venir n’est pas dans le Fil', async () => {
    const vus = await ouverts([{ id_section: 1, visible: true, supports: [
      { ...support(1, 'Ouvert depuis hier', 3), visible_du: '2026-12-19' },
      { ...support(2, 'Caché jusqu’au 25', 2), visible_du: '2026-12-25' },
    ] }]);
    expect(vus).toEqual(['Ouvert depuis hier']);
  });

  test('un support dont la fermeture est passée n’est pas dans le Fil', async () => {
    const vus = await ouverts([{ id_section: 1, visible: true, supports: [
      { ...support(1, 'Ouvert jusqu’à ce soir', 3), visible_jusqu_au: '2026-12-20' },
      { ...support(2, 'Fermé le 10', 12), visible_jusqu_au: '2026-12-10' },
    ] }]);
    expect(vus).toEqual(['Ouvert jusqu’à ce soir']);
  });

  test('une section masquée ou fermée cache ses supports, quelles que soient leurs dates', async () => {
    const vus = await ouverts([
      { id_section: 1, visible: true, supports: [support(1, 'Ouvert, section ouverte', 1)] },
      { id_section: 2, visible: false, supports: [support(2, 'Caché, section masquée', 2)] },
      { id_section: 3, visible: true, visible_du: '2026-12-28', supports: [support(3, 'Caché, section pas encore ouverte', 3)] },
      { id_section: 4, visible: true, visible_jusqu_au: '2026-12-15', supports: [support(4, 'Fermé, section fermée', 4)] },
    ]);
    expect(vus).toEqual(['Ouvert, section ouverte']);
  });

  test('sans nouveauté, le Fil le dit', async () => {
    const rendu = await monter(<PartieFil espace={espaceDe('G1')} maintenant={MAINTENANT} />);
    expect(textes(rendu)).toContain('Aucune nouveauté pour le moment.');
  });
});

describe('fiche d’une classe', () => {
  test('le Fil est la quatrième partie, après Élèves', async () => {
    chargerEspace.mockResolvedValue(espaceDe('G1'));
    const rendu = await monter(<UneClasse />);
    const onglets = rendu.root.findAll((n) => n.props.accessibilityRole === 'tab' && n.type === Text).map((n) => n.props.children);
    expect(onglets).toEqual(['Supports', 'Annonces', 'Élèves', 'Fil']);
  });

  test.each([403, 404])('un %i dit « accès perdu », sans Réessayer', async (statut) => {
    chargerEspace.mockRejectedValue(refus(statut));
    const rendu = await monter(<UneClasse />);
    const vus = textes(rendu);
    expect(vus).toContain('Vous n’avez plus accès à cette classe.');
    expect(vus).not.toContain('Réessayer');
    expect(vus.join(' ')).not.toContain('n’est plus disponible');
  });

  test('une réponse en retard (classe quittée) n’écrase pas la classe affichée', async () => {
    const lente = enAttente();
    chargerEspace.mockImplementation((idCours, idGroupe) => (idGroupe === 10 ? lente.promesse : Promise.resolve(espaceDe('G2'))));
    const rendu = await monter(<UneClasse />);
    mockParams = { classe: '2-20' };
    await act(async () => { rendu.update(<UneClasse />); });
    expect(textes(rendu)).toContain('Algèbre · G2');
    await act(async () => { lente.resoudre(espaceDe('G1')); });
    expect(textes(rendu)).toContain('Algèbre · G2');
    expect(textes(rendu)).not.toContain('Algèbre · G1');
  });
});

describe('Mes classes', () => {
  test('une liste en retard n’écrase pas le rechargement plus récent', async () => {
    const lente = enAttente();
    chargerMesClasses.mockReturnValueOnce(lente.promesse).mockResolvedValueOnce([{ id_cours: 2, id_groupe: 20, nom_cours: 'Algèbre', nom_groupe: 'Récent' }]);
    chargerEspace.mockResolvedValue(espaceDe('Récent'));
    const rendu = await monter(<MesClasses />);
    // Un second chargement part avant la fin du premier (retour sur l'écran)
    await act(async () => { mockFocus.rappel(); });
    expect(textes(rendu)).toContain('Récent');
    await act(async () => { lente.resoudre([{ id_cours: 2, id_groupe: 10, nom_cours: 'Algèbre', nom_groupe: 'Ancien' }]); });
    expect(textes(rendu)).not.toContain('Ancien');
  });
});
