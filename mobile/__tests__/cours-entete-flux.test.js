// Rôle : en-tête du cours et Flux (MOB-22) : prochaine séance, annonces mêlées avec leur signature.
import React from 'react';
import { act, create } from 'react-test-renderer';
import { Text } from 'react-native';
import { construireFlux, regrouperParCours } from '../src/cours/donneesCours';
import { nomsEnseignants } from '../src/cours/ficheCours';
import { signatureDe } from '../src/annonces/signature';
import { textesCours } from '../src/cours/textes';

jest.mock('../src/ui/Appui', () => {
  const { View: Vue } = require('react-native');
  return ({ children, className, exterieur, haptique, ...props }) => <Vue {...props}>{children}</Vue>;
});
jest.mock('../src/ui/Squelette', () => ({ Squelette: () => null }));
global.IS_REACT_ACT_ENVIRONMENT = true;

const EnteteCours = require('../src/cours/EnteteCours').default;


const MAINTENANT = new Date('2026-12-09T10:00:00Z');
const ilYa = (jours) => new Date(MAINTENANT.getTime() - jours * 864e5).toISOString();

test('la liste garde l\'enseignant et la prochaine séance la plus proche', () => {
  const cours = regrouperParCours([
    { id_cours: 2, code_cours: 'MOD-B', nom_cours: 'Module B', id_groupe: 4, nom_groupe: 'P', enseignants: [{ id_user: 8, prenom: 'Ada', nom: 'Martin' }], prochaine_seance: { date: '2026-12-24', heure_debut: '10:00', salle: 'N-101' } },
    { id_cours: 2, code_cours: 'MOD-B', nom_cours: 'Module B', id_groupe: 5, nom_groupe: 'TD', enseignants: [{ id_user: 8, prenom: 'Ada', nom: 'Martin' }], prochaine_seance: { date: '2026-12-23', heure_debut: '08:00', salle: 'N-202' } },
  ]);
  expect(nomsEnseignants(cours[0].enseignants)).toEqual(['Ada Martin']);
  expect(cours[0].prochaine_seance).toMatchObject({ date: '2026-12-23', salle: 'N-202' });
});

test('le Flux mêle les annonces aux supports, par date, et l\'annonce porte sa signature', () => {
  const espaces = [{ classe: { id_groupe: 4, nom_groupe: 'P' }, sections: [{ supports: [{ id_support: 1, type: 'document', titre: 'Support 1', createdAt: ilYa(2) }] }] }];
  const annonces = [{ id: 9, titre: 'Salle changée', date: ilYa(1), auteur: { prenom: 'Ada', nom: 'Martin', role: 'enseignant' } }];
  const flux = construireFlux({ espaces, documents: [], annonces, maintenant: MAINTENANT });
  expect(flux.map((e) => e.cle)).toEqual(['a-9', 's-1']);
  expect(flux[0].genre).toBe('annonce');
  const t = (cle) => (cle === 'app.signature.roles.enseignant' ? 'Enseignant' : cle);
  expect(signatureDe(annonces[0].auteur, t)).toEqual({ nom: 'Ada Martin', role: 'Enseignant', texte: null });
});

test('le texte vide de Mes cours parle de l\'emploi du temps publié', () => {
  expect(textesCours('fr').vide).toMatch(/emploi du temps/);
  expect(textesCours('en').vide).toMatch(/timetable/);
});

test('l\'en-tête montre l\'enseignant, la prochaine séance et le nombre de supports', () => {
  const tx = textesCours('fr');
  let rendu;
  act(() => {
    rendu = create(
      <EnteteCours
        cours={{
          enseignants: [{ id_user: 8, prenom: 'Ada', nom: 'Martin' }],
          prochaine_seance: { date: '2026-12-23', heure_debut: '10:00', salle: 'N-101' },
          classes: [{ questions_actives: true }],
        }}
        documents={2}
        langue="fr"
        tx={tx}
        onAPropos={() => {}}
      />,
    );
  });
  const vus = rendu.root.findAllByType(Text).map((n) => [].concat(n.props.children).join('')).join(' ');
  expect(vus).toMatch(/Ada Martin/);
  expect(vus).toMatch(/N-101/);
  expect(vus).toMatch(/2 supports/);
  expect(vus).toMatch(/1 question ouverte/);
});

