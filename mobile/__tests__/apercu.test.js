// Rôle : signature, mode d'affichage et poids d'un fichier déposé (avenant 4, M8).
import { controlerEnvoi, formaterPoids, modeDe, modeDuType, natureDe, TYPES_COPIE, TYPES_COPIE_RENDUE, TYPES_CV } from '../src/apercu/signatures';

const octets = (...nombres) => new Uint8Array(nombres);
const PDF = octets(0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34);
const PNG = octets(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a);
const JPEG = octets(0xff, 0xd8, 0xff, 0xe0);
const WEBP = octets(0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50);
const ZIP = octets(0x50, 0x4b, 0x03, 0x04);
const OLE = octets(0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1);
const EXE = octets(0x4d, 0x5a, 0x90, 0x00);

test('chaque type vrai est reconnu, un faux fichier ne l’est pas', () => {
  expect(natureDe(PDF)).toBe('pdf');
  expect(natureDe(PNG)).toBe('png');
  expect(natureDe(JPEG)).toBe('jpeg');
  expect(natureDe(WEBP)).toBe('webp');
  expect(natureDe(ZIP)).toBe('zip');
  expect(natureDe(OLE)).toBe('ole');
  expect(natureDe(EXE)).toBeNull();
  expect(natureDe(octets(0x25, 0x50, 0x44))).toBeNull();
  expect(natureDe(new Uint8Array())).toBeNull();
});

test('un PDF, une image, un Word ou un PowerPoint vrais passent ; un exécutable renommé est refusé', () => {
  expect(controlerEnvoi(PDF, TYPES_CV).ok).toBe(true);
  expect(controlerEnvoi(EXE, TYPES_CV, 'application/pdf', 'cv.pdf')).toEqual({ ok: false, raison: 'signature', nature: null });
  expect(controlerEnvoi(ZIP, TYPES_CV, 'application/pdf', 'cv.pdf').ok).toBe(false);
  expect(controlerEnvoi(PDF, TYPES_COPIE, 'application/pdf', 'copie.pdf').mode).toBe('pdf');
  expect(controlerEnvoi(PNG, TYPES_COPIE, 'image/png', 'a.png').mode).toBe('image');
  expect(controlerEnvoi(JPEG, TYPES_COPIE, 'image/jpeg', 'a.jpg').ok).toBe(true);
  expect(controlerEnvoi(WEBP, TYPES_COPIE, 'image/webp', 'a.webp').ok).toBe(true);
  expect(controlerEnvoi(ZIP, TYPES_COPIE, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'a.docx').mode).toBe('externe');
  expect(controlerEnvoi(ZIP, TYPES_COPIE, 'application/vnd.openxmlformats-officedocument.presentationml.presentation', 'a.pptx').ok).toBe(true);
  expect(controlerEnvoi(OLE, TYPES_COPIE, 'application/msword', 'a.doc').ok).toBe(true);
  expect(controlerEnvoi(OLE, TYPES_COPIE_RENDUE, 'application/msword', 'a.doc').ok).toBe(false);
  expect(controlerEnvoi(ZIP, TYPES_COPIE_RENDUE, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'a.docx').ok).toBe(true);
  expect(controlerEnvoi(EXE, TYPES_COPIE, 'application/pdf', 'piege.pdf').ok).toBe(false);
  expect(controlerEnvoi(PNG, TYPES_COPIE, 'image/jpeg', 'piege.jpg').ok).toBe(false);
});

test('le mode d’affichage suit le type : PDF et image dans l’application, Word et PowerPoint dehors', () => {
  expect(modeDe('pdf')).toBe('pdf');
  expect(modeDe('png')).toBe('image');
  expect(modeDe('jpeg')).toBe('image');
  expect(modeDe('webp')).toBe('image');
  expect(modeDe('zip')).toBe('externe');
  expect(modeDe('ole')).toBe('externe');
  expect(modeDuType('application/pdf')).toBe('pdf');
  expect(modeDuType('image/png')).toBe('image');
  expect(modeDuType('image/jpeg')).toBe('image');
  expect(modeDuType('application/vnd.openxmlformats-officedocument.wordprocessingml.document')).toBe('externe');
  expect(modeDuType('application/vnd.ms-powerpoint')).toBe('externe');
});

test('le poids s’affiche en Ko ou en Mo avant le téléchargement, et reste vide si on ne le connaît pas', () => {
  expect(formaterPoids(1024)).toBe('1 Ko');
  expect(formaterPoids(1536)).toBe('2 Ko');
  expect(formaterPoids(1048576)).toBe('1,0 Mo');
  expect(formaterPoids(2.5 * 1048576)).toBe('2,5 Mo');
  expect(formaterPoids(0)).toBe('');
  expect(formaterPoids(null)).toBe('');
  expect(formaterPoids(undefined)).toBe('');
});
