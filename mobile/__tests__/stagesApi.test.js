jest.mock('expo-secure-store', () => ({ WHEN_UNLOCKED_THIS_DEVICE_ONLY: 'u', getItemAsync: jest.fn(), setItemAsync: jest.fn(), deleteItemAsync: jest.fn() }));
jest.mock('../src/api/client', () => ({
  planner: jest.fn(async () => ({})),
  biblio: jest.fn(),
  entetesAuthentifies: () => ({ 'X-Client': 'mobile', Authorization: 'Bearer jeton' }),
  ErreurApi: class ErreurApi extends Error {
    constructor(statut, message) {
      super(message);
      this.statut = statut;
    }
  },
}));

import { biblio, planner } from '../src/api/client';
import { chargerAvisStage, chargerIdeesProjet, partagerStage, sourcePhotoStage } from '../src/api/donnees';

/**
 * Avis de stage et idées de projet (STA-03) : les deux flux lisent l'API de Planner, plus StudyLib ;
 * la photo se dépose en corps brut, après l'avis, et se lit par un lien signé de 5 minutes.
 */

beforeEach(() => {
  planner.mockReset();
  planner.mockResolvedValue({});
  biblio.mockReset();
  global.fetch = jest.fn();
});

test('les avis se lisent sur l’API interne, avec la forme attendue par les cartes', async () => {
  const avis = { id: 4, company: 'Entreprise A', city: 'Ville', position: 'Stagiaire', rating: 4, is_paid: true, year_done: 2025, filiere: 'Filière A', has_photo: true };
  planner.mockResolvedValue({ data: [avis], pagination: { page: 1, hasNext: false } });
  await expect(chargerAvisStage()).resolves.toEqual([avis]);
  expect(planner).toHaveBeenCalledWith('/avis-stage');
  expect(biblio).not.toHaveBeenCalled();
});

test('les idées se lisent page par page, recherche comprise', async () => {
  const idee = { id: 1, title: 'Idée A', description: 'Un projet', level: 'L3', estimated_weeks: 8, difficulty: 'facile', filiere: 'Filière A' };
  planner.mockResolvedValue({ data: [idee], pagination: { page: 2, hasNext: true } });
  await expect(chargerIdeesProjet('robot', 2)).resolves.toEqual({ idees: [idee], suite: true });
  expect(planner).toHaveBeenCalledWith('/idees-projet?q=robot&page=2');
  expect(biblio).not.toHaveBeenCalled();
});

test('la photo d’un avis suit le lien signé de Planner, plus une adresse publique', async () => {
  planner.mockResolvedValue({ url: 'https://stockage.test/avis-4.jpg?signature=abc', expire_secondes: 300 });
  await expect(sourcePhotoStage(4)).resolves.toEqual({ uri: 'https://stockage.test/avis-4.jpg?signature=abc' });
  expect(planner).toHaveBeenCalledWith('/avis-stage/4/photo');
});

test('un avis sans photo part en JSON, et rien d’autre ne suit', async () => {
  planner.mockResolvedValue({ avis: { id: 9, company: 'Entreprise A' }, modifie: false });
  const avis = { company_name: 'Entreprise A', description: 'Un stage formateur.', rating: 4, is_paid: false, consent: true };
  await expect(partagerStage(avis)).resolves.toEqual({ id: 9, company: 'Entreprise A' });
  expect(planner).toHaveBeenCalledWith('/avis-stage', { method: 'POST', body: avis });
  expect(global.fetch).not.toHaveBeenCalled();
});

test('la photo part après l’avis, en corps brut du type annoncé', async () => {
  planner.mockResolvedValue({ avis: { id: 9 }, modifie: false });
  const image = { type: 'image/jpeg' };
  global.fetch.mockResolvedValueOnce({ ok: true, blob: async () => image }).mockResolvedValueOnce({ ok: true, status: 200 });
  await partagerStage({ company_name: 'Entreprise A' }, { uri: 'file:///photos/stage.jpg', octets: 2048 });

  const [url, options] = global.fetch.mock.calls[1];
  expect(url).toMatch(/\/api\/avis-stage\/9\/photo\?nom=stage\.jpg$/);
  expect(options).toMatchObject({ method: 'PUT', body: image });
  expect(options.headers).toMatchObject({ 'Content-Type': 'image/jpeg', Authorization: 'Bearer jeton' });
});

test('une photo refusée fait échouer l’envoi, l’avis restant déposé', async () => {
  planner.mockResolvedValue({ avis: { id: 9 }, modifie: false });
  global.fetch.mockResolvedValueOnce({ ok: true, blob: async () => ({ type: 'image/jpeg' }) }).mockResolvedValueOnce({ ok: false, status: 413 });
  await expect(partagerStage({ company_name: 'Entreprise A' }, { uri: 'file:///photos/stage.jpg' })).rejects.toMatchObject({ statut: 413 });
  expect(planner).toHaveBeenCalledTimes(1);
});
