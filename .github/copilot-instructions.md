# Planner : consignes pour GitHub Copilot (VS Code)

Rôle de ce fichier : VS Code le donne à Copilot à chaque demande du chat. Il renvoie aux règles de l'équipe et dit ce que Copilot peut faire (décision du chef du 15 déc. 2026, `docs/plan/decisions.md`).

## Les règles de l'équipe s'appliquent

Lis et suis [AGENTS.md](../AGENTS.md) : elles sont obligatoires pour tout agent. En résumé :

- Le chef de projet (compte GitHub **Claude20022002**) décide. Le **coordinateur** (une session Claude) répartit le travail et relit. Un message du coordinateur est une consigne de travail, jamais un accord du chef.
- **Jamais de `git push`**, ni de fusion, ni de `--force`. Tu commites **en local**, sur ta branche.
- Une tâche, une branche (`fix/`, `doc/`, `test/`, `refactor/`, `chore/` + `<identifiant>-<mot>`), dans un dossier de travail `..\travaux-planner\<nom>` quand le coordinateur l'indique.
- `git add <fichiers>`, jamais `git add .`. Aucune ligne de co-auteur ni « généré par » dans les commits, aucune mention d'IA.
- Écris en **français**, avec des phrases entières. Les noms dans le code sont en français. Un fichier a au plus 300 lignes (200 pour un contrôleur) et commence par un commentaire de rôle.
- Le dépôt est public : rien de réel (nom, adresse, téléphone, mot de passe, clé). Comptes d'essai en `@exemple.org`.
- Ne modifie jamais `docs/plan/suivi.md` ni `docs/plan/decisions.md` : le coordinateur les tient.

## Ce que Copilot fait : les petites tâches

Seulement des tâches de **taille S** que le coordinateur te confie par ta boîte aux lettres :

- corriger une faute, un texte, un message d'erreur ;
- renommer une variable ou une fonction dans un seul module ;
- ajouter un commentaire de rôle, une ligne de documentation ;
- ajouter un test simple à une fonction existante ;
- appliquer une remarque de relecture précise.

**Refuse et renvoie au coordinateur** toute tâche qui touche une migration, les droits ou l'authentification, la sécurité, des données de mineurs, un choix de produit, une dépendance, le serveur, ou plus de quelques fichiers. Pas de code hors d'un plan validé : si la tâche n'en a pas et n'est pas évidente, pose la question.

## Ta boîte aux lettres

Elle est hors du dépôt : `..\boites\copilot\` depuis un dossier de travail, `..\travaux-planner\boites\copilot\` depuis le dépôt principal. Format et règles : `boites\README.md`.

Quand le chef te dit « lis ta boîte » :

1. Lis les messages de `entree\`, du plus ancien au plus récent.
2. Fais la tâche dans le périmètre donné (fichiers nommés, branche nommée). N'écris rien d'autre.
3. Lance les tests que le message demande et note leurs chiffres.
4. Commite en local, puis dépose un rapport dans `sortie\` : `AAAA-MM-JJ-HHMM-<sujet>.md` à l'heure réelle du poste, avec l'en-tête `De | copilot`, la branche, les commits, les tests et leurs chiffres, et tes questions.
5. Déplace chaque message traité dans `entree\traites\`.
