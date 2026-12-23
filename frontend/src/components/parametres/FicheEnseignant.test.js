/** Fiche enseignant (MOB-22) : champs, aperçu, erreurs du serveur. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { champsApercu, cleErreurFiche, corpsEnvoi, depuisServeur, ficheVide } from './ficheEnseignant.js';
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

test('un refus FICHE_ENSEIGNANT_INVALIDE choisit le message du champ', () => {
  const refus = (message) => ({ status: 400, response: { data: { code: 'FICHE_ENSEIGNANT_INVALIDE', message } } });
  assert.equal(cleErreurFiche(refus('Saisissez une adresse e-mail valide.')), 'email');
  assert.equal(cleErreurFiche(refus('Saisissez une adresse LinkedIn.')), 'linkedin');
  assert.equal(cleErreurFiche(refus('Saisissez une adresse qui commence par https://.')), 'lien');
  assert.equal(cleErreurFiche(refus('Un champ dépasse la limite de 600 caractères.')), 'tropLong');
  assert.equal(cleErreurFiche(refus('La fiche accepte uniquement du texte brut.')), 'texteBrut');
  assert.equal(cleErreurFiche({ status: 403, response: { data: {} } }), 'interdit');
});

test('les trois langues portent les mêmes clés, dont la phrase de santé', () => {
  assert.deepEqual(cles(en).sort(), cles(fr).sort());
  assert.deepEqual(cles(ar).sort(), cles(fr).sort());
  assert.match(fr.presentationAide, /santé/);
  assert.match(en.presentationAide, /health/i);
  for (const dico of [fr, en, ar]) {
    for (const cle of ['email', 'linkedin', 'lien', 'tropLong', 'texteBrut', 'invalide']) {
      assert.ok(dico.erreurs[cle], `phrase manquante : ${cle}`);
    }
  }
});
