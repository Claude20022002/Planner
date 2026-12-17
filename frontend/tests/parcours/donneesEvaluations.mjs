// Prépare des comptes d'évaluation et des semestres distincts pour les tentatives du parcours.
import { PASSWORD } from '../../../backend/tests/integration/helpers/testApp.js';
import { preparerSaisie, referentielEvaluation } from '../../../backend/tests/integration/helpers/evaluations.js';

/**
 * Une année ancienne, à part : « 2030-2031 » est créée par le parcours du calendrier, et l'année la plus
 * récente est celle que la page des groupes ouvre par défaut (parcours de désactivation).
 * Le code de filière commence par « ZEV » : la page des groupes ouvre la première filière par code,
 * et doit rester sur celles des autres parcours (GEN, HOR, IIA…).
 */
const ANNEE_DU_PARCOURS = { libelle: '1998-1999', debut: '1998-09-01', fin: '1999-08-31', finS1: '1999-01-31' };
const PREFIXE_FILIERE = 'ZEV';

export async function preparerEvaluations() {
  const essais = [];
  const nombre = process.env.CI ? 2 : 1;
  for (let index = 0; index < nombre; index += 1) {
    const referentiel = await referentielEvaluation('WEB' + index, ANNEE_DU_PARCOURS, PREFIXE_FILIERE);
    const jeu = await preparerSaisie(referentiel, { attribuerMandats: false });
    const [responsable, scolarite, enseignant, etudiant, autre, direction] = jeu.sessions;
    essais.push({
      idContexte: jeu.id_contexte,
      idEtudiant: etudiant.user.id_user,
      idAnnee: referentiel.contexte.id_annee,
      idPeriode: referentiel.contexte.id_periode,
      nomsGroupes: [referentiel.td.nom_groupe, referentiel.tdBis.nom_groupe],
      noms: Object.fromEntries(Object.entries({ enseignant, etudiant, autre, direction })
        .map(([role, { user }]) => [role, user.prenom + " " + user.nom])),
      groupe: referentiel.td.id_groupe,
      autreGroupe: referentiel.tdBis.id_groupe,
      comptes: Object.fromEntries(Object.entries({ responsable, scolarite, enseignant, etudiant, autre, direction })
        .map(([role, session]) => [role, session.user.email])),
    });
  }
  return { essais, motDePasse: PASSWORD };
}
