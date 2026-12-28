/** Fiche enseignant (MOB-22) : champs, aperçu, erreurs du serveur. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { champsApercu, cleErreurFiche, corpsEnvoi, depuisServeur, ficheVide } from './ficheEnseignant.js';
import { avisFichierCv, cleErreurCv, deposerCvApresAvis, retirerCvPuisRelire, TAILLE_MAX_CV } from './cvFiche.js';
import fr from '../../i18n/ficheEnseignant.fr.js';
import en from '../../i18n/ficheEnseignant.en.js';
import ar from '../../i18n/ficheEnseignant.ar.js';

const cles = (objet, prefixe = '') => Object.entries(objet).flatMap(([k, v]) => (typeof v === 'object' ? cles(v, `${prefixe}${k}.`) : [`${prefixe}${k}`]));

test('une fiche absente part vide, la case photo décochée', () => {
  assert.deepEqual(depuisServeur(null), ficheVide());
  assert.equal(depuisServeur({ email_contact: 'ada@example.test', photo_visible: true }).email_contact, 'ada@example.test');
});

test('l\'aperçu ne garde que les champs remplis', () => {
  assert.deepEqual(champsApercu({ ...ficheVide(), presentation: '  Algèbre  ', bureau: '' }), { presentation: 'Algèbre' });
  assert.deepEqual(champsApercu(ficheVide()), {});
});

test('le corps d\'envoi envoie tous les champs, une chaîne vide pour effacer', () => {
  const corps = corpsEnvoi({ ...ficheVide(), email_contact: ' ada@example.test ', photo_visible: true });
  assert.equal(corps.email_contact, 'ada@example.test');
  assert.equal(corps.bureau, '');
  assert.equal(corps.photo_visible, true);
});

test('le titre se lit, part tel quel, et vide quand il est retiré', () => {
  assert.equal(depuisServeur({ titre: 'Dr' }).titre, 'Dr');
  assert.equal(depuisServeur({ titre: null }).titre, '');
  assert.equal(corpsEnvoi({ ...ficheVide(), titre: 'Dr' }).titre, 'Dr');
  assert.equal(corpsEnvoi(ficheVide()).titre, '');
  assert.equal(cleErreurFiche({ status: 400, message: 'Choisissez un titre parmi M., Mme, Dr, Pr, PhD, ou aucun.' }), 'titre');
});

test('un refus FICHE_ENSEIGNANT_INVALIDE choisit le message du champ', () => {
  const refus = (message) => ({ status: 400, response: { data: { code: 'FICHE_ENSEIGNANT_INVALIDE', message } } });
  assert.equal(cleErreurFiche(refus('Saisissez une adresse e-mail valide.')), 'email');
  assert.equal(cleErreurFiche(refus('Saisissez une adresse LinkedIn.')), 'linkedin');
  assert.equal(cleErreurFiche(refus('Saisissez une adresse qui commence par https://.')), 'lien');
  assert.equal(cleErreurFiche(refus('Un champ dépasse la limite de 600 caractères.')), 'tropLong');
  assert.equal(cleErreurFiche(refus('La fiche accepte uniquement du texte brut.')), 'texteBrut');
  assert.equal(cleErreurFiche({ status: 403, response: { data: {} } }), 'interdit');
});

const pdfValide = () => new File(['%PDF-1.4\n%EOF\n'], 'cv.pdf', { type: 'application/pdf' });

test('un fichier qui n\'est pas un PDF, ou trop lourd, est refusé avant l\'envoi', async () => {
  const texte = new File(['pas un pdf'], 'notes.txt', { type: 'text/plain' });
  assert.equal(await avisFichierCv(texte), 'cvType');
  const trop = new File([new Uint8Array(TAILLE_MAX_CV + 1)], 'cv.pdf', { type: 'application/pdf' });
  assert.equal(await avisFichierCv(trop), 'cvTropLourd');
  const vide = new File([], 'cv.pdf', { type: 'application/pdf' });
  assert.equal(await avisFichierCv(vide), 'cvVide');
  let envoye = false;
  const refus = await deposerCvApresAvis(texte, async () => { envoye = true; });
  assert.equal(refus.ok, false);
  assert.equal(refus.avis, 'cvType');
  assert.equal(envoye, false);
});

test('un PDF accepté part au dépôt, puis le retrait relit la fiche', async () => {
  const fichier = pdfValide();
  assert.equal(await avisFichierCv(fichier), null);
  let recu = null;
  const depot = await deposerCvApresAvis(fichier, async (f) => {
    recu = f;
    return { cv: { depose_le: '2026-12-23T07:00:00.000Z' } };
  });
  assert.equal(depot.ok, true);
  assert.equal(recu, fichier);
  assert.equal(depot.cv.depose_le, '2026-12-23T07:00:00.000Z');
  let retire = false;
  const fiche = await retirerCvPuisRelire(async () => { retire = true; }, async () => ({ cv: null }));
  assert.equal(retire, true);
  assert.equal(fiche.cv, null);
});

test('un 400 et un 413 du CV choisissent le message traduit', () => {
  assert.equal(cleErreurCv({ status: 400, response: { data: { message: 'Format refusé : PDF de 5 Mo au plus' } } }), 'cvType');
  assert.equal(cleErreurCv({ status: 400, response: { data: { message: 'Fichier vide' } } }), 'cvVide');
  assert.equal(cleErreurCv({ status: 413, response: { data: { message: 'Fichier trop volumineux : PDF de 5 Mo au plus' } } }), 'cvTropLourd');
  assert.equal(fr.erreurs.cvType, 'Format refusé : PDF de 5 Mo au plus');
  assert.equal(fr.erreurs.cvTropLourd, 'Fichier trop volumineux : PDF de 5 Mo au plus');
});

test('les trois langues portent les mêmes clés, dont la phrase de santé', () => {
  assert.deepEqual(cles(en).sort(), cles(fr).sort());
  assert.deepEqual(cles(ar).sort(), cles(fr).sort());
  assert.match(fr.presentationAide, /santé/);
  assert.match(en.presentationAide, /health/i);
  for (const dico of [fr, en, ar]) {
    for (const cle of ['email', 'linkedin', 'lien', 'tropLong', 'texteBrut', 'invalide', 'cvType', 'cvTropLourd', 'cvVide']) {
      assert.ok(dico.erreurs[cle], `phrase manquante : ${cle}`);
    }
  }
});
