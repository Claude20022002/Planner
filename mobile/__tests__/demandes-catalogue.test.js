// Rôle : parcours étudiant du catalogue, de la remise et de la lecture hors ligne (DOC-03, lot C).
import { bouton, doublerEcrans, parEtiquette, parRole, texteEcrit } from '../aides-test/ecrans';

jest.mock('../src/verre/Verre', () => ({ FondFlou: () => null, Verre: () => null, useMargeOnglets: () => 0 }));
jest.mock('../src/documents/demandesApi', () => ({
  envoyerDemande: jest.fn(), listerDemandes: jest.fn(), lireDemande: jest.fn(),
  listerModelesDemandables: jest.fn(async () => ({ data: [{ id: 1, titre: 'Bulletin' }] })),
  lireDocumentDelivre: jest.fn(), telechargerPdfDemande: jest.fn(),
  lireCatalogueEnseignant: jest.fn(async () => ({ data: [], creation_active: true })),
  envoyerDemandeEnseignant: jest.fn(),
}));

const routeur = {};
const { act, monter } = doublerEcrans(jest, { routeur, parametres: { id: '12' } });
const { corpsCreation, cleDemande, CLE_LISTE } = require('../src/documents/demandes');
const { ecrireCache, viderCache } = require('../src/cache');
const api = require('../src/documents/demandesApi');
const reseau = require('expo-network');
const libelleEnvoyer = 'Envoyer la demande';
const libelleCreer = 'Demander un document';
const libellePdf = 'Télécharger le PDF';
const deconnecte = { isConnected: false };

const demande = { id: 12, etat: 'prete', code_catalogue: 'attestation_scolarite', cree_le: '2099-03-12' };
const pdf = {
  ...demande, mode_delivrance: 'fichier', fichier: { nom: 'Ecole.pdf', type_mime: 'application/pdf', taille: 4096 },
  etapes: [{ etat: 'envoyee', le: '2099-03-12' }, { etat: 'prete', le: '2099-03-15' }],
};
const toucher = (rendu, nom) => act(async () => { await bouton(rendu, nom).props.onPress(); });
const grise = (rendu, nom) => parEtiquette(rendu, nom)[0].props.accessibilityState?.disabled;
const champ = (rendu, nom) => parEtiquette(rendu, nom).find((n) => n.props.onChangeText);
const lesDemandes = () => monter(require('../src/app/documents/index').default);
const demander = () => monter(require('../src/app/documents/demander').default);
const ouvrirListe = async (rendu) => {
  const champ = parEtiquette(rendu, /Document demandé/)[0];
  await act(async () => { await bouton(rendu, champ.props.accessibilityLabel).props.onPress(); });
};
const suivi = () => monter(require('../src/app/demandes/[id]').default);

beforeEach(async () => {
  jest.clearAllMocks();
  await viderCache();
});

test('le catalogue affiche six documents et Autre, et le bulletin se demande directement', async () => {
  api.envoyerDemande.mockResolvedValueOnce({ id: 12 });
  const rendu = await demander();
  await ouvrirListe(rendu);
  expect(parRole(rendu, 'radio').map((n) => n.props.accessibilityLabel)).toEqual([
    'Convention de stage', "Attestation d'inscription", 'Attestation de scolarité', 'Homologation',
    'Bulletin', 'Attestation de réussite', 'Autre document',
  ]);
  expect(api.listerModelesDemandables).not.toHaveBeenCalled();
  await toucher(rendu, 'Bulletin');
  await toucher(rendu, libelleEnvoyer);
  expect(api.envoyerDemande).toHaveBeenCalledWith({ codeCatalogue: 'bulletin', libelle: '', usage: '' });
  expect(routeur.replace).toHaveBeenCalledWith('/demandes/12');
});

test('Autre exige un libellé de 200 caractères au plus et garde la saisie après un refus', async () => {
  api.envoyerDemande.mockRejectedValueOnce({ code: 'DEMANDE_EN_DOUBLE' });
  const rendu = await demander();
  await ouvrirListe(rendu);
  await toucher(rendu, 'Autre document');
  expect(grise(rendu, libelleEnvoyer)).toBe(true);
  expect(champ(rendu, 'Nom du document').props.maxLength).toBe(200);
  await act(async () => champ(rendu, 'Nom du document').props.onChangeText('Lettre de stage'));
  await toucher(rendu, libelleEnvoyer);
  expect(api.envoyerDemande).toHaveBeenCalledWith({ codeCatalogue: 'autre', libelle: 'Lettre de stage', usage: '' });
  expect(champ(rendu, 'Nom du document').props.value).toBe('Lettre de stage');
  expect(texteEcrit(rendu)).toContain('Une demande de ce document est déjà en cours.');
});

test('le corps envoyé contient un seul choix et refuse un libellé vide ou trop long', () => {
  expect(corpsCreation({ codeCatalogue: 'bulletin', libelle: 'Ignoré', idModele: 9 })).toEqual({ code_catalogue: 'bulletin' });
  const libelle = 'A'.repeat(200);
  expect(corpsCreation({ codeCatalogue: 'autre', libelle: ` ${libelle} `, usage: ' stage ' })).toEqual({ libelle, usage: 'stage' });
  expect(corpsCreation({ codeCatalogue: 'autre', libelle: '   ' })).toBeNull();
  expect(corpsCreation({ codeCatalogue: 'autre', libelle: `${libelle}a` })).toBeNull();
  expect(corpsCreation({ codeCatalogue: 'inconnu' })).toBeNull();
});

test('Mes documents relit les titres du catalogue et du libellé libre, avec la création bloquée hors ligne', async () => {
  await ecrireCache(CLE_LISTE, [demande, { id: 13, etat: 'envoyee', libelle: 'Lettre de stage' }]);
  api.listerDemandes.mockRejectedValueOnce({ code: 'RESEAU' });
  const rendu = await lesDemandes();
  const ecrit = texteEcrit(rendu);
  expect(ecrit).toContain('Attestation de scolarité');
  expect(ecrit).toContain('Lettre de stage');
  expect(ecrit).toContain('Reconnectez-vous pour demander un document.');
  expect(grise(rendu, libelleCreer)).toBe(true);
  await toucher(rendu, libelleCreer);
  expect(routeur.push).not.toHaveBeenCalled();
});

test('le bouton d’envoi reste muet hors ligne même après avoir choisi un document', async () => {
  const connecte = reseau.useNetworkState();
  reseau.useNetworkState.mockReturnValue(deconnecte);
  try {
    const rendu = await demander();
    await ouvrirListe(rendu);
    await toucher(rendu, 'Bulletin');
    expect(grise(rendu, libelleEnvoyer)).toBe(true);
    expect(texteEcrit(rendu)).toContain('Reconnectez-vous pour demander un document.');
    await toucher(rendu, libelleEnvoyer);
    expect(api.envoyerDemande).not.toHaveBeenCalled();
  } finally {
    reseau.useNetworkState.mockReturnValue(connecte);
  }
});

test('le PDF annonce son poids et la phrase visée avant tout téléchargement', async () => {
  api.lireDemande.mockResolvedValueOnce(pdf);
  api.telechargerPdfDemande.mockReturnValueOnce({ promesse: Promise.resolve({ uri: 'file:///ecole.pdf' }) });
  const rendu = await suivi();
  const ecrit = texteEcrit(rendu);
  expect(ecrit).toContain("Document déposé par l'école. Il n'a pas de code de vérification.");
  expect(ecrit).toMatch(/Ecole\.pdf.*4 Ko.*Télécharger le PDF/);
  expect(api.telechargerPdfDemande).not.toHaveBeenCalled();
  await toucher(rendu, libellePdf);
  expect(api.telechargerPdfDemande).toHaveBeenCalledWith(pdf, expect.any(Function));
  expect(routeur.push).toHaveBeenCalledWith(expect.objectContaining({ pathname: '/apercu', params: expect.objectContaining({ uri: 'file:///ecole.pdf' }) }));
});

test('le détail en cache relit la frise et bloque le téléchargement hors ligne', async () => {
  await ecrireCache(cleDemande(12), { demande: pdf, document: null });
  api.lireDemande.mockRejectedValueOnce({ code: 'RESEAU' });
  const rendu = await suivi();
  expect(texteEcrit(rendu)).toMatch(/Envoyée.*Prête.*Reconnectez-vous pour télécharger le PDF/);
  expect(grise(rendu, libellePdf)).toBe(true);
  await toucher(rendu, libellePdf);
  expect(api.telechargerPdfDemande).not.toHaveBeenCalled();
});

test('un original au guichet affiche la phrase visée et sa date de disponibilité', async () => {
  api.lireDemande.mockResolvedValueOnce({ ...demande, mode_delivrance: 'guichet', pret_guichet_le: '2099-03-15T10:00:00Z' });
  const rendu = await suivi();
  const ecrit = texteEcrit(rendu);
  expect(ecrit).toContain("Prêt à retirer au guichet. Il n'a pas de code de vérification.");
  expect(ecrit).toContain('Disponible au guichet depuis le 15 mars');
  expect(bouton(rendu, libellePdf)).toBeUndefined();
});

test('le blocage pour frais emploie la phrase visée dans le détail et la frise', async () => {
  const texte = 'Frais de scolarité à régulariser auprès du service financier.';
  const etape = { etat: 'bloquee', motif_code: 'frais', le: '2099-03-15' };
  api.lireDemande.mockResolvedValueOnce({ ...demande, ...etape, etapes: [etape] })
    .mockResolvedValueOnce({ ...demande, etat: 'en_cours', etapes: [etape, { etat: 'en_cours', le: '2099-03-16' }] });
  const rendu = await suivi();
  expect(texteEcrit(rendu)).toContain(`Ce qu’il faut faire ${texte}`);
  expect(texteEcrit(await suivi())).toContain(`Bloquée ${texte}`);
});
