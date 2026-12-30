// Rôle : les premiers octets d'un fichier, avec le `slice()` d'Expo tel qu'il est : il crée un Blob de React Native, qui refuse les octets.
const mockOctets = new Uint8Array(40).map((_, i) => i);
const mockFermer = jest.fn();
let mockIllisible = false;
jest.mock('react-native/Libraries/Blob/NativeBlobModule', () => ({ __esModule: true, default: { getConstants: () => ({}), createFromParts() {}, release() {}, addNetworkingHandler() {} } }));
jest.mock('expo-file-system', () => ({
  FileMode: { ReadOnly: 'r' },
  File: class {
    slice(debut, fin) {
      const { default: Blob } = jest.requireActual('react-native/Libraries/Blob/Blob');
      return new Blob([mockOctets.slice(debut, fin)]);
    }
    open(mode) {
      if (mode !== 'r') throw new Error('mode');
      return {
        readBytesSync: (n) => { if (mockIllisible) throw new Error('illisible'); return mockOctets.slice(0, n); },
        close: mockFermer,
      };
    }
  },
}));
const { premiersOctets } = require('../src/apercu/octets');

beforeEach(() => { mockIllisible = false; mockFermer.mockClear(); });

test('lit seulement le début du fichier, puis le referme', async () => {
  expect([...await premiersOctets('file:///cache/a.jpg', 4)]).toEqual([0, 1, 2, 3]);
  expect(await premiersOctets('file:///cache/a.jpg')).toHaveLength(16);
  expect(mockFermer).toHaveBeenCalledTimes(2);
});

test('un fichier illisible rejette, et se referme aussi', async () => {
  mockIllisible = true;
  await expect(premiersOctets('file:///cache/a.jpg')).rejects.toThrow('illisible');
  expect(mockFermer).toHaveBeenCalledTimes(1);
});
