// Rôle : le QR du direct reprend la matrice de qrcode ; des bits de format abîmés ne passent pas (MOB-23, lot 1, relecture).
import QRCode from 'qrcode/lib/core/qrcode';
import { matriceQr } from '../src/direct/modulesQr';

const TEXTE = 'https://ecole.test/quiz/code/ABC234';

const matriceDe = (modules) => {
  const n = modules.size;
  const grille = [];
  for (let ligne = 0; ligne < n; ligne += 1) {
    const rangee = [];
    for (let colonne = 0; colonne < n; colonne += 1) rangee.push(Boolean(modules.get(ligne, colonne)));
    grille.push(rangee);
  }
  return grille;
};

const egales = (a, b) => JSON.stringify(a) === JSON.stringify(b);

test('la matrice d’un texte connu est celle de QRCode.create', () => {
  const attendue = matriceDe(QRCode.create(TEXTE, { errorCorrectionLevel: 'M' }).modules);
  expect(matriceQr(TEXTE)).toEqual(attendue);
});

test('une matrice abîmée exprès dans les bits de format n’est plus égale', () => {
  const attendue = matriceDe(QRCode.create(TEXTE, { errorCorrectionLevel: 'M' }).modules);
  const abimee = matriceQr(TEXTE).map((ligne) => [...ligne]);
  abimee[8][0] = !abimee[8][0];
  expect(egales(abimee, attendue)).toBe(false);
  expect(() => expect(abimee).toEqual(attendue)).toThrow();
});
