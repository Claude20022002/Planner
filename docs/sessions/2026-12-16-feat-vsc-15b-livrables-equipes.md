# Session du 16 décembre 2026 · VSC-15b · `feat/vsc-15b-livrables-equipes`

| | |
|---|---|
| Fait par | Codex |
| Chantier | VSC, pilote du supérieur |
| Dossier de travail | `..\travaux-planner\vsc-15b-code` |
| Dernier commit | `1ef1e9ff`, base de travail fournie par le coordinateur |

## Objectif et plan

Livrer le site et la démonstration fictive de l’étape 3 du [plan VSC-15b visé par le chef](../conception/vie-scolaire/vsc-15b-livrables-equipes.md). La clôture des dépôts intervient trente jours après le dernier jalon, selon le [contrat](../api/projets-filiere.md#livrables-et-équipes-vsc-15b).

## Fait

- Le gestionnaire choisit le mode et les attentes des jalons depuis la fiche du projet. Un formulaire dédié enregistre la configuration sur les jalons déjà créés. L’édition conserve les identifiants des jalons quand les livrables sont activés. L’écran précise la conservation des équipes et des rendus. La feuille imprimable contient les consignes, les échéances et les formats.
- L’encadrant règle la taille et le délai de formation, filtre le suivi par jalon et par état, consulte les équipes et les étudiants sans équipe, peut corriger une composition avec motif et attester une remise papier datée. Le suivi agrégé est visible selon la capacité renvoyée par le serveur.
- L’étudiant compose son équipe à partir d’une recherche paginée. Le serveur indique qui peut déposer. Le fichier ou le lien est envoyé à la demande et le dernier rendu confirmé reste visible pendant le remplacement. Après une coupure, le site relit la version, compare le lien ou l’empreinte du fichier avec le contenu envoyé et attend un geste avant toute relance.
- La démo prépare une remise individuelle et une équipe de deux étudiants avec un responsable et une encadrante fictifs. Le parcours ajouté couvre l’administration, la formation, le PDF, la coupure et la reprise, le lien, la lecture par un membre, la remise papier et le refus hors cible.
- Le lot reste dans le dossier de travail pour relecture et commit par le coordinateur, selon la consigne de mission.

## Vérifié

- Suite unitaire du site à deux processus, 347 réussites sur 348. Le test existant `navigationBibliotheque.test.js` échoue quand esbuild tente de lire le répertoire parent, avec « Access is denied ». La demande de relance hors bac à sable a été rejetée par le mécanisme d’approbation.
- Modèles Projets et Livrables, 13 tests sur 13, dont 6 nouveaux. ESLint sur le site, 0 erreur et 16 avertissements. Le service partagé `api.js` dépasse déjà la limite de longueur. Les nouveaux fichiers respectent le plafond de 300 lignes.
- `node --check` sur le script de démo et le parcours, puis `git diff --check`, conformes. La recette Playwright et MySQL, le démarrage de la démo, la grille RI, le débit lent et le trajet réel de 20 Mio restent à vérifier par le coordinateur.

## Questions et limites

| N° | Question | Proposition | État |
|---|---|---|---|
| 1 | Le suivi doit-il afficher les noms pour les rendus confirmés individuels et les attestants ? | Les réponses actuelles fournissent leurs identifiants. Si le suivi doit les nommer, convenir de métadonnées nominatives limitées aux rôles qui ont déjà le droit de suivi. | Coordinateur |
| 2 | Faut-il exposer la publication à l’encadrant sans droit de gestion ? | Faire dépendre la capacité d’attestation de la publication ou exposer l’état. Dans le contrat actuel, un encadrant non gestionnaire peut voir la commande sur un brouillon et le serveur refuse alors l’attestation. | Coordinateur |

La reprise du téléchargement s’appuie sur le navigateur et les plages fournies par la route privée. L’écran ne mémorise pas de plage téléchargée. L’arabe est traduit et reste à relire en situation.

## État et suites

Étape 3 préparée localement. Le coordinateur relit, joue la démo et le parcours avec la grille RI § 9, mesure le poids de la fiche et le transfert sur le profil lent, puis commite et reporte l’état. Le chef publie après recette. La version C reprend le contrat après fusion.

## Commande pour le chef de projet

Depuis le dépôt principal, après le commit du coordinateur et la recette, mettre à jour la branche distante et sa PR sur GitHub.

```powershell
git -C "..\travaux-planner\vsc-15b-code" push -u origin feat/vsc-15b-livrables-equipes
```

## Prompt de reprise

```text
Reprends VSC-15b étape 3 dans ..\travaux-planner\vsc-15b-code,
branche feat/vsc-15b-livrables-equipes, à partir de 1ef1e9ff et du lot local.
Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md, le plan VSC-15b,
docs/api/projets-filiere.md et cette fiche. Le site et la démo sont prêts pour la
recette. Relance les unitaires du site hors du bac à sable. Sur une base jetable,
joue frontend/tests/parcours/livrablesProjets.spec.cjs et le parcours VSC-15.
Vérifie notamment le clavier, axe-core, la largeur de 320 px, le zoom à 200 %,
le sens RTL, les plages de la route privée et le chemin d’un fichier de 20 Mio.
Note les mesures et la grille RI § 9, relis les deux questions, commite le lot
et reporte l’état. Le chef publie. La version C reprend le contrat après fusion.
```
