// Rôle : régression (MOB-24) : la photo que l'enseignant a choisi de montrer s'affiche ; sans photo, ou avec une adresse qui n'est pas une image, ses initiales.
import { Image } from 'react-native';
import { doublerEcrans, texteEcrit } from '../aides-test/ecrans';

const { act, monter } = doublerEcrans(jest);
jest.doMock('../src/api/ficheCours', () => ({ telechargerCvCours: jest.fn() }));

const { textesCours } = require('../src/cours/textes');
const CarteEnseignant = require('../src/cours/CarteEnseignant').default;

const PHOTO = 'data:image/png;base64,iVBORw0KGgo=';
const fiche = (extra) => ({ enseignant: { id_user: 8, prenom: 'Ada', nom: 'Martin', presentation: 'Algèbre', ...extra }, tx: textesCours('fr').aPropos, langue: 'fr', idCours: 2 });
const images = (rendu) => rendu.root.findAllByType(Image);

test('la photo reçue s\'affiche à la place des initiales', async () => {
  const rendu = await monter(CarteEnseignant, fiche({ avatar_url: PHOTO }));
  expect(images(rendu).map((i) => i.props.source.uri)).toEqual([PHOTO]);
  expect(texteEcrit(rendu)).not.toMatch(/\bAM\b/);
});

test.each([[undefined], [null], ['https://exemple.test/photo.png'], ['data:text/html;base64,PGI+']])('sans image valable (%s) : les initiales', async (avatar_url) => {
  const rendu = await monter(CarteEnseignant, fiche({ avatar_url }));
  expect(images(rendu)).toHaveLength(0);
  expect(texteEcrit(rendu)).toMatch(/\bAM\b/);
});

test('une image illisible laisse la place aux initiales', async () => {
  const rendu = await monter(CarteEnseignant, fiche({ avatar_url: PHOTO }));
  await act(async () => images(rendu)[0].props.onError());
  expect(images(rendu)).toHaveLength(0);
  expect(texteEcrit(rendu)).toMatch(/\bAM\b/);
});

test('sans titre choisi, « Enseignant » sous le nom ; avec un titre, les deux', async () => {
  expect(texteEcrit(await monter(CarteEnseignant, fiche()))).toContain('Ada Martin Enseignant');
  expect(texteEcrit(await monter(CarteEnseignant, fiche({ titre: 'Dr' })))).toContain('Dr Ada Martin Enseignant');
});
