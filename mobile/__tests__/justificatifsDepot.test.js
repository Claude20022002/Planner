/**
 * Choix du fichier d'un justificatif (VSC-03a, lot 2) : photo prise ou choisie, PDF, 5 Mo au plus, et surtout
 * l'effacement de la copie dans le cache (un document peut être médical), jamais d'un fichier hors du cache.
 */
const mockSupprimer = jest.fn();
let mockExiste = true;
const mockFichiers = [];

jest.mock('expo-file-system', () => ({
  File: jest.fn().mockImplementation((uri) => {
    mockFichiers.push(uri);
    return { uri, get exists() { return mockExiste; }, delete: mockSupprimer };
  }),
  Paths: { cache: { uri: 'file:///cache/' } },
}));
jest.mock('expo-image-picker', () => ({
  requestCameraPermissionsAsync: jest.fn(),
  launchCameraAsync: jest.fn(),
  launchImageLibraryAsync: jest.fn(),
}));
jest.mock('expo-document-picker', () => ({ getDocumentAsync: jest.fn() }), { virtual: true });
jest.mock('../src/stage/photo', () => {
  class PhotoTropLourde extends Error {}
  return { PhotoTropLourde, reduirePhoto: jest.fn() };
});

const ImagePicker = require('expo-image-picker');
const DocumentPicker = require('expo-document-picker');
const { reduirePhoto, PhotoTropLourde } = require('../src/stage/photo');
const { ChoixRefuse, choisirPdf, choisirPhoto, effacerCopie, prendrePhoto } = require('../src/justificatifs/depot');

const MO = 1024 * 1024;

beforeEach(() => {
  jest.clearAllMocks();
  mockExiste = true;
  mockFichiers.length = 0;
  reduirePhoto.mockResolvedValue({ uri: 'file:///cache/reduite.jpg', largeur: 1600, hauteur: 1200, octets: 400_000 });
});

describe('effacerCopie', () => {
  test('efface une copie du cache', () => {
    effacerCopie('file:///cache/ImagePicker/abc.jpg');
    expect(mockSupprimer).toHaveBeenCalledTimes(1);
  });

  test('ne touche jamais un fichier hors du cache (la photothèque de l\'étudiant reste intacte)', () => {
    effacerCopie('file:///storage/emulated/0/DCIM/Camera/IMG_0001.jpg');
    effacerCopie('content://media/external/images/1');
    effacerCopie(undefined);
    expect(mockFichiers).toEqual([]);
    expect(mockSupprimer).not.toHaveBeenCalled();
  });

  test('un fichier déjà parti, ou une erreur du système, ne casse rien', () => {
    mockExiste = false;
    expect(() => effacerCopie('file:///cache/x.jpg')).not.toThrow();
    expect(mockSupprimer).not.toHaveBeenCalled();
    mockExiste = true;
    mockSupprimer.mockImplementationOnce(() => { throw new Error('disparu'); });
    expect(() => effacerCopie('file:///cache/y.jpg')).not.toThrow();
  });
});

describe('PDF', () => {
  test('un PDF de 5 Mo au plus est accepté, sans nom de fichier', async () => {
    DocumentPicker.getDocumentAsync.mockResolvedValue({ canceled: false, assets: [{ uri: 'file:///cache/Document/a.pdf', size: 2 * MO, name: 'certificat-hospitalisation.pdf' }] });
    const choisi = await choisirPdf();
    expect(choisi).toEqual({ uri: 'file:///cache/Document/a.pdf', type: 'application/pdf', octets: 2 * MO });
    expect(JSON.stringify(choisi)).not.toMatch(/certificat|hospital/i);
    expect(DocumentPicker.getDocumentAsync).toHaveBeenCalledWith(expect.objectContaining({ type: 'application/pdf', copyToCacheDirectory: true, multiple: false }));
  });

  test('plus de 5 Mo : refusé avant l\'envoi, et la copie est effacée', async () => {
    DocumentPicker.getDocumentAsync.mockResolvedValue({ canceled: false, assets: [{ uri: 'file:///cache/Document/gros.pdf', size: 5 * MO + 1 }] });
    await expect(choisirPdf()).rejects.toMatchObject({ cle: 'tropLourd' });
    expect(mockSupprimer).toHaveBeenCalledTimes(1);
  });

  test('un PDF vide est refusé et sa copie effacée ; annuler ne choisit rien', async () => {
    DocumentPicker.getDocumentAsync.mockResolvedValueOnce({ canceled: false, assets: [{ uri: 'file:///cache/Document/v.pdf', size: 0 }] });
    await expect(choisirPdf()).rejects.toBeInstanceOf(ChoixRefuse);
    expect(mockSupprimer).toHaveBeenCalledTimes(1);
    DocumentPicker.getDocumentAsync.mockResolvedValueOnce({ canceled: true, assets: null });
    expect(await choisirPdf()).toBeNull();
  });
});

describe('photo', () => {
  test('appareil refusé : message dédié, l\'appareil n\'est jamais lancé', async () => {
    ImagePicker.requestCameraPermissionsAsync.mockResolvedValue({ granted: false });
    await expect(prendrePhoto()).rejects.toMatchObject({ cle: 'appareilRefuse' });
    expect(ImagePicker.launchCameraAsync).not.toHaveBeenCalled();
  });

  test('photo prise : réduite en JPEG, et l\'original du cache est effacé', async () => {
    ImagePicker.requestCameraPermissionsAsync.mockResolvedValue({ granted: true });
    ImagePicker.launchCameraAsync.mockResolvedValue({ canceled: false, assets: [{ uri: 'file:///cache/ImagePicker/original.jpg', width: 4000, height: 3000 }] });
    const choisi = await prendrePhoto();
    expect(choisi).toEqual({ uri: 'file:///cache/reduite.jpg', type: 'image/jpeg', octets: 400_000 });
    expect(mockFichiers).toContain('file:///cache/ImagePicker/original.jpg');
    expect(mockSupprimer).toHaveBeenCalledTimes(1);
    expect(ImagePicker.launchCameraAsync).toHaveBeenCalledWith(expect.objectContaining({ exif: false }));
  });

  test('photo de la galerie : une seule image, sans données de position ; l\'original copié est effacé', async () => {
    ImagePicker.launchImageLibraryAsync.mockResolvedValue({ canceled: false, assets: [{ uri: 'file:///cache/ImagePicker/galerie.jpg', width: 3000, height: 2000 }] });
    expect(await choisirPhoto()).toMatchObject({ type: 'image/jpeg' });
    expect(ImagePicker.launchImageLibraryAsync).toHaveBeenCalledWith(expect.objectContaining({ allowsMultipleSelection: false, exif: false }));
    expect(mockSupprimer).toHaveBeenCalledTimes(1);
  });

  test('photo trop lourde même réduite : l\'erreur remonte et l\'original est quand même effacé', async () => {
    reduirePhoto.mockRejectedValueOnce(new PhotoTropLourde());
    ImagePicker.launchImageLibraryAsync.mockResolvedValue({ canceled: false, assets: [{ uri: 'file:///cache/ImagePicker/lourde.jpg', width: 9000, height: 9000 }] });
    await expect(choisirPhoto()).rejects.toBeInstanceOf(PhotoTropLourde);
    expect(mockSupprimer).toHaveBeenCalledTimes(1);
  });

  test('annuler la prise de photo ou le choix ne laisse rien', async () => {
    ImagePicker.requestCameraPermissionsAsync.mockResolvedValue({ granted: true });
    ImagePicker.launchCameraAsync.mockResolvedValue({ canceled: true, assets: null });
    expect(await prendrePhoto()).toBeNull();
    ImagePicker.launchImageLibraryAsync.mockResolvedValue({ canceled: true, assets: null });
    expect(await choisirPhoto()).toBeNull();
    expect(mockSupprimer).not.toHaveBeenCalled();
  });
});
