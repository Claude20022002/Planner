# Session du 2026-12-31 · COU-20 · `feat/cou-20-perdu`

| | |
|---|---|
| Fait par | Claude (Opus 5.6), coordination |
| Chantier | COU |
| Dossier de travail | `..\travaux-planner\cou-20-retours` |
| Dernier commit | celui de cette fiche |

## Objectif de la session

Étape 1 du [plan](../conception/espace-de-cours/cou-20-perdu-et-billet.md), validé par le chef le 31 décembre : « Je suis perdu », serveur puis téléphone.

## Fait

- Table `SignauxSeance` (migration 0141) : une séance, une empreinte, une fin. Ni étudiant, ni heure d'appui.
- `GET`, `PUT` et `DELETE /classes/:idCours/:idGroupe/perdu`. La séance en cours se lit dans la version publiée, à l'heure de l'école.
- Téléphone : la ligne de l'étudiant sur la page de son cours, le nombre sur la page de la classe chez l'enseignant.

## Écart avec le plan

Le plan affichait « Personne n'est perdu » à zéro. Le premier appui aurait alors changé la phrase et désigné quelqu'un. La phrase est la même de zéro à deux signaux. Le plan est corrigé ; le chef en est informé.

## Skills appliqués

- `securite-droits` : droit revérifié à chaque appel, corps et adresse vides exigés, empreinte différente d'une séance à l'autre, réponse sans nom ni jeton.
- `protection-donnees` : le registre des traitements manquait, il est complété (T-09) ; durée de cinq minutes, purge dans chaque école, limite du journal des requêtes écrite.
- `conception-mobile` : une seule action, zone d'appui de 48 px, états occupé, échec et connexion coupée.
- `impeccable` : composants et couleurs de la charte, pas de couleur d'alerte sur le nombre, texte court.
- `unslop` : une phrase par état.

## Vérifié

- Serveur avec base : 11 tests des signaux (droits, heure du cours, seuil, expiration, purge, entrées refusées) et 4 des tâches périodiques, verts.
- Migration : montée rejouée, descente, nouvelle montée, sur une base jetable.
- Téléphone : 10 tests neufs, et 262 tests des écrans de cours et de classe, verts. ESLint sans erreur.
- Suite serveur sans base, entière : les trois routes manquaient à la liste des routes déclarées (ADM-01). Ajoutées (A176 à A178), suite rejouée après réunion avec main.
- Relecture de sécurité, faite le même jour par la session qui a écrit le code : droits, entrées, expiration, concurrence et journaux, sans défaut trouvé. Le chef garde la fusion (migration).
- Suite entière du téléphone : jouée par la CI.
- Reste : un vrai téléphone, avec un cours en ce moment.

## État laissé

- État, pour `suivi.md` : COU-20 → étape 1 écrite et relue, essai du chef et fusion à faire.

## Reste à faire, dans l'ordre

1. Contrôles de la PR, essai sur un téléphone pendant un cours, puis fusion par le chef.
2. Étape 2, le site ; étape 3, le billet de sortie avec le lot 1b de QJE-19.

## Prompt de reprise

> Reprends COU-20 dans `..\travaux-planner\cou-20-retours`, branche `feat/cou-20-perdu`. Lis AGENTS.md, le plan et cette fiche. Suis la PR de l'étape 1, puis code l'étape 2 (le site).
