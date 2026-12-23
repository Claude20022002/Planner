// Rôle : un refus du serveur est dit avec les mots de l'application, en français et en anglais ; son message brut ne s'affiche jamais (audit MOB-15, G2-10).
import fs from 'fs';
import path from 'path';
import { CODES, lireRefus, phraseRefus, PHRASES } from '../src/refus/phrase';
import { en, fr } from '../src/refus/textes';

const SERVEUR = path.join(__dirname, '..', '..', 'backend');
const lu = ['services/presences/scanAppel.js', 'services/presences/changementTelephone.js', 'services/jeux/sessionsEtudiant.js', 'services/jeux/sessions.js', 'services/studio/directJoueur.js', 'services/studio/tentatives.js', 'services/cours/sondages.js', 'utils/passwordHelper.js', 'controllers/authController.js']
  .map((f) => fs.readFileSync(path.join(SERVEUR, f), 'utf8')).join('\n');

const t = (cle, variables = {}) => `${cle}${variables.n ? `(${variables.n})` : ''}`;

test('chaque morceau de phrase attendu est encore écrit par le serveur', () => {
  expect(PHRASES.filter(([morceau]) => !lu.includes(morceau)).map(([morceau]) => morceau)).toEqual([]);
});

test('chaque code connu de l’application existe dans le serveur', () => {
  // CONFIG_HTTP est posé par l'application, avant tout envoi
  const attendus = Object.keys(CODES).filter((code) => code !== 'CONFIG_HTTP');
  expect(attendus.filter((code) => !lu.includes(`"${code}"`))).toEqual([]);
});

// Le code que le serveur joint à chaque phrase : docs/conception/application/mob-12-codes-refus.md, dans l'ordre de PHRASES
const CODE_DE_LA_PHRASE = [
  'TELEPHONE_PARTAGE', 'COMPTE_AUTRE_TELEPHONE', 'TELEPHONE_AUTRE_ETUDIANT_SIGNALE', 'TELEPHONE_AUTRE_ETUDIANT',
  'APPLICATION_TELEPHONE_REQUISE', 'APPLICATION_TELEPHONE_REQUISE', 'QR_APPEL_INVALIDE', 'APPEL_FERME', 'CODE_APPEL_EXPIRE',
  'CODE_INVALIDE', 'APPEL_HORS_GROUPE', 'TELEPHONE_NON_LIE', 'TELEPHONE_DEJA_LIE', 'SESSION_JEU_TERMINEE', 'SESSION_JEU_TERMINEE',
  'SESSION_JEU_INTROUVABLE', 'SESSION_JEU_INTROUVABLE', 'MODULE_NON_SUIVI', 'JEU_AU_TABLEAU', 'JEU_SUR_TELEPHONE',
  'REPONSE_JEU_LONGUEUR', 'QUIZ_AUTRE_CLASSE', 'MOT_DE_PASSE_TROP_COURT', 'MOT_DE_PASSE_TROP_LONG', 'MOT_DE_PASSE_COURANT',
  'MOT_DE_PASSE_PERSONNEL', 'MOT_DE_PASSE_DIVULGUE', 'MOT_DE_PASSE_ACTUEL_INCORRECT', 'MOT_DE_PASSE_INCHANGE',
  'LIEN_REINITIALISATION_EXPIRE', 'LIEN_REINITIALISATION_INVALIDE', 'ETUDIANTS_SEULEMENT',
];

test('chaque phrase du repli a son code', () => {
  expect(CODE_DE_LA_PHRASE).toHaveLength(PHRASES.length);
});

test.each(PHRASES.map(([morceau, cle], i) => [CODE_DE_LA_PHRASE[i], morceau, `app.refus.${cle}`]))('%s : reconnu à son code si sa phrase change, et à sa phrase sans code précis (%s)', (code, morceau, cle) => {
  expect(lireRefus({ statut: 400, code, message: 'Une phrase réécrite, limite 12' })?.cle).toBe(cle);
  expect(lireRefus({ statut: 400, message: `${morceau} 12` })?.cle).toBe(cle);
  for (const defaut of ['REQUETE_INVALIDE', 'INTERDIT', 'INTROUVABLE', 'CONFLIT']) {
    expect(lireRefus({ statut: 400, code: defaut, message: `${morceau} 12` })?.cle).toBe(cle);
  }
});

test('le code l’emporte sur une phrase qui ferait penser à un autre refus', () => {
  expect(phraseRefus(t, { statut: 409, code: 'APPEL_FERME', message: 'Code expiré' }, 'defaut')).toBe('app.refus.appelFerme');
});

test('une session expirée n’est pas prise pour un lien de mot de passe expiré', () => {
  expect(phraseRefus(t, { statut: 401, code: 'TOKEN_EXPIRED', message: 'Token expiré' }, 'defaut')).toBe('defaut');
  expect(phraseRefus(t, { statut: 400, code: 'LIEN_REINITIALISATION_EXPIRE', message: 'Token expiré' }, 'defaut')).toBe('app.refus.lienExpire');
});

test('chaque refus a sa phrase dans les deux langues, et rien ne traîne', () => {
  const attendues = new Set([...PHRASES.map(([, cle]) => cle), 'horsLigne', 'pasRejoint', 'questionFermee', 'dejaRepondu', 'sondageFerme', 'sondagesFermes', 'sondageDejaRepondu']);
  expect(Object.keys(fr.refus).sort()).toEqual([...attendues].sort());
  expect(Object.keys(en.refus).sort()).toEqual([...attendues].sort());
});

test('le plus précis gagne : un téléphone d’un autre, signalé ou non', () => {
  const scan = "Ce téléphone est lié au compte d'un autre étudiant : chacun pointe avec son propre téléphone. L'enseignant en est averti.";
  expect(phraseRefus(t, { statut: 409, message: scan }, 'defaut')).toBe('app.refus.telephoneDUnAutreSignale');
  expect(phraseRefus(t, { statut: 409, message: "Ce téléphone est lié au compte d'un autre étudiant : chacun pointe avec son propre téléphone." }, 'defaut')).toBe('app.refus.telephoneDUnAutre');
});

test('le nombre de caractères vient du serveur', () => {
  expect(phraseRefus(t, { statut: 400, message: 'Le mot de passe doit contenir au moins 12 caractères (une phrase de passe convient)' }, 'defaut')).toBe('app.refus.motDePasseCourt(12)');
  expect(phraseRefus(t, { statut: 400, message: 'La réponse doit faire de 1 à 200 caractères' }, 'defaut')).toBe('app.refus.reponseLongueur(200)');
  expect(phraseRefus(t, { statut: 400, code: 'MOT_DE_PASSE_TROP_LONG', message: 'Le mot de passe doit contenir au plus 64 caractères' }, 'defaut')).toBe('app.refus.motDePasseLong(64)');
  // Sans nombre, la phrase de l'écran plutôt qu'une phrase à trou
  expect(phraseRefus(t, { statut: 400, code: 'MOT_DE_PASSE_TROP_LONG', message: 'Trop long' }, 'defaut')).toBe('defaut');
});

test('hors connexion, et un refus inconnu : la phrase de l’écran, jamais le message brut', () => {
  expect(phraseRefus(t, { statut: 0, code: 'RESEAU', message: 'Réseau indisponible' }, 'defaut')).toBe('app.refus.horsLigne');
  expect(phraseRefus(t, { statut: 500, message: 'SequelizeDatabaseError: …' }, 'defaut')).toBe('defaut');
  expect(phraseRefus(t, null, 'defaut')).toBe('defaut');
});

test('aucun écran n’affiche le message d’une erreur', () => {
  const SRC = path.join(__dirname, '..', 'src');
  const fautes = fs.readdirSync(SRC, { recursive: true }).map(String)
    .filter((f) => /\.jsx?$/.test(f) && !f.startsWith('justificatifs') && !f.startsWith('refus'))
    // Le lecteur passe l'erreur de pdf.js au code de l'application, sans l'afficher
    .filter((f) => path.basename(f) !== 'Lecteur.jsx')
    .filter((f) => /\be(?:rreur)?\??\.message\s*(?:\|\||\?\?)|setErreur\(e(?:rreur)?\??\.message/.test(fs.readFileSync(path.join(SRC, f), 'utf8')));
  expect(fautes).toEqual([]);
});
