// Rôle : logo du module et pastille d'une ligne du fil des alertes (lot 13o) : chaque ligne de la table du plan, avec les titres et liens réels du serveur ; casse ignorée ; repli par type ; chaque logo nommé existe.
import fs from 'fs';
import path from 'path';
import { TOUTES_PASTILLES, apparenceDe } from '../src/alertes/apparence';

const cas = [
  // [lien, titre, type, module, pastille]
  ['/annonces/12', 'Annonce : Journée portes ouvertes', 'info', 'annonces', 'nouvelle'],
  ['/annonces/12', 'Rappel : Journée portes ouvertes', 'warning', 'annonces', 'rappel'],
  ['/emploi-du-temps/etudiant', 'Séance annulée', 'warning', 'planning', 'annulee'],
  ['/emploi-du-temps/etudiant', 'Séance supprimée', 'warning', 'planning', 'annulee'],
  ['/emploi-du-temps/etudiant', 'Changement de salle', 'warning', 'planning', 'salle'],
  ['/emploi-du-temps/etudiant?date=2026-12-18', 'Séance reportée', 'warning', 'planning', 'report'],
  ['/emploi-du-temps/etudiant', 'Séances à reprogrammer', 'warning', 'planning', 'report'],
  ['/emploi-du-temps/etudiant', 'Séance confiée à un remplaçant', 'warning', 'planning', 'remplacant'],
  ['/emploi-du-temps/etudiant', 'Séance modifiée', 'warning', 'planning', 'modifiee'],
  // Le lien l'emporte : l'examen planifié passe par le changement de séance (coordinateur, question 1)
  ['/emploi-du-temps/etudiant', 'Examen planifié', 'warning', 'planning', 'examen'],
  ['/emploi-du-temps/mensuel?groupe=4&mois=2026-12', 'Emploi du temps de décembre', 'info', 'planning', 'calendrier'],
  ['/emploi-du-temps/mensuel?groupe=4&mois=2026-12', 'Emploi du temps de décembre modifié', 'info', 'planning', 'calendrier'],
  ['/emploi-du-temps/etudiant', 'Horaires de la période', 'warning', 'planning', 'horaires'],
  ['/emploi-du-temps/etudiant', 'Retour aux horaires normaux', 'warning', 'planning', 'horaires'],
  ['/mes-examens', 'Convocation : Analyse', 'warning', 'evaluations', 'examen'],
  ['/mes-cours/31/42', 'Nouveau sondage', 'info', 'cours', 'sondage'],
  ['/mes-classes/31/42?perdu=7', 'Des étudiants sont perdus', 'info', 'cours', 'perdus'],
  ['/jeux?partie=8', 'Quiz en cours', 'info', 'activites', 'quiz'],
  ['/quiz/code/ABC123', 'Quiz en direct', 'info', 'activites', 'quiz'],
  ['/jeux?resultats=8', 'Résultats du quiz', 'info', 'activites', 'resultats'],
  ['/jeux', 'Nouveau devoir', 'info', 'activites', 'devoir'],
  ['/jeux/devoirs-fichier/5', 'Nouveau devoir', 'info', 'activites', 'devoir'],
  ['/jeux/devoirs-fichier/5', 'Devoir corrigé', 'info', 'activites', 'corrige'],
  ['/absences', 'Justificatif accepté', 'success', 'presences', 'accepte'],
  ['/absences', 'Justificatif examiné', 'info', 'presences', 'examine'],
  ['/demandes/3', 'Demande refusée', 'error', 'documents', 'refus'],
  ['/demandes/3', 'Demande bloquée', 'warning', 'documents', 'bloque'],
  ['/demandes/3', 'Demande prise en charge', 'info', 'documents', 'document'],
  [null, 'Nouveau téléphone accepté', 'success', 'presences', 'telephone'],
  [null, 'Changement de téléphone refusé', 'warning', 'presences', 'telephone'],
];

test.each(cas)('%s « %s » → %s', (lien, titre, type, module, pastille) => {
  expect(apparenceDe({ lien, titre, type })).toEqual({ module, pastille });
});

test('la casse et les espaces du titre ne comptent pas', () => {
  expect(apparenceDe({ lien: '/emploi-du-temps/etudiant', titre: '  SÉANCE ANNULÉE', type: 'warning' }).pastille).toBe('annulee');
});

test('le reste : une cloche, et la pastille du type général', () => {
  expect(apparenceDe({ lien: '/gestion/imprevus', titre: 'Absence d’enseignant', type: 'warning' })).toEqual({ module: null, pastille: 'avertissement' });
  expect(apparenceDe({ lien: null, titre: 'Autre', type: 'error' })).toEqual({ module: null, pastille: 'erreur' });
  expect(apparenceDe({ lien: undefined, titre: 'Autre', type: 'success' })).toEqual({ module: null, pastille: 'succes' });
  expect(apparenceDe({ titre: 'Autre' })).toEqual({ module: null, pastille: 'info' });
  // Un titre inconnu dans un module connu : la pastille du type
  expect(apparenceDe({ lien: '/emploi-du-temps/etudiant', titre: 'Autre chose', type: 'warning' })).toEqual({ module: 'planning', pastille: 'avertissement' });
});

test('chaque module nommé a son logo dans shared/icones/modules', () => {
  const modules = new Set(cas.map((c) => c[3]));
  const dossier = path.resolve(__dirname, '../../shared/icones/modules');
  for (const module of modules) expect(fs.existsSync(path.join(dossier, `${module}.svg`))).toBe(true);
  // Le vrai module de logos les nomme tous
  const source = fs.readFileSync(path.join(__dirname, '..', 'src', 'navigation', 'logosModules.js'), 'utf8');
  for (const module of ['annonces', 'activites', 'cours', 'documents', 'evaluations', 'planning', 'presences']) {
    expect(source).toMatch(new RegExp(`\\b${module}:`));
  }
});

test('la liste des pastilles couvre la table', () => {
  for (const [, , , , pastille] of cas) expect(TOUTES_PASTILLES).toContain(pastille);
});
