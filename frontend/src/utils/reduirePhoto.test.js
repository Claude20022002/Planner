/** Réduction de la photo de profil (MOB-22) : 256 px et 40 Ko au plus. L'ancien code (300 px, sans plafond) ferait échouer ce test. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { COTE_MAX, POIDS_MAX, PhotoRefusee, dimensionsPhoto, photoAffichable, poidsDecode, reduirePhoto } from './reduirePhoto.js';

const jpegSimule = (largeur, hauteur, qualite) => {
  const taille = Math.round(largeur * hauteur * qualite);
  const brut = Math.ceil((taille * 4) / 3);
  const dataUrl = `data:image/jpeg;base64,${'A'.repeat(brut)}`;
  return { dataUrl, taille: poidsDecode(dataUrl), largeur, hauteur };
};

const outilsDe = (largeur, hauteur, facteur = 1) => ({
  charger: async () => ({ width: largeur, height: hauteur }),
  creerCanvas: (l, h) => ({
    largeur: l,
    hauteur: h,
    dessiner() {},
    jpeg: async (qualite) => jpegSimule(l, h, qualite * facteur),
  }),
});

test('le côté le plus long d\'une grande photo passe à 256 px', () => {
  assert.deepEqual(dimensionsPhoto(1200, 900), { largeur: 256, hauteur: 192 });
  assert.deepEqual(dimensionsPhoto(900, 1200), { largeur: 192, hauteur: 256 });
  assert.deepEqual(dimensionsPhoto(200, 100), { largeur: 200, hauteur: 100 });
  assert.equal(COTE_MAX, 256);
});

test('une grande image sort à 256 px et 40 Ko au plus', async () => {
  const photo = await reduirePhoto({ type: 'image/jpeg' }, outilsDe(1600, 1200));
  assert.equal(Math.max(photo.largeur, photo.hauteur), 256);
  assert.ok(photo.taille <= POIDS_MAX, `poids ${photo.taille}`);
  assert.match(photo.dataUrl, /^data:image\/jpeg/);
});

test('une photo déjà petite garde ses dimensions et passe sous 40 Ko', async () => {
  const photo = await reduirePhoto({ type: 'image/png' }, outilsDe(120, 80, 0.2));
  assert.deepEqual({ largeur: photo.largeur, hauteur: photo.hauteur }, { largeur: 120, hauteur: 80 });
  assert.ok(photo.taille <= POIDS_MAX);
});

test('un JPEG encore trop lourd après les paliers est refusé', async () => {
  await assert.rejects(
    () => reduirePhoto({ type: 'image/jpeg' }, outilsDe(256, 256, 8)),
    (erreur) => erreur instanceof PhotoRefusee && erreur.raison === 'tropLourde',
  );
});

test('un fichier qui n\'est pas une image est refusé', async () => {
  await assert.rejects(() => reduirePhoto({ type: 'application/pdf' }), (erreur) => erreur.raison === 'type');
});

test('une photo enregistrée de plus de 40 Ko ne s\'affiche pas', () => {
  const petite = jpegSimule(64, 64, 0.5);
  const lourde = jpegSimule(300, 300, 0.8);
  assert.equal(photoAffichable(petite.dataUrl), petite.taille <= POIDS_MAX);
  assert.equal(photoAffichable(lourde.dataUrl), false);
  assert.equal(photoAffichable(''), false);
});
