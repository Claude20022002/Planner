---
name: securite-droits
description: Relire ou concevoir, sur Planner, tout changement qui touche à l'authentification, aux rôles et aux droits, aux portées, à la double authentification, aux fichiers déposés, aux journaux ou à l'isolation entre écoles. À utiliser avant de valider un plan ou de déclarer prête une branche qui modifie backend/middleware, backend/services/habilitations, auth, mfa, oidc, une route qui lit ou écrit des données d'un autre compte, un dépôt de fichiers, ou le mobile (adresse, jetons, coffre). Complète relecture-branche et la commande /security-review.
---

# Sécurité des droits sur Planner

Le dépôt est **public** et Planner garde des données d'étudiants, parfois de mineurs. Un défaut de droits est un défaut bloquant, même s'il « n'arrive qu'à un administrateur ». Ce skill dit **où regarder** et **quoi prouver**. Il ne remplace ni le plan validé, ni le visa du chef pour la sécurité (AGENTS.md, « Qui décide »).

## 1. Le modèle de droits (ADM-01)

- **Douze rôles métier**, cumulables, dans `RolesComptes` ; une **portée** par rôle dans `PorteesRoles` (école, filière, niveau, cycle). Conception : `docs/conception/administration/adm-01-roles-habilitations.md`, routes : `adm-01-routes.md`.
- **Droits nommés** (`planning.ecrire`, `comptes.roles`…) : la matrice `services/habilitations/matrice.js` (`aDroit`) relie rôles et droits. Une route se garde par `exigerDroit(droit)` ou `exigerPortee(droit, resoudre)` (`middleware/habilitationMiddleware.js`) ; une requête de liste se restreint par `conditionPortee` (`services/habilitations/portee.js`).
- **Ancien chemin, encore vivant** jusqu'au lot f : `Users.role` (`requireRole`, `requireAdmin`) et `ResponsablesFilieres` (`services/planning/droits.js`). Le miroir `services/habilitations/synchro.js` les recopie vers les rôles, **sauf pour un compte géré** (un rôle avec `attribue_par`). Toute écriture par l'ancien chemin sur un compte géré **désynchronise** les deux images : c'est la première chose à chercher (relecture de #437, 10 déc.).
- `fin_le` (observateur) : `codesRoles` (`services/habilitations/roles.js`) l'écarte partout ; la session est refusée à la requête suivante.
- Les rôles se relisent **en base à chaque requête**. Une décision prise sur le contenu du jeton (`req.auth.role`) est un défaut.

## 2. Grille de relecture

Pour chaque route ou service touché, répondre par une preuve (fichier:ligne, ou test) :

1. **Qui peut appeler ?** Le contrôle est côté serveur, sur la route elle-même, avec un droit nommé ; jamais seulement un bouton caché dans l'écran.
2. **Sur quoi ?** L'objet visé (séance, étudiant, fichier, filière) est dans la portée de l'appelant (`exigerPortee`, `objetDansPortee`) ; un identifiant changé dans l'URL ne donne rien (IDOR) ; une liste est filtrée par `conditionPortee`.
3. **Élévation** : un compte ne peut ni se donner un rôle, ni donner plus que le sien, ni retirer le dernier `admin_systeme`. Les comptages de ce genre se font sous verrou (`SELECT … FOR UPDATE`) dans la transaction.
4. **Deux chemins d'écriture** : si l'ancien chemin (`Users.role`, `ResponsablesFilieres`, formulaire de compte) peut encore écrire la même chose, il passe par le service d'attribution, ou il refuse (409) pour un compte géré.
5. **Double authentification** : `mfaObligatoire` (`services/mfa.js`) se réévalue à chaque requête ; un rôle du personnel donné à une session ouverte la bloque. Vérifier qu'un changement de rôle ne la contourne pas (rôle `admin` sans `admin_systeme`, par exemple).
6. **Entrées** : tout corps de requête est validé (type, bornes, longueur) et répond **400**, jamais 500. Un 500 en production ne renvoie que « Erreur serveur » ; la pile n'est renvoyée qu'en développement (`middleware/errorHandler.js`).
7. **Journal** (`services/journalSecurite.js`) : chaque attribution, retrait, refus et connexion est journalisé, **sans donnée personnelle nouvelle** (codes de rôle, portées, dates ; ni motif médical, ni contenu de fichier).
8. **Isolation entre écoles** : aucune connexion directe (`config/db`, `models/definitions` interdits par `backend/eslint.config.js`) ; les modèles viennent de `models/index.js`, les transactions de `models/acces.js`. Audit : `docs/conception/plateforme/18-audit-isolation.md`.
9. **Migration** : elle ne donne aucun droit nouveau à un compte qui ne l'avait pas ; elle est idempotente ; sa descente refuse plutôt que d'effacer des attributions faites depuis. Numéro réservé dans `suivi.md` avant d'écrire.

## 3. Fichiers déposés (devoirs, justificatifs, supports)

- Stockage dans MinIO de l'installation de l'école (COU-02, BIB-06), **jamais** chez un tiers ; lien signé de courte durée, vers la seule origine de l'école.
- Type vérifié **par le contenu** (signature du fichier), pas par l'extension ; taille bornée avant la lecture ; une archive se lit en flux, entrée par entrée (bombe ZIP).
- Lisible par son auteur et le rôle qui doit le traiter, rien d'autre ; un test le prouve pour un autre étudiant, un enseignant et un compte sans droit.
- Durée de garde fixée par le chef, purge par tâche planifiée, et un test qui la prouve. La durée, sa base et l'effacement (purge, anonymisation, droits des personnes) se relisent avec le skill `protection-donnees` et le registre `docs/conformite/registre-traitements.md`.

## 4. Application mobile

- L'adresse de l'école n'accepte `http://` qu'en développement (`mobile/src/installation.js`, `normaliserAdresse`) ; une redirection vers une autre origine est refusée.
- Jetons et données hors ligne dans le coffre (SecureStore, et SQLCipher pour MOB-08 natif, au visa du chef) ; rien de sensible dans AsyncStorage ni dans les journaux.
- Aucun envoi vers un CDN ou un service tiers (MOB-09 : pdf.js est servi par l'application) ; tout envoi sortant figure dans `docs/envois-sortants.md`.

## 5. Ce qu'on rend

- Un **verdict** : « bloquant », « à corriger après fusion » ou « bon ».
- Chaque défaut : fichier:ligne, scénario concret d'attaque, gravité, correctif en une ligne, et le **test de régression** qui le prouvera.
- Ce qui a été vérifié et tient, pour ne pas le relire deux fois.
- Le dernier mot sur un changement de droits, une migration de droits ou un dépôt de fichiers personnels revient **au chef**.
