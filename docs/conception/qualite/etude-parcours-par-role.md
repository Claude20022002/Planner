# Étude des parcours par rôle

| | |
|---|---|
| Mission | [Étude des parcours par rôle](../../plan/missions/etude-parcours-par-role.md), hors chantier |
| Branche | `etude/parcours-par-role` |
| Rédigé par | Codex, le 28 novembre 2026 |
| **Validé** | par le coordinateur le 28 nov., avec la précision Quiz et Jeux pédagogiques |

## Périmètre et rôles

L’étude décrit ce que chaque personne peut faire de la connexion à la déconnexion. Elle prend le supérieur comme premier contexte d’usage et vérifie que les parcours restent neutres quant au pays, à la langue et à l’équipement. Le SHA d’`origin/main` examiné sera indiqué dans le rapport. Le plan a été préparé sur `3daf2771`.

| Parcours | Point de départ pour établir le rôle et ses droits |
|---|---|
| Administration, sur le web | [`Users.role`](../../../backend/models/Users.js#L33), puis menus, gardes des routes et contrôles serveur |
| Responsable de filière, sur le web | Rôle enseignant et [filières renvoyées à la connexion](../../../backend/controllers/authController.js#L104). Suivre le périmètre des droits jusqu’au service métier |
| Enseignant permanent, sur le web | Rôle enseignant et [statut de l’enseignant](../../../backend/models/Enseignant.js#L24). Vérifier l’effet du statut sur chaque parcours concerné |
| Enseignant vacataire, sur le web | Même source pour le statut. Vérifier où le parcours et les règles de service diffèrent de ceux du permanent |
| Étudiant, sur le web | `Users.role`, puis accès par l’espace, les menus et les routes qui lui sont ouverts |
| Étudiant, sur l’application | [Garde de connexion de l’application](../../../mobile/src/auth/AuthContext.jsx#L63), puis onglets, API et comportement hors ligne |

Le rapport rappellera en une ligne le parcours parent prévu à l’étape 6 (ADM-05, MOB-05). Les devoirs désactivés seront signalés comme masqués, avec la preuve de l’interrupteur. Pour l’Espace de cours, l’étude vérifiera les liens et les sondages et rappellera que le dépôt de fichiers est annoncé comme « Bientôt ».

## Méthode

1. Partir des tâches de la mission et des fonctions du plan applicables. Pour chaque rôle, suivre la connexion, l’arrivée dans son espace, les tâches accessibles et la déconnexion. Couvrir, selon les droits, l’emploi du temps, l’appel, les cours, les quiz et jeux, les annonces, la bibliothèque, les stages, les réglages, le compte, le mot de passe et le téléphone.
2. Suivre chaque étape depuis son entrée dans l’interface jusqu’à son résultat, en passant par la garde de rôle, l’éventuel interrupteur et l’API. Chercher les autres accès prévus pour le rôle avant de conclure à un manque. Vérifier la vitrine lorsque sa présentation éclaire l’attente, puis appuyer le constat sur l’application.
3. Qualifier chaque étape applicable. **Existe** si le chemin permet d’obtenir le résultat. **Manque** si l’étape attendue est absente. **Cassée** si le chemin existe et qu’un obstacle démontré empêche de terminer. **Masquée** si un réglage ou un interrupteur rend le chemin indisponible. Documenter séparément les points qui restent à confirmer, avec la vérification à faire.
4. Relever dans `frontend/tests/parcours/` le rôle utilisé, l’action et le résultat effectivement vérifiés par chaque scénario utile. Indiquer, par étape, si la couverture de bout en bout est complète, partielle ou absente. Signaler les tests serveur et mobile pertinents en précisant leur portée. Distinguer les scénarios lus des scénarios exécutés. Vérifier en local sur données fictives les points que la lecture ne suffit pas à établir, si l’environnement le permet.
5. Relire les preuves et les liens vers le plan. Associer à chaque manque une gravité et une fonction existante, ou proposer une fonction sans numéro. Un manque est **bloquant** si le rôle ne peut pas finir la tâche, **gênant** s’il doit passer par un détour ou une aide, et relève du **confort** si la tâche reste réalisable de façon autonome.

```mermaid
flowchart LR
    A[Tâche et rôle] --> B[Entrée et droits]
    B --> C[Action et résultat]
    C --> D[Statut et preuves]
    D --> E[Couverture et suite au plan]
```

## Exigences produit

| Exigence | Lecture à consigner par rôle |
|---|---|
| EP-18 A · sans téléphone ni ordinateur de l’étudiant | Chercher le chemin par un enseignant, un écran collectif ou le papier, puis indiquer comment la tâche se termine |
| EP-18 B · réseau lent ou coupé | Relever ce qui se lit et se saisit, le retour du réseau et, pour les téléchargements, le poids annoncé et la reprise. Identifier toute mesure et son mode réseau |
| EP-18 C1 et C2 · projecteur ou salle sans équipement | Vérifier ce qui se projette, s’imprime ou se saisit après coup. Indiquer le chemin disponible pour chacun des deux contextes |
| EP-5 et neutralité du pays (EP-18) | Vérifier la ressaisie, les exports utiles au rôle et la provenance des paramètres locaux, dont le fuseau, les fériés, le téléphone et les connecteurs nationaux |
| EP-16 | Suivre les textes affichés, y compris les erreurs et documents utiles au parcours, jusqu’aux traductions françaises, anglaises et arabes |
| UIX-03 | Relever l’accès clavier, le focus, les libellés et les retours d’état. Citer les contrôles axe-core disponibles et préciser ce qui a été exécuté |

L’examen s’appuiera sur le [registre des études](../../etude-marche/14-reprendre-et-depasser.md) pour les points applicables aux tâches observées. R9/N2 cadrent l’appel manuel hors ligne, R10/N3 les téléchargements, M9 les traductions, M17 la neutralité du pays et M18 les usages du supérieur. R2 et M15/N4 guident la vérification des promesses de la vitrine quand elles décrivent un parcours étudié. L’[étude EP-18](etude-ep18-faible-equipement.md) fournit les contextes d’équipement pour la recette.

## Rapport attendu

Le [rapport](../../recette/parcours-par-role.md) donnera une synthèse des blocages et une section pour chacun des six parcours. Au-delà de 300 lignes, la synthèse renverra vers un fichier par rôle dans `docs/recette/parcours-par-role/`. Aucun changement de code, de données ou de configuration n’est prévu.

| Étape et résultat attendu | Écran, route et preuve (`fichier:ligne`) | Statut | Exigence et écart | Couverture | Gravité et fonction du plan |
|---|---|---|---|---|---|

Le rapport est complet quand chaque rôle a son tableau, chaque statut a une preuve, chaque blocage a une suite dans le plan ou une proposition sans numéro et chaque parcours a une indication de couverture. Les preuves utilisent uniquement le dépôt et, si nécessaire, des essais locaux sur données fictives.
