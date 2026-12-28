// Rôle : liste des cours (MOB-22) : enseignants, prochaine séance, signature d'une annonce.
import { regrouperParCours } from '../src/cours/donneesCours';
import { nomsEnseignants } from '../src/cours/ficheCours';
import { signatureDe } from '../src/annonces/signature';
import { textesCours } from '../src/cours/textes';

test('la liste garde l\'enseignant et la prochaine séance la plus proche', () => {
  const cours = regrouperParCours([
    { id_cours: 2, code_cours: 'MOD-B', nom_cours: 'Module B', id_groupe: 4, nom_groupe: 'P', enseignants: [{ id_user: 8, prenom: 'Ada', nom: 'Martin' }], prochaine_seance: { date: '2026-12-24', heure_debut: '10:00', salle: 'N-101' } },
    { id_cours: 2, code_cours: 'MOD-B', nom_cours: 'Module B', id_groupe: 5, nom_groupe: 'TD', enseignants: [{ id_user: 8, prenom: 'Ada', nom: 'Martin' }], prochaine_seance: { date: '2026-12-23', heure_debut: '08:00', salle: 'N-202' } },
  ]);
  expect(nomsEnseignants(cours[0].enseignants)).toEqual(['Ada Martin']);
  expect(cours[0].prochaine_seance).toMatchObject({ date: '2026-12-23', salle: 'N-202' });
});

test('une annonce porte sa signature', () => {
  const t = (cle) => (cle === 'app.signature.roles.enseignant' ? 'Enseignant' : cle);
  expect(signatureDe({ prenom: 'Ada', nom: 'Martin', role: 'enseignant' }, t)).toEqual({ nom: 'Ada Martin', role: 'Enseignant', texte: null });
});

test('le texte vide de Mes cours parle de l\'emploi du temps publié', () => {
  expect(textesCours('fr').vide).toMatch(/emploi du temps/);
  expect(textesCours('en').vide).toMatch(/timetable/);
});
