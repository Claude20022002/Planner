// Rôle : un refus du serveur est dit avec les mots de l'application, en français et en anglais ; son message brut ne s'affiche jamais (audit MOB-15, G2-10).
import fs from 'fs';
import path from 'path';
import { lireRefus, phraseRefus, PHRASES } from '../src/refus/phrase';
import { en, fr } from '../src/refus/textes';

const SERVEUR = path.join(__dirname, '..', '..', 'backend');
const lu = ['services/presences/scanAppel.js', 'services/presences/changementTelephone.js', 'services/jeux/sessionsEtudiant.js', 'services/jeux/sessions.js', 'services/studio/directJoueur.js', 'services/cours/sondages.js', 'utils/passwordHelper.js', 'controllers/authController.js']
  .map((f) => fs.readFileSync(path.join(SERVEUR, f), 'utf8')).join('\n');

const t = (cle, variables = {}) => `${cle}${variables.n ? `(${variables.n})` : ''}`;

test('chaque morceau de phrase attendu est encore écrit par le serveur', () => {
  expect(PHRASES.filter(([morceau]) => !lu.includes(morceau)).map(([morceau]) => morceau)).toEqual([]);
});

test('chaque code attendu est encore rendu par le serveur', () => {
  for (const code of ['PAS_REJOINT', 'DIRECT_TERMINE', 'QUESTION_FERMEE', 'DEJA_REPONDU', 'SONDAGE_FERME', 'SONDAGES_FERMES', 'SONDAGE_DEJA_REPONDU']) {
    expect(lu).toContain(`"${code}"`);
    expect(lireRefus({ statut: 409, code })).not.toBeNull();
  }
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
