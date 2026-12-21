// Rôle : écran d'appel hors ligne (MOB-08) : préparation, saisie d'un brouillon, scellement puis envoi, états d'attente, de refus et d'expiration, et suppression confirmée.
import { Alert } from 'react-native';
import { bouton, doublerEcrans, parEtiquette, parRole, texteEcrit } from '../aides-test/ecrans';

const routeur = {};
const parametres = { id: '12' };
const mockFile = {
  preparation: jest.fn(),
  preparer: jest.fn(),
  rafraichir: jest.fn(),
  choisir: jest.fn(),
  terminer: jest.fn(),
  envoyer: jest.fn(),
  abandonner: jest.fn(),
};
let auth = { utilisateur: { id_user: 7 }, etat: 'connecte' };
jest.doMock('../src/auth/AuthContext', () => ({ useAuth: () => auth }));
jest.doMock('../src/appel/horsLigne/file', () => mockFile);
const { act, monter } = doublerEcrans(jest, { routeur, parametres });

const ecran = () => require('../src/app/appel/horsLigne/[id]').default;
const simple = (rendu) => texteEcrit(rendu).replace(/\u00a0/g, ' ');
const toucher = async (rendu, libelle) => {
  const cible = bouton(rendu, libelle);
  expect(cible).toBeDefined();
  await act(async () => {
    await cible.props.onPress();
  });
};
const SEANCE = { cours: 'Analyse fictive', date: '2026-12-22', heure_debut: '09:00', heure_fin: '10:30', salle: 'B12', groupe: 'Groupe A' };
const ATTENDUS = [
  { id_user: 1, prenom: 'Ada', nom: 'Nom', statut: 'present' },
  { id_user: 2, prenom: 'Bob', nom: 'Nom', statut: 'absent' },
];
const prep = (extra = {}) => ({
  id: '12',
  etat: 'brouillon',
  expire_le: Date.now() + 5 * 86_400_000,
  modifie_le: Date.now(),
  recu_le: null,
  code: null,
  seance: SEANCE,
  attendus: ATTENDUS,
  choisis: {},
  lot: null,
  ...extra,
});
const CHOIX_UN = { 1: { statut: 'present', declare: 1000, ecoule: 5000 } };

beforeEach(() => {
  jest.clearAllMocks();
  Object.assign(parametres, { id: '12' });
  auth = { utilisateur: { id_user: 7 }, etat: 'connecte' };
  mockFile.preparation.mockResolvedValue(prep());
  mockFile.rafraichir.mockResolvedValue(null);
  mockFile.preparer.mockResolvedValue(prep());
  mockFile.choisir.mockResolvedValue({ choisis: CHOIX_UN });
  mockFile.terminer.mockResolvedValue({ lot: { lot: 'L1', fin: {}, choix: [] } });
  mockFile.envoyer.mockResolvedValue({ etat: 'envoye' });
  mockFile.abandonner.mockResolvedValue(null);
});

test('sans préparation : la carte de préparation, et le toucher prépare la séance puis montre les lignes', async () => {
  mockFile.preparation.mockResolvedValue(null);
  const rendu = await monter(ecran());
  expect(mockFile.preparation).toHaveBeenCalledWith(7, '12');
  const texte = simple(rendu);
  expect(texte).toContain('Préparer cette séance ?');
  expect(texte).toContain('Les noms des étudiants seront gardés chiffrés sur ce téléphone, jusqu’à l’envoi ou sept jours.');
  await toucher(rendu, 'Préparer hors ligne');
  expect(mockFile.preparer).toHaveBeenCalledWith(7, '12');
  expect(parEtiquette(rendu, 'Ada Nom, À renseigner')).toHaveLength(1);
  expect(parEtiquette(rendu, 'Bob Nom, À renseigner')).toHaveLength(1);
  expect(simple(rendu)).toContain('Renseignés : 0 sur 2');
  expect(bouton(rendu, 'Terminer l’appel')).toBeDefined();
});

test('chaque refus de préparation a sa phrase lue, jamais le code', async () => {
  const cas = [
    [{ code: 'RESEAU' }, 'La préparation demande le réseau. Reconnectez-vous puis réessayez.'],
    [{ code: 'LIMITE_PREPARATIONS' }, 'Vous avez déjà vingt séances préparées. Envoyez-en une avant d’en préparer une autre.'],
    [{ statut: 403 }, 'Vous ne faites pas l’appel de cette séance.'],
    [{ statut: 404 }, 'Cette séance est introuvable.'],
    [{ statut: 409 }, 'Cette séance ne peut plus être préparée.'],
    [{ statut: 500 }, 'La préparation n’a pas abouti. Réessayez une fois connecté.'],
  ];
  for (const [erreur, attendu] of cas) {
    mockFile.preparation.mockResolvedValueOnce(null);
    mockFile.preparer.mockRejectedValueOnce(erreur);
    const rendu = await monter(ecran());
    await toucher(rendu, 'Préparer hors ligne');
    expect(parRole(rendu, 'alert')).toHaveLength(1);
    expect(simple(rendu)).toContain(attendu);
  }
});

test('cocher un étudiant attend l’écriture du coffre avant de l’afficher', async () => {
  const rendu = await monter(ecran());
  await toucher(rendu, 'Ada Nom, À renseigner');
  expect(parRole(rendu, 'radiogroup')).toHaveLength(1);
  expect(parRole(rendu, 'radio').map((r) => r.props.accessibilityState.checked)).toEqual([false, false, false]);
  await toucher(rendu, 'Marquer Présent');
  expect(mockFile.choisir).toHaveBeenCalledWith(7, '12', 1, 'present');
  expect(parEtiquette(rendu, 'Ada Nom, Présent')).toHaveLength(1);
  expect(parEtiquette(rendu, 'Bob Nom, À renseigner')).toHaveLength(1);
  expect(simple(rendu)).toContain('Renseignés : 1 sur 2');
});

test('une coche refusée par l’horloge le dit en bandeau lu', async () => {
  mockFile.choisir.mockResolvedValueOnce({ refus: 'HEURE_INCOHERENTE' });
  const rendu = await monter(ecran());
  await toucher(rendu, 'Ada Nom, À renseigner');
  await toucher(rendu, 'Marquer Présent');
  expect(parRole(rendu, 'alert')).toHaveLength(1);
  expect(simple(rendu)).toContain('L’heure de ce téléphone ne permet plus de cocher. Reprenez la saisie en ligne.');
  expect(parEtiquette(rendu, 'Ada Nom, À renseigner')).toHaveLength(1);
});

test('après un redémarrage, la préparation le dit et propose la reprise en ligne', async () => {
  mockFile.preparation.mockResolvedValue(
    prep({ repere_rompu: true, choisis: { 1: { statut: 'present', declare: 1000, ecoule: 5000, provisoire: true } } })
  );
  const rendu = await monter(ecran());
  expect(parRole(rendu, 'alert')).toHaveLength(1);
  expect(simple(rendu)).toContain('Le téléphone a redémarré : l’heure ne peut plus être vérifiée par l’horloge de l’appareil.');
  expect(parEtiquette(rendu, 'Ada Nom, Présent, Provisoire')).toHaveLength(1);
  await toucher(rendu, 'Reprendre en ligne');
  expect(routeur.replace).toHaveBeenLastCalledWith('/appel/12');
});

test('un lot provisoire en attente affiche l avertissement et reste envoyable', async () => {
  mockFile.preparation.mockResolvedValue(
    prep({
      etat: 'attente',
      repere_rompu: true,
      lot: { lot: '11111111-1111-4111-8111-111111111111', fin: {}, choix: [], provisoire: true },
    })
  );
  const rendu = await monter(ecran());
  expect(simple(rendu)).toContain('Les nouvelles coches sont provisoires');
  expect(bouton(rendu, 'Envoyer maintenant')).toBeDefined();
  expect(bouton(rendu, 'Reprendre en ligne')).toBeDefined();
});

test('terminer avec des lignes sans choix prévient sans rien sceller', async () => {
  const alerte = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  mockFile.terminer.mockResolvedValueOnce({ manquants: [1, 2] });
  const rendu = await monter(ecran());
  await toucher(rendu, 'Terminer l’appel');
  expect(alerte).toHaveBeenCalledTimes(1);
  expect(alerte.mock.calls[0][0]).toBe('Toutes les lignes ne sont pas renseignées');
  expect(alerte.mock.calls[0][1]).toContain('2 lignes sans choix');
  expect(mockFile.envoyer).not.toHaveBeenCalled();
  alerte.mockRestore();
});

test('un brouillon complet se scelle, s’envoie aussitôt et annonce le reçu', async () => {
  mockFile.preparation
    .mockResolvedValueOnce(prep())
    .mockResolvedValueOnce(prep())
    .mockResolvedValueOnce(prep({ etat: 'attente', lot: { lot: 'L1', fin: {}, choix: [] } }))
    .mockResolvedValueOnce(prep({ etat: 'envoye', recu_le: '2026-12-20T09:10:00.000Z' }));
  const rendu = await monter(ecran());
  await toucher(rendu, 'Terminer l’appel');
  expect(mockFile.terminer).toHaveBeenCalledWith(7, '12');
  expect(mockFile.envoyer).toHaveBeenCalledWith(expect.objectContaining({ etat: 'attente' }));
  const texte = simple(rendu);
  expect(texte).toContain('Envoyé');
  expect(texte).toContain('Enregistré à');
});

test('un appel scellé en attente montre son motif et « Envoyer maintenant » relance puis relit', async () => {
  const enAttente = prep({ etat: 'attente', code: null, lot: { lot: 'L1', fin: {}, choix: [] } });
  mockFile.preparation
    .mockResolvedValueOnce(enAttente)
    .mockResolvedValueOnce(enAttente)
    .mockResolvedValueOnce(prep({ etat: 'envoye', recu_le: '2026-12-20T09:10:00.000Z' }));
  const rendu = await monter(ecran());
  const texte = simple(rendu);
  expect(texte).toContain('En attente d’envoi');
  expect(texte).toContain('Pas de réseau : l’appel reste en attente sur ce téléphone.');
  await toucher(rendu, 'Envoyer maintenant');
  expect(mockFile.envoyer).toHaveBeenCalledWith(expect.objectContaining({ etat: 'attente' }));
  expect(mockFile.preparation).toHaveBeenCalledTimes(3);
  expect(simple(rendu)).toContain('Enregistré à');
});

test('un refus d’envoi est lu, puis « Reprendre en ligne » ouvre l’appel en ligne', async () => {
  mockFile.preparation.mockResolvedValue(prep({ etat: 'refuse', code: 'APPEL_MODIFIE' }));
  const rendu = await monter(ecran());
  expect(parRole(rendu, 'alert')).toHaveLength(1);
  expect(simple(rendu)).toContain('L’appel a changé en ligne depuis la préparation. Rien n’a été appliqué : comparez et reprenez en ligne.');
  await toucher(rendu, 'Reprendre en ligne');
  expect(routeur.replace).toHaveBeenLastCalledWith('/appel/12');
});

test('un retrait de droit au rafraîchissement efface les noms de l’écran', async () => {
  mockFile.preparation
    .mockResolvedValueOnce(prep())
    .mockResolvedValueOnce(prep({ etat: 'refuse', code: 'DROIT_RETIRE', attendus: [], choisis: {} }));
  const rendu = await monter(ecran());
  await act(async () => {});
  expect(parRole(rendu, 'alert')).toHaveLength(1);
  expect(simple(rendu)).toContain('Vous n’avez plus le droit de faire cet appel.');
  expect(parEtiquette(rendu, 'Ada Nom, À renseigner')).toHaveLength(0);
});

test('un retrait de droit n’affiche que l’avis, sans action de reprise ni de suppression', async () => {
  mockFile.preparation.mockResolvedValue(prep({ etat: 'refuse', code: 'DROIT_RETIRE' }));
  const rendu = await monter(ecran());
  expect(parRole(rendu, 'alert')).toHaveLength(1);
  expect(simple(rendu)).toContain('Vous n’avez plus le droit de faire cet appel. Rien n’a été appliqué : l’enseignant actuel le reprend en ligne.');
  expect(bouton(rendu, 'Reprendre en ligne')).toBeUndefined();
  expect(bouton(rendu, 'Supprimer de ce téléphone')).toBeUndefined();
});

test('une préparation expirée le dit, ne se termine plus et propose l’appel en ligne', async () => {
  mockFile.preparation.mockResolvedValue(prep({ expire_le: Date.now() - 1000 }));
  const rendu = await monter(ecran());
  expect(simple(rendu)).toContain('Cette préparation a expiré : les noms ont été effacés du téléphone.');
  expect(bouton(rendu, 'Terminer l’appel')).toBeUndefined();
  expect(bouton(rendu, 'Reprendre en ligne')).toBeDefined();
  expect(bouton(rendu, 'Supprimer de ce téléphone')).toBeDefined();
});

test('supprimer demande confirmation, puis abandonne et revient à la liste', async () => {
  const alerte = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  mockFile.preparation.mockResolvedValue(prep({ etat: 'refuse', code: 'REFUS' }));
  const rendu = await monter(ecran());
  await toucher(rendu, 'Supprimer de ce téléphone');
  expect(alerte).toHaveBeenCalledTimes(1);
  expect(alerte.mock.calls[0][0]).toBe('Supprimer cette préparation ?');
  expect(mockFile.abandonner).not.toHaveBeenCalled();
  await act(async () => {
    await alerte.mock.calls[0][2][1].onPress();
  });
  expect(mockFile.abandonner).toHaveBeenCalledWith(7, '12');
  expect(routeur.replace).toHaveBeenLastCalledWith('/appel/horsLigne');
  alerte.mockRestore();
});

test('un identifiant qui n’en est pas un ne lit rien et le dit', async () => {
  Object.assign(parametres, { id: 'abc' });
  const rendu = await monter(ecran());
  expect(mockFile.preparation).not.toHaveBeenCalled();
  expect(simple(rendu)).toContain('Cette séance est introuvable.');
});

test('sans coffre chiffré, l’écran le dit et ne propose pas de préparer', async () => {
  mockFile.preparation.mockRejectedValueOnce(new Error('COFFRE_NON_CHIFFRE'));
  const rendu = await monter(ecran());
  expect(simple(rendu)).toContain('L’appel hors ligne n’est pas disponible sur cette version de l’application.');
  expect(simple(rendu)).toContain('Faites l’appel en ligne.');
  expect(bouton(rendu, 'Préparer hors ligne')).toBeUndefined();
  expect(bouton(rendu, 'Réessayer')).toBeUndefined();
});

test('une lecture en échec dit pourquoi, propose de réessayer et relit le coffre', async () => {
  mockFile.preparation.mockRejectedValueOnce(new Error('LECTURE')).mockResolvedValue(prep());
  const rendu = await monter(ecran());
  expect(simple(rendu)).toContain('Cette préparation n’a pas pu être lue sur ce téléphone. Réessayez.');
  const cible = bouton(rendu, 'Réessayer');
  expect(cible).toBeDefined();
  await act(async () => {
    await cible.props.onPress();
  });
  expect(mockFile.preparation.mock.calls.length).toBeGreaterThanOrEqual(2);
  expect(parEtiquette(rendu, 'Ada Nom, À renseigner')).toHaveLength(1);
});

test('sans compte retrouvé, l’écran invite à se reconnecter sans lire le coffre', async () => {
  auth = { utilisateur: null, etat: 'connecte' };
  const rendu = await monter(ecran());
  expect(mockFile.preparation).not.toHaveBeenCalled();
  expect(simple(rendu)).toContain('Reconnectez-vous en ligne une fois pour retrouver vos appels préparés sur ce téléphone.');
});

test('compte gardé hors réseau : l’écran de saisie relit le coffre avec cet identifiant', async () => {
  auth = { utilisateur: null, compte: 7, etat: 'connecte' };
  const rendu = await monter(ecran());
  expect(mockFile.preparation).toHaveBeenCalledWith(7, '12');
  expect(simple(rendu)).toContain('Analyse fictive');
});
