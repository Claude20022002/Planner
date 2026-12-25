// Régression DOC-03 : corps PDF, progression réelle du transport et interruption.
import assert from 'node:assert/strict';
import { afterEach, beforeEach, test } from 'node:test';
import { deposerPdfDemande } from './depotPdfDemande.js';

let requete;
const fichier = new File(['%PDF-1.7'], 'Pièce 1.pdf', { type: 'application/pdf' });
const envoyer = (controle, progression = () => {}) =>
  deposerPdfDemande('/api', '/demandes-documents/29', fichier, true, 'jeton-fictif', controle.signal, progression);

beforeEach(() => {
  requete = null;
  globalThis.XMLHttpRequest = class {
    upload = {};
    entetes = {};

    constructor() { requete = this; }
    open(methode, url) { Object.assign(this, { methode, url }); }
    setRequestHeader(nom, valeur) { this.entetes[nom] = valeur; }
    send(corps) { this.corps = corps; }
    abort() { this.onabort(); }
  };
});
afterEach(() => { delete globalThis.XMLHttpRequest; });

test('envoie le PDF brut avec les frais et rapporte sa progression', async () => {
  const mesures = [];
  const resultat = envoyer(new AbortController(), (valeur) => mesures.push(valeur));
  assert.equal(requete.methode, 'POST');
  assert.equal(requete.url, '/api/demandes-documents/29/delivrer?nom=Pi%C3%A8ce+1.pdf&frais_regles=true');
  assert.equal(requete.corps, fichier);
  assert.equal(requete.withCredentials, true);
  assert.deepEqual(requete.entetes, { 'Content-Type': 'application/pdf', 'X-CSRF-Token': 'jeton-fictif' });
  requete.upload.onprogress({ lengthComputable: false, loaded: 3, total: 0 });
  requete.upload.onprogress({ lengthComputable: true, loaded: 3, total: 8 });
  requete.upload.onprogress({ lengthComputable: true, loaded: 8, total: 8 });
  assert.deepEqual(mesures, [38, 100]);
  Object.assign(requete, { status: 200, response: { etat: 'prete' } });
  requete.onload();
  assert.deepEqual(await resultat, { etat: 'prete' });
});

test('interrompt le transport avec AbortController', async () => {
  const controle = new AbortController();
  const resultat = envoyer(controle);
  assert.equal(requete.corps, fichier);
  controle.abort();
  await assert.rejects(resultat, { name: 'AbortError' });
});

test('un signal déjà arrêté ne crée aucune requête', async () => {
  const controle = new AbortController();
  controle.abort();
  await assert.rejects(envoyer(controle), { name: 'AbortError' });
  assert.equal(requete, null);
});

test('conserve le code et le statut de refus de la session', async () => {
  const resultat = envoyer(new AbortController());
  Object.assign(requete, { status: 401, response: { code: 'TOKEN_EXPIRED' } });
  requete.onload();
  await assert.rejects(resultat, { status: 401, response: { data: { code: 'TOKEN_EXPIRED' } } });
});
