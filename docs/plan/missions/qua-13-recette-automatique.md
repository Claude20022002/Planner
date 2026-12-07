# Mission · QUA-13 · des profils de recette automatiques qui jouent chaque parcours complet

| | |
|---|---|
| État | ouverte : **plan confié à Codex le 30 nov.** (accord du chef) ; aucun code avant son visa |
| Agent | **Codex** sans éditeur (décision du chef du 30 nov., question 1 de la fiche) ; le coordinateur relit |
| Modèle recommandé | le plus capable : la recette touche toute l'application, la base neuve et la CI |
| Attribuée le | 2026-11-28, par le coordinateur ; demande du chef du 28 nov. |
| Module et chantier | [QUA](../modules/QUA-qualite-docs.md) · **hors chantier**, sur la demande du chef ; dépend de PLA-03 (base neuve) |
| Fonction | QUA-13 : des « profils de recette » automatiques (administrateur, responsable de filière, enseignant permanent, vacataire, étudiant web, étudiant mobile) jouent chacun son parcours complet sur une base neuve, et produisent un rapport complet avec captures · taille L, en lots |
| Branche | `test/qua-13-recette-automatique`, depuis `origin/main` `59a688d7`, dossier `..\travaux-planner\qua-13-recette-automatique` |
| Plan de conception | à écrire : `docs/conception/qualite/qua-13-recette-automatique.md` · **validé par le chef** (étendue, rapport, fréquence) |

## Ce que le chef a demandé (28 nov.)

1. Codex dit, à la fin de l'étude des parcours par rôle, **ce qui manque pour le parcours de chaque utilisateur**.
2. On **construit** ces manques (une fonction par manque, rangée dans le plan).
3. Puis on crée des **profils automatiques de testeurs** qui suivent les **parcours d'utilisation complets**, pour vérifier que **toutes les actions fonctionnent**.
4. Ils produisent un **rapport complet, avec captures d'écran** : de **la création d'un compte administrateur**, à **la mise en place de l'établissement**, jusqu'à **l'usage des différentes entités**.

## Ce qui existe

- 37 parcours Playwright dans `frontend/tests/parcours/` (« parcours de démonstration » de la CI), sur une base préparée (`donnees*.mjs`), chacun sur une tâche.
- La base neuve sans données d'école (PLA-03a, #173) ; PLA-03b (schéma de départ) conçue, pas finie.
- L'étude des parcours par rôle (Codex, en cours) : pour chaque rôle, chaque étape existe, manque, est cassée ou masquée, avec sa preuve et la couverture des parcours actuels.

## Ce que le plan doit établir

- **Le scénario de bout en bout**, à partir d'une base **neuve** :
  - le premier compte administrateur (comment il naît aujourd'hui, et ce qui manque si rien ne le permet depuis l'écran) ;
  - la mise en place de l'établissement : identité, année et périodes, campus et salles, filières et groupes, matières, enseignants (permanents, vacataires), étudiants (import), configuration (ADM-02) ;
  - la génération et la publication de l'emploi du temps ;
  - puis l'usage, rôle par rôle : appel, cours, quiz, jeux pédagogiques, annonces, compte, mot de passe, application mobile.
- **Les profils** : un par rôle de l'étude, chacun avec des données fictives cohérentes et neutres (aucun nom réel, aucune école réelle).
- **Le rapport** : une page par profil, une ligne par étape (action, résultat attendu, résultat obtenu, « réussi » ou « échoue »), une capture par étape, la durée, les erreurs de la console et du réseau ; une synthèse en tête. Format proposé : HTML lisible hors ligne et Markdown, **hors du dépôt** (artefact de la CI et dossier local), car les captures pèsent.
- **Où et quand** : en local à la demande, et dans la CI (à chaque PR, ou chaque nuit, au choix du chef).
- **Le lien avec l'étude** : chaque étape « manque » ou « cassée » de l'étude devient soit une fonction à construire, soit une étape marquée « attendue » dans la recette, qui échoue tant qu'elle n'est pas construite.

## Questions pour le chef (à reprendre dans le plan)

| N° | Question | Proposition |
|---|---|---|
| 1 | Qui écrit la recette ? | Codex (il connaît l'étude) ; un agent Claude relit |
| 2 | « Profils automatiques » : des scripts rejoués à l'identique, ou des agents d'IA qui explorent l'application ? | les deux, dans cet ordre : d'abord des scripts Playwright, fiables et rejouables dans la CI ; ensuite, en option, un passage d'exploration par un agent d'IA sur une liste de contrôle, dont le rapport s'ajoute au premier |
| 3 | À quelle fréquence la recette complète tourne-t-elle ? | chaque nuit sur `main`, et à la demande ; les parcours courts actuels restent dans chaque PR |
| 4 | Le rapport se publie-t-il quelque part ? | non : artefact de la CI et dossier local, jamais dans le dépôt public |

## Critère de « terminé » (par lot)

- Un profil joue son parcours complet sur une base neuve, sans intervention.
- Chaque étape a sa capture et son verdict ; le rapport se lit sans outil.
- Les données sont fictives ; `verifier-neutre` passe.
- Le parcours échoue quand une action casse (montré une fois sur une version fautive).

## Périmètre d'écriture

`frontend/tests/recette/` (nouveau), ses données fictives, un script de lancement, le flux de CI de la recette (au visa du chef), le plan, le fichier du module QUA, la fiche de session. Ne touche pas le code de l'application : un manque trouvé devient une fonction à part.

## Prompt du lot a (session Claude à ouvrir par le chef, Fable 5.2 sinon Opus 5.5)

```text
Tu travailles sur Planner. Ta mission : QUA-13, lot a (profils de recette automatiques : le profil
administration, de la base neuve au premier emploi du temps publié), module QUA, hors chantier sur la
demande du chef. Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md, ta fiche de mission
docs/plan/missions/qua-13-recette-automatique.md et le plan VISÉ par le chef le 30 nov. :
docs/conception/qualite/qua-13-recette-automatique.md (§ 4.1, 4.3 verdict à deux niveaux, 4.4, 4.5, 8, 9).
Dossier ..\travaux-planner\qua-13-recette-automatique, branche test/qua-13-recette-automatique
(à ecd1e755 ; fusionne origin/main d'abord). Pour l'étude des parcours :
git show 3ab7d4ec:docs/recette/parcours-par-role.md.
Périmètre : frontend/tests/recette/ (nouveau : lanceur, scénario du lot a, catalogue des étapes, données
fictives, collecte, rapport HTML et Markdown), un script de lancement, le module QUA, ta fiche de session.
Le flux .github/workflows/recette.yml attend un visa à part : ne l'écris pas dans ce lot. Ne touche pas le
code de l'application ; un manque trouvé devient une étape « attendue » et une note pour le coordinateur.
Réutilise frontend/tests/premier-admin/ (EXP-06) et frontend/tests/parcours/ sans les modifier.
Base : MySQL 8.4 neuve, à toi, dans un conteneur jetable (jamais les ports 3321 ni 3326), le vrai solveur.
Preuves attendues : le lot a joue seul de la base neuve au premier mois publié ; deux exécutions sur deux
bases neuves donnent le même verdict ; une version fautive (copie locale où la vue publiée perd la séance)
fait échouer l'étape et rend un code non nul ; rapport lisible hors ligne, captures expurgées (lien
d'activation, clé MFA, codes) ; rien du rapport dans le dépôt ; verifier-neutre ; fichiers sous 300 lignes.
Règles : questions avant toute supposition ; tout est commité ; fiche de session à jour ; jamais de
git push ; docs/plan/suivi.md jamais. Le coordinateur relit : écris-lui par message direct quand le lot
est commité (et à chaque blocage).
```
## Prompt du lot b (session Claude neuve, à ouvrir par le chef ; Fable 5.2 sinon Opus 5.5)

Dossier prêt : `..\travaux-planner\qua-13-lot-b`, branche `test/qua-13-lot-b` à `origin/main` (`0d06663a`), non poussée. Prompt écrit par Claude n° 2 le 5 déc., relu par le coordinateur.

```text
Tu travailles sur Planner. Mission : QUA-13, lot b (recette automatique : profils responsable de filière,
enseignant permanent et vacataire), module QUA, hors chantier sur la demande du chef. Lis AGENTS.md,
docs/plan/README.md, la fiche docs/plan/missions/qua-13-recette-automatique.md, le plan VISÉ par le chef le
30 nov. docs/conception/qualite/qua-13-recette-automatique.md (§ 4.1 à 4.5, 8, 9 ; lot b au § 9), la fiche
du lot a docs/sessions/2026-12-05-test-qua-13-recette-automatique.md et l'étude
(git show 3ab7d4ec:docs/recette/parcours-par-role.md). Dossier ..\travaux-planner\qua-13-lot-b, branche
test/qua-13-lot-b (origin/main 0d06663a ; le lot a, #343, y est). Périmètre : frontend/tests/recette/
(dossiers neufs filiere/, permanent/, vacataire/, ajouts au catalogue, aux données fictives et au lanceur
sans casser le lot a), le fichier du module QUA, ta fiche de session ; pas de .github/workflows/recette.yml ;
aucun code de l'application (un manque devient une étape « attendue » et une note au coordinateur) ;
frontend/tests/parcours/ et premier-admin/ réutilisés sans modification. Base : MySQL 8.4 neuve dans un
conteneur jetable, port 3372 (jamais 3321, 3326, 3351, 3361), vrai solveur construit depuis main, conteneur
supprimé à la fin. Preuves : chaque profil joue seul après le lot a ; deux exécutions sur deux bases neuves,
même verdict ; une version fautive (copie locale, par exemple l'appel qui ne s'enregistre pas) fait échouer
l'étape et rend un code non nul ; rapport lisible hors ligne, captures expurgées ; rien du rapport dans le
dépôt ; verifier-neutre ; fichiers sous 300 lignes. Questions avant toute supposition (le plan en laisse :
serveur de courriel de test, question 3 du lot a) ; si Docker ou Playwright manque, ou si un profil demande
un choix de produit, écris-le et arrête-toi. Tout commité ; fiche de session ; jamais de git push ;
suivi.md et decisions.md jamais.
```

## Suivi

| Date | Relecture ou événement | Verdict |
|---|---|---|
| 2026-11-28 | fiche écrite sur la demande du chef ; attend la fin de l'étude des parcours par rôle et la construction de ses manques bloquants | — |
| 2026-11-30 | le chef lance le plan : Codex l'écrit (consigne `2026-11-30-1942-qua-13-plan.md`), à partir de l'étude des parcours par rôle (`etude/parcours-par-role`, `3ab7d4ec`, pas encore poussée) ; les manques à construire d'abord sont fusionnés, sauf BIB-06 (recette MinIO du chef) | plan en cours |
| 2026-11-30 20 h 12 | plan (`b92a7253`) importé et relu ; **visé par le chef**, verdict à deux niveaux ; report du visa et deux corrections confiés à Codex (`2026-11-30-2012-qua-13-vise.md`) ; le lot a attend une consigne à part (MySQL, solveur, Playwright hors de son bac à sable) | plan visé |
| 2026-11-30 22 h 55 | lot a confié à une session Claude à ouvrir par le chef (Codex ne lance ni MySQL, ni le solveur, ni Playwright) ; prompt ci-dessus | session à ouvrir |
| 2026-12-05 16 h 05 | lot a fusionné (#343) ; **lot b** : Claude n° 2 ne le prend pas (point 13 d'AGENTS.md, sa session porte MOT-16a) ; ni Codex ni l'agent de Cursor ne lancent MySQL et Playwright ; **session neuve à ouvrir par le chef**, prompt ci-dessus | en attente du chef |
