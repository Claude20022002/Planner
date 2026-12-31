# Règles pour tout agent qui travaille sur Planner

Ces règles sont **obligatoires** pour tout agent d'IA (Claude Code, Codex, autre) et pour toute personne de l'équipe. Leur détail et leurs raisons : [docs/plan/organisation.md](docs/plan/organisation.md).

## Qui décide

Le chef de projet est le compte GitHub **Claude20022002**, initiateur et maître du projet. **Lui seul** pousse, fusionne, lance les commandes du serveur, ouvre ou ferme un chantier, valide un plan et tranche une décision. L'agent propose, conçoit, code sur sa branche et commite **en local**. Il ne fait jamais `git push`.

**Le coordinateur** est une session Claude que le chef désigne (décision du 15 novembre). Il répartit le travail entre les agents (Claude, Codex, agent de Cursor), le suit et le relit. Par délégation du chef :

- il **tranche ce qui est réversible à l'intérieur d'un module** (structure du code, tests, noms, découpage en étapes, ordre dans un chantier ouvert, verdict de relecture), et l'écrit dans `docs/plan/decisions.md` ;
- il **valide les plans des fonctions S et M** qui n'ont ni migration, ni enjeu de sécurité, ni donnée de mineur, ni choix de produit.

Tout le reste remonte au chef : produit, schéma partagé entre modules, migration, sécurité et légal, pile et dépendance majeure, serveur, chantiers, tout ce qui est irréversible. Le coordinateur ne pousse pas et ne fusionne pas. Le détail : [organisation.md](docs/plan/organisation.md), § 10.

## Au début de chaque session

1. Lire [docs/plan/README.md](docs/plan/README.md), puis [docs/plan/suivi.md](docs/plan/suivi.md) (fonctions, états, **chantiers ouverts**).
2. Lire les branches et PR ouvertes (`gh pr list`, `git branch -r`), et la dernière fiche de session de la fonction dans `docs/sessions/`. **`gh` est installé** sur le poste du chef : si la commande est introuvable, ne pas conclure qu'il manque, l'appeler par son chemin complet, `$LOCALAPPDATA/Microsoft/WinGet/Packages/GitHub.cli_Microsoft.Winget.Source_8wekyb3d8bbwe/bin/gh.exe` (en PowerShell : `$env:LOCALAPPDATA\…\gh.exe`).
3. Si une **fiche de mission** vous est donnée (`docs/plan/missions/<identifiant>.md`), la lire : elle dit la fonction, la branche, le dossier et **les fichiers que vous pouvez écrire**. Ne rien écrire hors de ce périmètre sans le demander. Une **mission d'équipe** (`…-equipe.md` : plusieurs agents sur la même fonction) suit en plus [docs/plan/equipe.md](docs/plan/equipe.md) : un lot, des fichiers à soi, un point de départ commun et des rendez-vous. **Codex, l'agent de Cursor et Copilot** (VS Code, petites tâches seulement : [.github/copilot-instructions.md](.github/copilot-instructions.md)) lisent aussi leur **boîte aux lettres**, `..\boites\<codex, cursor ou copilot>\entree\` depuis un dossier de travail (`..\travaux-planner\boites\…` depuis le dépôt principal) : ils traitent les messages du coordinateur, les rangent dans `entree\traites\`, et déposent leurs rapports et questions dans `sortie\` (format dans `boites\README.md`). Sinon, si le chef n'a pas dit quelle fonction faire, **le demander**. Ne prendre qu'une fonction d'un **chantier ouvert** (au plus 3 chantiers ouverts ; un chantier commencé se termine avant d'en ouvrir un autre à sa place).

## Avant d'écrire une ligne de code

4. **Une tâche, une branche** : `feat/`, `fix/`, `etude/`, `refactor/`, `test/`, `doc/`, `chore/` ou `mkt/`, puis `<identifiant>-<mot>` (`feat/pla-05-creer-ecole`). Un dossier de travail à part : `..\travaux-planner\<nom>`.
5. **Poser le maximum de questions** sur tout ce que le code, le plan et `docs/plan/decisions.md` n'établissent pas. Questions numérotées, chacune avec une proposition de réponse. **Ne jamais supposer** un chiffre, un nom, un comportement ou un choix de produit.
6. **Écrire un plan de conception** s'il n'en existe pas ([modèle](docs/plan/modeles/conception.md), dans `docs/conception/<module>/`) ; pour un correctif, un plan court suffit. Le faire **valider par le chef** (ou par le coordinateur, pour une fonction S ou M sans migration ni enjeu de sécurité), puis le commiter seul. **Aucun code avant ce « validé ».**

## Les skills, à chaque session

Règle du chef du 29 déc. : **avant d'écrire**, lire et appliquer les skills qui correspondent au travail, à chaque session, sous-agents compris.

| Le travail touche | Skills à appliquer |
|---|---|
| Tout ce qu'on écrit : code (noms, commentaires, rien de superflu), écrans, textes, documents, commits | `unslop` |
| Un écran de l'application mobile | `conception-mobile`, `impeccable`, et le skill `expo-*` ou `react-native-best-practices` du sujet |
| Un écran du site ou un jeu | `modern-web-guidance`, `impeccable` |
| Le site vitrine | `audit-vitrine`, `modern-web-guidance` |
| Une route, un droit, la connexion, un fichier déposé, l'isolation entre écoles | `securite-droits` |
| Une donnée personnelle | `protection-donnees` |
| Une page légale, une licence, un média | `juridique` |
| Une relecture, une équipe, la fin d'une session | `relecture-branche`, `equipe`, `fin-de-session` |

- **Où** : `.claude/skills/<nom>/SKILL.md` dans le dépôt ; `impeccable`, `unslop` et `modern-web-guidance` dans `%USERPROFILE%\.agents\skills\<nom>\SKILL.md`. Si votre outil ne propose pas le skill, lisez son fichier. S'il manque sur le poste, dites-le dans la fiche.
- **Preuve** : la fiche de session a une section « Skills appliqués » : le nom de chacun et ce qu'il a changé, ou pourquoi il ne servait pas.
- **Contrôle** : `scripts/verifier-skills.mjs` déduit les skills attendus des fichiers touchés. Il les rappelle avant chaque commit et arrête la CI de la PR si la fiche n'en parle pas. La relecture vérifie qu'ils ont vraiment servi.
- **Priorité** : décisions du chef, règles d'interface, charte, puis le skill. Un skill ne justifie ni une dépendance, ni un service en ligne, ni un changement hors du plan validé.

## Pendant la session

7. Suivre le plan. Si le code le contredit : s'arrêter, corriger le plan, le refaire valider.
8. Règles de code : fichiers courts (300 lignes, 200 pour un contrôleur), commentaire de rôle en tête, noms en français, un test de régression par correctif, `git add <fichiers>` (jamais `git add .`), rien de réel dans le dépôt (il est public) : ni secret, ni export d'école, ni archive ; `node scripts/verifier-sensible.mjs` le vérifie dans la CI et avant chaque commit (crochet : `sh scripts/hooks/installer.sh`), et les données réelles se rangent hors du dépôt. **Toute interface** (site, application mobile, site vitrine, jeux) suit [docs/plan/regles-interface.md](docs/plan/regles-interface.md) : la grille du § 9 est remplie dans la PR, et une règle marquée [B] non tenue arrête la PR (décision du chef du 5 déc.). Tout texte montré qu'on ajoute ou change suit les règles du skill **unslop** (`%USERPROFILE%\.agents\skills\unslop\SKILL.md`) : RI-60, bloquante (décision du chef du 21 déc.). **Code moderne et sécurité** : consulter les références de [docs/plan/code-moderne.md](docs/plan/code-moderne.md) avant d'écrire (décision du chef du 12 déc.). Le reste : [docs/plan/README.md](docs/plan/README.md), § 4 et § 5.

## À la fin de chaque session : obligatoire

9. Commiter le travail.
10. Mettre à jour le fichier du module si ce qui existe a changé. **Ne pas modifier [docs/plan/suivi.md](docs/plan/suivi.md) sur la branche d'une fonction** : c'est le coordinateur qui le tient, sur sa branche, d'après les fiches de session. L'état de la fonction va dans la fiche de session. Pour réserver un numéro de migration, le demander au coordinateur (décision du chef du 18 nov.).
11. Écrire la **fiche de session** `docs/sessions/AAAA-MM-JJ-<branche>.md` ([modèle](docs/plan/modeles/fiche-de-session.md)) avec son **prompt de reprise**, et la commiter.
12. Donner au chef les **commandes à lancer** (push, PR) et le **prompt de reprise**. Un plan non commité ou une fiche absente est un travail que le coordinateur ne voit pas.

## Session trop longue

13. Dès que la conversation a été résumée une fois, ou qu'une autre fonction commencerait, ou qu'un fait établi se perd : finir l'étape, appliquer les points 9 à 12, puis proposer `/compact` (même fonction, une fois) ou une **nouvelle session** ouverte avec le prompt de reprise.
