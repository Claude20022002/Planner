// Rôle : dépôt d'un support par l'enseignant (MOB-16, lot 3) : la bonne classe et la bonne section, reçu, refus du § 12, réponse perdue relue avant un nouvel essai.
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
      const modele = fr.classes[nom] ?? (nom === 'reessayer' ? 'Réessayer' : cle);
      return String(modele).replace(/\{\{(\w+)\}\}/g, (_, v) => String(vars[v] ?? ''));
    },
    i18n: { language: 'fr' },
  }),
}));
jest.mock('../src/config', () => ({ apiPlanner: () => 'https://ecole.test/api', configurationSure: () => true, origine: () => 'https://ecole.test' }));
jest.mock('../src/api/client', () => ({
  planner: jest.fn(),
  renouvelerJetons: jest.fn(),
  entetesAuthentifies: () => ({}),
  ErreurApi: class ErreurApi extends Error {
    constructor(statut, message, code) {
      super(message);
      this.statut = statut;
      this.code = code;
    }
  },
}));
jest.mock('../src/justificatifs/lecture', () => ({ lireFichierLocal: jest.fn() }));
jest.mock('../src/theme', () => ({ useTheme: () => ({ couleurs: {} }) }));
jest.mock('../src/ui/annoncer', () => ({ annoncer: jest.fn() }));
jest.mock('../src/ui/Appui', () => {
  const { View } = require('react-native');
  return ({ children, className, exterieur, haptique, ...props }) => <View {...props}>{children}</View>;
});
jest.mock('../src/formulaire/ChampTexte', () => {
  const { Text, View } = require('react-native');
  return ({ libelle, onChangeText }) => <View accessibilityLabel={libelle} onChangeText={onChangeText}><Text>{libelle}</Text></View>;
});
jest.mock('../src/formulaire/BoutonEnvoi', () => {
  const { Text, View } = require('react-native');
  return ({ titre, onPress, raison }) => (
    <View>
      <View accessibilityRole="button" accessibilityLabel={titre} onPress={onPress}><Text>{titre}</Text></View>
      {raison ? <Text>{raison}</Text> : null}
    </View>
  );
});
jest.mock('../src/ui/BoutonEntete', () => () => null);
jest.mock('../src/enseignant/supports/FeuilleSection', () => () => null);
jest.mock('../src/enseignant/supports/CopieSections', () => () => null);
jest.mock('lucide-react-native/icons/pencil', () => () => null);
jest.mock('../src/ui/EtatLecture', () => {
  const { Text } = require('react-native');
  return ({ phrase }) => (phrase ? <Text>{phrase}</Text> : null);
});
jest.mock('../src/classes/api', () => ({
  chargerEspace: jest.fn(),
  creerSection: jest.fn(),
  lecteursDuSupport: jest.fn(async () => []),
  TITRES_SECTIONS: ['Cours', 'TP', 'TD'],
  publierSupport: jest.fn(),
}));
jest.mock('../src/classes/choix', () => ({
  choisirFichierSupport: jest.fn(async () => ({ uri: 'file://plan.pdf', nom: 'plan.pdf', type: 'application/pdf', octets: 4 })),
}));
jest.mock('../src/classes/depot', () => ({
  ...jest.requireActual('../src/classes/depot'),
  deposerFichier: jest.fn(),
  deposerLien: jest.fn(),
}));

const { chargerEspace } = require('../src/classes/api');
const { annoncer } = require('../src/ui/annoncer');
const { reussir } = require('../src/ui/haptique');
const { cleRefusDepot, deposerFichier, deposerLien, reponsePerdue } = require('../src/classes/depot');
const { supportArrive, titreAttendu } = require('../src/enseignant/supports/recu');
const PartieSupportsEnseignant = require('../src/classes/PartieSupportsEnseignant').default;

global.IS_REACT_ACT_ENVIRONMENT = true;

const espace = { sections: [{ id_section: 3, titre: 'Cours', supports: [] }, { id_section: 4, titre: 'TP', supports: [{ id_support: 1, titre: 'Ancien', visible: true }] }] };
const textes = (rendu) => rendu.root.findAllByType(Text).map((n) => [].concat(n.props.children).join('')).join(' | ');
const perdue = () => Object.assign(new Error('Réseau indisponible'), { statut: 0, code: 'RESEAU' });

const monter = async (onReessayer = jest.fn()) => {
  let rendu;
  await act(async () => {
    rendu = create(<PartieSupportsEnseignant idCours={2} idGroupe={10} espace={espace} lecture={null} onReessayer={onReessayer} />);
  });
  return rendu;
};

const toucher = async (rendu, nom) => {
  const cible = rendu.root.findAll((n) => n.props.accessibilityRole === 'button' && typeof n.props.onPress === 'function').find((n) => {
    const contenu = n.findAllByType(Text).map((x) => [].concat(x.props.children).join('')).join('');
    return n.props.accessibilityLabel === nom || contenu === nom || contenu === `● ${nom}`;
  });
  expect(cible).toBeTruthy();
  await act(async () => { await cible.props.onPress(); });
};

const ecrire = async (rendu, libelle, valeur) => {
  const champ = rendu.root.findAll((n) => n.props.accessibilityLabel === libelle && typeof n.props.onChangeText === 'function')[0];
  await act(async () => { champ.props.onChangeText(valeur); });
};

const preparerLien = async (rendu) => {
  await toucher(rendu, 'Ajouter');
  await toucher(rendu, 'Lien');
  await ecrire(rendu, 'Titre du lien', 'Plan du TP');
  await ecrire(rendu, 'Adresse https', 'https://exemple.test/plan');
};

beforeEach(() => {
  jest.clearAllMocks();
});

describe('refus et réponse perdue (depot.js)', () => {
  test('un 400 dit ce qui est à corriger, selon le mode', () => {
    expect(cleRefusDepot({ statut: 400 }, 'lien')).toBe('app.classes.lienInvalide');
    expect(cleRefusDepot({ statut: 400 }, 'fichier')).toBe('app.classes.fichierRefuse');
    expect(cleRefusDepot({ statut: 415 }, 'fichier')).toBe('app.classes.fichierRefuse');
    expect(cleRefusDepot({ statut: 413 }, 'fichier')).toBe('app.classes.tropLourd');
    expect(cleRefusDepot({ statut: 503 }, 'fichier')).toBe('app.classes.stockage');
    expect(cleRefusDepot({ statut: 403 }, 'lien')).toBe('app.classes.depotEchec');
  });

  test('réseau coupé, délai ou 5xx : réponse perdue, « n’a pas été confirmée » ; 503 n’en est pas une', () => {
    expect(cleRefusDepot(perdue(), 'lien')).toBe('app.classes.depotNonConfirme');
    expect(cleRefusDepot({ statut: 502 }, 'fichier')).toBe('app.classes.depotNonConfirme');
    expect(reponsePerdue({ statut: 503 })).toBe(false);
    expect(reponsePerdue({ statut: 400 })).toBe(false);
  });

  test('le support retrouvé est nouveau, dans la section choisie, et du même titre', () => {
    const avant = new Set([1]);
    const relu = { sections: [{ id_section: 4, titre: 'TP', supports: [{ id_support: 1, titre: 'Plan' }, { id_support: 9, titre: 'Plan' }] }] };
    expect(supportArrive(relu, { idSection: 4, titre: 'Plan', avant })?.id_support).toBe(9);
    expect(supportArrive(relu, { idSection: 3, titre: 'Plan', avant })).toBeNull();
    expect(supportArrive(relu, { idSection: 4, titre: '', avant })).toBeNull();
    expect(titreAttendu({ mode: 'fichier', nomFichier: 'plan.du.tp.pdf' })).toBe('plan.du.tp');
  });
});

describe('écran Supports', () => {
  test('sans section, le bouton dit pourquoi, et rien ne part', async () => {
    const rendu = await monter();
    await preparerLien(rendu);
    expect(textes(rendu)).toContain('Choisissez une section avant de publier le support.');
    await toucher(rendu, 'Publier le support');
    expect(deposerLien).not.toHaveBeenCalled();
  });

  test('un lien part vers la section choisie de la classe ouverte, et le reçu nomme la section', async () => {
    deposerLien.mockResolvedValueOnce({ id_support: 9, visible: true });
    const onReessayer = jest.fn();
    const rendu = await monter(onReessayer);
    await preparerLien(rendu);
    await toucher(rendu, 'TP');
    await toucher(rendu, 'Publier le support');
    expect(deposerLien).toHaveBeenCalledWith({ idSection: 4, titre: 'Plan du TP', url: 'https://exemple.test/plan', publier: true });
    expect(textes(rendu)).toContain('Support publié dans « TP ».');
    expect(onReessayer).toHaveBeenCalled();
  });

  test('un fichier gardé en brouillon a son propre reçu', async () => {
    deposerFichier.mockResolvedValueOnce({ id_support: 9, visible: false });
    const rendu = await monter();
    await toucher(rendu, 'Ajouter');
    await toucher(rendu, 'Fichier');
    await toucher(rendu, 'Cours');
    await toucher(rendu, 'Garder en brouillon');
    await toucher(rendu, 'Enregistrer le brouillon');
    expect(deposerFichier).toHaveBeenCalledWith(expect.objectContaining({ idSection: 3, nom: 'plan.pdf', publier: false }));
    expect(textes(rendu)).toContain('Brouillon enregistré dans « Cours ».');
    expect(reussir).toHaveBeenCalledTimes(1);
    expect(annoncer.mock.calls).toEqual([['Brouillon enregistré dans « Cours ».']]);
  });

  test('un fichier refusé ou arrêté : ni barre restée là, ni coche, ni vibration', async () => {
    for (const erreur of [Object.assign(new Error('refus'), { statut: 413 }), Object.assign(new Error('arrêt'), { name: 'AbortError' })]) {
      deposerFichier.mockRejectedValueOnce(erreur);
      const rendu = await monter();
      await toucher(rendu, 'Ajouter');
      await toucher(rendu, 'Fichier');
      await toucher(rendu, 'Cours');
      await toucher(rendu, 'Publier le support');
      expect(rendu.root.findAll((n) => n.props.accessibilityRole === 'progressbar')).toHaveLength(0);
      expect(textes(rendu)).not.toContain('Support publié');
      expect(textes(rendu)).toContain('plan.pdf');
    }
    expect(reussir).not.toHaveBeenCalled();
  });

  test('lien refusé par le serveur : la phrase du lien, la saisie reste', async () => {
    deposerLien.mockRejectedValueOnce(Object.assign(new Error('refus'), { statut: 400 }));
    const rendu = await monter();
    await preparerLien(rendu);
    await toucher(rendu, 'TP');
    await toucher(rendu, 'Publier le support');
    expect(textes(rendu)).toContain('Ce lien n’est pas valide. Vérifiez son adresse.');
    expect(textes(rendu)).toContain('Titre du lien');
    expect(chargerEspace).not.toHaveBeenCalled();
  });

  test('réponse perdue, support retrouvé dans l’espace relu de la classe : le reçu, pas d’erreur', async () => {
    deposerLien.mockRejectedValueOnce(perdue());
    chargerEspace.mockResolvedValueOnce({ sections: [{ id_section: 4, titre: 'TP', supports: [{ id_support: 1, titre: 'Ancien' }, { id_support: 9, titre: 'Plan du TP', visible: true }] }] });
    const rendu = await monter();
    await preparerLien(rendu);
    await toucher(rendu, 'TP');
    await toucher(rendu, 'Publier le support');
    expect(chargerEspace).toHaveBeenCalledWith(2, 10);
    expect(textes(rendu)).toContain('Support publié dans « TP ».');
    expect(textes(rendu)).not.toContain('n’a pas été confirmée');
  });

  test('réponse perdue, support absent : « n’a pas été confirmée », la saisie reste, la classe est relue', async () => {
    deposerLien.mockRejectedValueOnce(perdue());
    chargerEspace.mockResolvedValueOnce(espace);
    const onReessayer = jest.fn();
    const rendu = await monter(onReessayer);
    await preparerLien(rendu);
    await toucher(rendu, 'TP');
    await toucher(rendu, 'Publier le support');
    expect(textes(rendu)).toContain('La publication du support n’a pas été confirmée.');
    expect(textes(rendu)).toContain('Titre du lien');
    expect(onReessayer).toHaveBeenCalled();
  });

  test('brouillon perdu mais arrivé publié : le dépôt le dit, et Réessayer le masque', async () => {
    const { publierSupport } = require('../src/classes/api');
    publierSupport.mockResolvedValueOnce({ id_support: 9, visible: false });
    deposerLien.mockRejectedValueOnce(perdue());
    chargerEspace.mockResolvedValueOnce({ sections: [{ id_section: 4, titre: 'TP', supports: [{ id_support: 9, titre: 'Plan du TP', visible: true }] }] });
    const rendu = await monter();
    await preparerLien(rendu);
    await toucher(rendu, 'TP');
    await toucher(rendu, 'Garder en brouillon');
    await toucher(rendu, 'Enregistrer le brouillon');
    expect(textes(rendu)).toContain('Le support est publié : il n’a pas pu être gardé en brouillon.');
    await toucher(rendu, 'Réessayer');
    expect(publierSupport).toHaveBeenCalledWith(9, false);
  });
});
