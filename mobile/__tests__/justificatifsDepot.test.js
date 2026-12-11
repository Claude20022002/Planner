const effacees = [];
jest.mock('expo-file-system', () => ({
  File: class {
    constructor(uri) { this.uri = uri; this.exists = true; this.size = 80; }
    delete() { effacees.push(this.uri); }
  },
}));
jest.mock('expo-image-picker', () => ({
  requestCameraPermissionsAsync: jest.fn(async () => ({ granted: true })),
  requestMediaLibraryPermissionsAsync: jest.fn(async () => ({ granted: true })),
  launchCameraAsync: jest.fn(async () => ({ canceled: false, assets: [{ uri: 'camera://brut', width: 4000 }] })),
  launchImageLibraryAsync: jest.fn(async () => ({ canceled: false, assets: [{ uri: 'galerie://brut', width: 3000 }] })),
}));
jest.mock('expo-document-picker', () => ({
  getDocumentAsync: jest.fn(async () => ({ canceled: false, assets: [{ uri: 'cache://piece.pdf', size: 1200 }] })),
}));
jest.mock('../src/stage/photo', () => ({
  reduirePhoto: jest.fn(async (asset) => ({ uri: `cache://reduite-${asset.uri}`, octets: 4000 })),
  PhotoTropLourde: class PhotoTropLourde extends Error {},
}));

/**
 * Photo réduite, PDF du sélecteur, copie effacée après l'envoi, à l'abandon et à la fermeture.
 */
import * as DocumentPicker from 'expo-document-picker';
import { reduirePhoto } from '../src/stage/photo';
import { choisirPdf, choisirPhoto, cloturer, prendrePhoto } from '../src/justificatifs/depot';

beforeEach(() => {
  effacees.length = 0;
  reduirePhoto.mockClear();
  DocumentPicker.getDocumentAsync.mockClear();
});

test('la photo appelle reduirePhoto et le PDF passe par le sélecteur', async () => {
  const prise = await prendrePhoto();
  const galerie = await choisirPhoto();
  const pdf = await choisirPdf();
  expect(reduirePhoto).toHaveBeenCalledTimes(2);
  expect(prise).toMatchObject({ ok: true, mime: 'image/jpeg', origine: 'appareil', vignette: true });
  expect(galerie.origine).toBe('galerie');
  expect(DocumentPicker.getDocumentAsync).toHaveBeenCalledTimes(1);
  expect(pdf).toMatchObject({ ok: true, uri: 'cache://piece.pdf', mime: 'application/pdf', vignette: false });
  expect(reduirePhoto).not.toHaveBeenCalledTimes(3);
});

test('la copie locale disparaît après l’envoi, à l’abandon et à la fermeture', () => {
  const photo = { uri: 'cache://reduite.jpg', source: 'camera://brut', origine: 'appareil' };
  const pdf = { uri: 'cache://piece.pdf', origine: 'pdf' };
  cloturer(photo, 'envoi');
  cloturer(pdf, 'abandon');
  cloturer({ uri: 'cache://reste.jpg', source: 'galerie://brut', origine: 'galerie' }, 'fermeture');
  expect(effacees).toEqual([
    'cache://reduite.jpg',
    'camera://brut',
    'cache://piece.pdf',
    'cache://reste.jpg',
  ]);
  expect(effacees).not.toContain('galerie://brut');
  cloturer(photo, 'autre');
  expect(effacees).toHaveLength(4);
});
