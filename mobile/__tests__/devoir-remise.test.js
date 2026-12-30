// Rôle : l'étudiant sait où en est son devoir (COU-02, suivi des rendus) : à rendre, en retard, rendu à temps ou en retard et de combien, effet d'un remplacement tardif, note et commentaire, copie arrivée annoncée.
import { AccessibilityInfo } from 'react-native';
import { bouton, doublerEcrans, texteEcrit } from '../aides-test/ecrans';

const parametres = { id: '7', type: 'fichier' };
const { act, monter } = doublerEcrans(jest, { parametres });
jest.mock('../../shared/fonctions.js', () => ({ ...jest.requireActual('../../shared/fonctions.js'), DEVOIRS_FICHIER_ACTIFS: true }));
const mockCopie = { choisirCopie: jest.fn(), envoyerCopie: jest.fn() };
jest.doMock('../src/devoir/copie', () => mockCopie);
const mockPlanner = jest.fn();
jest.doMock('../src/api/client', () => ({ planner: (...a) => mockPlanner(...a), entetesAuthentifies: () => ({}) }));

const Ecran = require('../src/app/devoir/[id]').default;
const { ecartRetard } = require('../src/devoir/remise');

const HEURE = 3_600_000;
const dans = (ms) => new Date(Date.now() + ms).toISOString();
const COPIE = { nom: 'rapport.pdf', type_mime: 'application/pdf', taille: 1024 };
const fiche = ({ limite, rendu = null, copie = rendu ? COPIE : null }) => ({ devoir: { titre: 'Rapport fictif', date_limite: limite }, enonce: null, copie, rendu });
const remis = (plus) => ({ note: null, commentaire: null, en_retard: false, mode_rendu: 'fichier', rendu_le: dans(-30 * HEURE), ...plus });
const ouvrir = async (detail) => {
  mockPlanner.mockReset().mockResolvedValue(detail);
  return monter(Ecran);
};
const ENCORE = 'Vous pouvez encore rendre votre copie. Elle sera marquée en retard.';
const REMPLACER_TARD = 'Si vous remplacez votre copie, elle sera marquée en retard.';

test('le retard se compte en minutes, en heures, puis en jours, à l’unité entamée', () => {
  const limite = '2026-12-20T18:00:00Z';
  expect(ecartRetard(limite, '2026-12-20T18:00:00Z')).toEqual({ cle: 'minutes', count: 1 });
  expect(ecartRetard(limite, '2026-12-20T18:40:00Z')).toEqual({ cle: 'minutes', count: 40 });
  expect(ecartRetard(limite, '2026-12-20T20:30:00Z')).toEqual({ cle: 'heures', count: 3 });
  expect(ecartRetard(limite, '2026-12-22T19:00:00Z')).toEqual({ cle: 'jours', count: 3 });
  expect(ecartRetard(limite, '2026-12-20T17:00:00Z')).toBeNull();
  expect(ecartRetard(limite, null)).toBeNull();
});

test('un devoir mal chargé se relit d’un geste ; introuvable, il n’y a rien à relire', async () => {
  mockPlanner.mockReset().mockRejectedValueOnce(Object.assign(new Error('refus'), { statut: 500 })).mockResolvedValue(fiche({ limite: dans(48 * HEURE) }));
  const rendu = await monter(Ecran);
  expect(texteEcrit(rendu)).toContain('Ce devoir n’a pas pu s’ouvrir.');
  await act(async () => { await bouton(rendu, 'Réessayer').props.onPress(); });
  expect(texteEcrit(rendu)).toContain('Rapport fictif');
  expect(texteEcrit(rendu)).not.toContain('n’a pas pu s’ouvrir');
  mockPlanner.mockReset().mockRejectedValue(Object.assign(new Error('refus'), { statut: 404 }));
  expect(bouton(await monter(Ecran), 'Réessayer')).toBeUndefined();
});

test('rien de rendu : la date limite, puis le retard et ce qui reste possible', async () => {
  const avant = await ouvrir(fiche({ limite: dans(48 * HEURE) }));
  expect(texteEcrit(avant)).toContain('À rendre avant le');
  expect(texteEcrit(avant)).not.toContain('En retard');
  const apres = await ouvrir(fiche({ limite: dans(-2 * HEURE) }));
  expect(texteEcrit(apres)).toContain('En retard : à rendre avant le');
  expect(texteEcrit(apres)).toContain(ENCORE);
  expect(bouton(apres, 'Rendre ma copie')).toBeTruthy();
});

test('rendu : la date et « à temps » ; après la date limite, remplacer dit son effet', async () => {
  const avant = await ouvrir(fiche({ limite: dans(48 * HEURE), rendu: remis() }));
  expect(texteEcrit(avant)).toMatch(/Rendu le .+, à temps/);
  expect(texteEcrit(avant)).not.toContain(REMPLACER_TARD);
  expect(bouton(avant, 'Remplacer ma copie')).toBeTruthy();
  const apres = await ouvrir(fiche({ limite: dans(-HEURE), rendu: remis() }));
  expect(texteEcrit(apres)).toContain(REMPLACER_TARD);
});

test('rendu en retard : de combien ; noté : la note, le commentaire et plus rien à déposer', async () => {
  const limite = dans(-80 * HEURE);
  const rendu = remis({ en_retard: true });
  expect(texteEcrit(await ouvrir(fiche({ limite, rendu })))).toMatch(/Rendu le .+, en retard de 3 jours/);
  const note = await ouvrir(fiche({ limite, rendu: { ...rendu, note: 14, commentaire: 'Plan clair.' } }));
  expect(texteEcrit(note)).toContain('14/20');
  expect(texteEcrit(note)).toContain('Plan clair.');
  expect(bouton(note, 'Remplacer ma copie')).toBeFalsy();
  expect(texteEcrit(note)).not.toContain(REMPLACER_TARD);
});

test('noté sans fichier : rendu sur papier', async () => {
  expect(texteEcrit(await ouvrir(fiche({ limite: dans(-HEURE), copie: null, rendu: remis({ mode_rendu: 'papier', note: 12 }) })))).toContain('Rendu sur papier');
});

test('copie arrivée : annoncée, et l’écran passe de « À rendre » à « Rendu »', async () => {
  const annonce = jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => {});
  const limite = dans(48 * HEURE);
  const rendu = await ouvrir(fiche({ limite }));
  mockCopie.choisirCopie.mockResolvedValue({ ok: true, uri: 'file:///fictif.pdf', nom: 'fictif.pdf', mime: 'application/pdf' });
  mockCopie.envoyerCopie.mockResolvedValue({ ok: true });
  mockPlanner.mockResolvedValue(fiche({ limite, rendu: remis() }));
  await act(async () => { await bouton(rendu, 'Rendre ma copie').props.onPress(); });
  await act(async () => { await bouton(rendu, 'Choisir un fichier').props.onPress(); });
  expect(annonce.mock.calls).toEqual([['Votre copie est arrivée.']]);
  expect(texteEcrit(rendu)).toMatch(/Rendu le .+, à temps/);
  annonce.mockRestore();
});

test('copie arrivée, puis un mauvais fichier choisi : l’erreur seule, sans la coche d’avant', async () => {
  const annonce = jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => {});
  const limite = dans(48 * HEURE);
  const rendu = await ouvrir(fiche({ limite }));
  mockCopie.choisirCopie.mockResolvedValueOnce({ ok: true, uri: 'file:///fictif.pdf', nom: 'fictif.pdf', mime: 'application/pdf' });
  mockCopie.envoyerCopie.mockResolvedValue({ ok: true });
  mockPlanner.mockResolvedValue(fiche({ limite, rendu: remis() }));
  await act(async () => { await bouton(rendu, 'Rendre ma copie').props.onPress(); });
  await act(async () => { await bouton(rendu, 'Choisir un fichier').props.onPress(); });
  expect(texteEcrit(rendu)).toContain('Votre copie est arrivée.');
  mockCopie.choisirCopie.mockResolvedValueOnce({ ok: false, raison: 'signature' });
  await act(async () => { await bouton(rendu, 'Remplacer ma copie').props.onPress(); });
  await act(async () => { await bouton(rendu, 'Choisir un fichier').props.onPress(); });
  expect(texteEcrit(rendu)).not.toContain('Votre copie est arrivée.');
  expect(annonce.mock.calls.filter(([dit]) => dit === 'Votre copie est arrivée.')).toHaveLength(1);
  annonce.mockRestore();
});

describe('règle de retard (COU-02, lot 2)', () => {
  const avec = (limite, plus) => { const f = fiche({ limite }); return { ...f, devoir: { ...f.devoir, depot_ouvert: true, date_fermeture: null, delai_accorde: false, ...plus } }; };

  test('avant la date limite : ce qui se passera après, selon la règle ; un délai accordé est dit', async () => {
    const limite = dans(48 * HEURE);
    expect(texteEcrit(await ouvrir(avec(limite, { regle_retard: 'accepter' })))).toContain('votre copie sera acceptée et marquée en retard');
    expect(texteEcrit(await ouvrir(avec(limite, { regle_retard: 'delai', date_fermeture: dans(96 * HEURE) })))).toContain('vous pourrez encore rendre votre copie jusqu’au');
    const ferme = texteEcrit(await ouvrir(avec(limite, { regle_retard: 'fermer', date_fermeture: limite, delai_accorde: true })));
    expect(ferme).toContain('Après cette date, le dépôt sera fermé.');
    expect(ferme).toContain('Délai accordé : à rendre avant le');
  });

  test('après la date limite, avant la fin des dépôts : jusqu’à quand rendre', async () => {
    const rendu = await ouvrir(avec(dans(-HEURE), { regle_retard: 'delai', date_fermeture: dans(20 * HEURE) }));
    expect(texteEcrit(rendu)).toContain('Vous pouvez encore rendre votre copie jusqu’au');
    expect(bouton(rendu, 'Rendre ma copie')).toBeTruthy();
  });

  test('dépôt fermé : la raison à la place du bouton, copie déposée ou non', async () => {
    const plus = { regle_retard: 'fermer', date_fermeture: dans(-HEURE), depot_ouvert: false };
    const rien = await ouvrir(avec(dans(-HEURE), plus));
    expect(texteEcrit(rien)).toContain('Le dépôt est fermé depuis le');
    expect(bouton(rien, 'Rendre ma copie')).toBeFalsy();
    const remise = await ouvrir({ ...avec(dans(-HEURE), plus), copie: COPIE, rendu: remis() });
    expect(texteEcrit(remise)).toContain('Votre copie ne peut plus être remplacée.');
    expect(bouton(remise, 'Remplacer ma copie')).toBeFalsy();
  });

  test('le dépôt ferme pendant l’envoi : la raison est dite, et le bouton disparaît', async () => {
    const rendu = await ouvrir(avec(dans(HEURE), { regle_retard: 'fermer', date_fermeture: dans(HEURE) }));
    mockCopie.choisirCopie.mockResolvedValue({ ok: true, uri: 'file:///fictif.pdf', nom: 'fictif.pdf', mime: 'application/pdf' });
    mockCopie.envoyerCopie.mockResolvedValue({ ok: false, raison: 'ferme' });
    mockPlanner.mockResolvedValue(avec(dans(-HEURE), { regle_retard: 'fermer', date_fermeture: dans(-HEURE), depot_ouvert: false }));
    await act(async () => { await bouton(rendu, 'Rendre ma copie').props.onPress(); });
    await act(async () => { await bouton(rendu, 'Choisir un fichier').props.onPress(); });
    expect(texteEcrit(rendu)).toContain('Votre copie n’est pas partie : le dépôt est fermé.');
    expect(texteEcrit(rendu)).not.toContain('Votre copie est arrivée.');
    expect(bouton(rendu, 'Rendre ma copie')).toBeFalsy();
    expect(bouton(rendu, 'Renvoyer fictif.pdf')).toBeFalsy();
  });
});
