# MOB · Filière de l’étudiant dans son profil

| | |
|---|---|
| Module | [Application mobile](../../plan/modules/MOB-application.md), bloc D |
| Branche | `feat/mob-compte-filiere`, base `d1c9bdc9` |
| Date | 13 décembre 2026 |
| Validé | Coordinateur, 13 décembre 2026 : propositions 1 à 3 retenues (taille S, sans migration ; l'étudiant ne lit que sa propre filière). Une inscription passée seule, avec une année courante définie, donne `null` |

## Contrat proposé

`GET /api/auth/me` ajoute `user.filiere` pour un compte étudiant. Sa valeur est `{ "code": "INFO", "nom": "Informatique" }` ou `null`. Le champ est absent pour les autres comptes. Le changement se limite à cette route. Le profil de connexion et les jetons gardent leur contrat.

## Source et résolution

La [route](../../../backend/routes/authRoutes.js) authentifie l’appelant. [`getMe`](../../../backend/controllers/authController.js) recharge son propre compte et assemble `user`. Lire les appartenances de ce compte dans la base de son école par `Appartenir → Groupe → Filiere`. Sélectionner `code_filiere` et `nom_filiere` et utiliser [`filtrerParAnnee`](../../../backend/services/annees/annees.js), déjà employé par l’identité SSO. La règle en vigueur retient l’année active, à défaut celle qui couvre la date du jour. Elle conserve les groupes dont l’année est inconnue et laisse toutes les inscriptions candidates si aucune année courante n’est définie. Sans migration.

| N° | Question à valider | Proposition |
|---|---|---|
| 1 | Quelle forme pour le profil ? | `user.filiere = { code, nom }` pour un étudiant. `null` si aucune filière ne peut être établie. Champ absent pour les autres comptes. |
| 2 | Quel groupe retenir si l’année d’une inscription est inconnue ? | Appliquer la règle existante. Privilégier les groupes explicitement rattachés à l’année courante s’il y en a. En leur absence, utiliser les inscriptions dont l’année est inconnue, ou toutes les inscriptions si aucune année courante n’est définie. |
| 3 | Comment traiter plusieurs groupes admissibles ? | Dédupliquer par identifiant de filière. Renvoyer la filière unique, y compris pour des groupes de TD et TP de la même filière. Renvoyer `null` si les groupes retenus pointent vers plusieurs filières ou si aucune ne peut être établie. |

```mermaid
flowchart LR
    A[Compte étudiant authentifié] --> B[Appartenances de son école]
    B --> C[Groupes de l’année courante]
    C --> D[Filière unique ou null]
```

## Vérification et périmètre

Dans [les tests d’intégration de l’authentification](../../../backend/tests/integration/auth.test.js), couvrir le profil étudiant avec un groupe actuel et une inscription passée, plusieurs groupes de la même filière, plusieurs filières concurrentes, une inscription ancienne seule, l’absence de groupe et le profil d’un autre rôle. Vérifier la préférence pour l’année courante face à une inscription d’année inconnue et le repli proposé. Les données des tests restent fictives. L’API prend l’identité de la session et résout les modèles dans l’école de la demande.

Le changement vise d’abord le supérieur et ses groupes emboîtés (M18). EP-18 et EP-19 se traduisent ici par deux champs courts dans la réponse existante. Ce lot ajoute une donnée au profil privé, sans écran, téléchargement ni changement du fonctionnement hors ligne. [Registre des études](../../etude-marche/14-reprendre-et-depasser.md).
