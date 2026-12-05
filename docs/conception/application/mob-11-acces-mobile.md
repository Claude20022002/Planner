# MOB-11 · Premier accès et mot de passe oublié depuis le téléphone seul — conception

| | |
|---|---|
| Module | [MOB](../../plan/modules/MOB-application.md) · hors chantier (exception du chef, 30 nov. : conception seule) |
| Branche | `feat/mob-11-acces-mobile` |
| Rédigé par | agent de Cursor, le 2026-11-30 |
| **Validé** | par Claude20022002 le 2026-11-30, outil de questions ; Q2 : coller le lien dans l'app ; Q8 : TOTP dans l'app ; aucune migration |
| Mission | [decisions-rouvertes](../../plan/missions/decisions-rouvertes.md) |
| Source mesurée | `origin/main` `59a688d7` ; étude `etude/parcours-par-role` (étudiant mobile) |

## 1. Objet et critère de « terminé »

**Du besoin (décision rouverte, 28 nov.)** : un étudiant doit pouvoir faire son **premier accès** (mot de passe provisoire) et **récupérer** un mot de passe oublié **depuis le téléphone seul**, sans devoir passer par le site web.

**Précisé pour MOB-11** : à la fin,

1. après connexion mobile avec `must_change_password`, l'app affiche un **écran de choix de mot de passe** (même API que le web) et n'exige plus le site ;
2. l'app propose **« Mot de passe oublié »** : `forgot-password` (réponse neutre) ; l'étudiant **colle dans l'app le lien** reçu par e-mail (lien web inchangé) ; l'app en lit `token` et `id` et appelle `reset-password` — **pas** de deep link / App Link ;
3. si le compte **n'a pas d'adresse** (Q-20), l'app **ne prétend pas** envoyer un lien : elle oriente vers l'admin, qui utilise déjà **`PUT /users/:id` avec `password`** (`must_change_password`, sessions fermées, `password_reset_admin`), remise en personne, puis le point 1 ;
4. les **limites d'essais** (IP + compte) restent au moins aussi strictes que sur le web ; pas de contournement mobile ;
5. un compte avec **MFA** n'est plus un cul-de-sac trompeur sur mobile (Q8) ;
6. après changement ou reset, les **sessions** sont traitées comme sur le web (révocation).

**Vérification** : (a) provisoire → écran change → Tableau sans web ; (b) oubli avec e-mail → collage du lien → reset dans l'app ; (c) oubli sans e-mail → message neutre + `PUT` admin existant ; (d) 10 échecs compte → 429 ; (e) MFA : TOTP dans l'app, pas de faux « identifiants incorrects ».

## 2. Ce qui existe

Lu sur `main` (`59a688d7`) et l'étude des parcours (étudiant · application mobile) :

| Élément | Où | Pour MOB-11 |
|---|---|---|
| `must_change_password` | `Users` ; `comptes.js` (création toujours vrai) ; `passwordChangeMiddleware.js` ; `POST /auth/change-password` | Web : `ChangerMotDePasse.jsx` + `PrivateRoute`. **Mobile** : `AuthContext.jsx` ~68–71 **déconnecte** et affiche « choisissez sur le site web » (`i18n.js`) |
| Mot de passe oublié | `POST /auth/forgot-password`, `reset-password` ; `PasswordResetToken` ; réponse **neutre** ; **pas de token** si compte sans e-mail | Web : `ForgotPassword` / `ResetPassword`. **Mobile** : texte d'aide seulement, **aucun** appel API |
| Limiteurs | `loginIpRateLimiter` (30/15 min échecs), `loginCompteRateLimiter` (10/15 min), `authRateLimiter` (20/15 min) sur forgot/reset/change | Mobile mappe déjà 429 → `erreurTrop` |
| MFA | Login : défi TOTP web ; mobile reçoit `403 MFA_SITE_WEB` mais le client le traite souvent comme identifiants faux | Écart UX + blocage |
| Sessions | `AuthSession` ; change-password révoque les **autres** ; reset révoque **toutes** ; mobile : jetons + `X-Client: mobile` | À conserver |
| Q-20 / identifiant | Login et forgot : `identifiant` puis `email` ; collision refusée (#270) | Champ mobile déjà libellé « Identifiant » |
| Étude parcours | Décision rouverte : « Un étudiant avec un mot de passe provisoire doit passer par le web… » | Exactement le trou MOB-11 |
| Module MOB | MOB-01…MOB-10 | **MOB-11 absente** avant ce plan |

**Ce qui gêne** : le mobile **refuse** volontairement le provisoire ; oubli sans e-mail **impossible** par design (sécurité / Q-20) — il faut un canal hors bande, pas un e-mail factice ; MFA mobile absente ; deep links Expo (reset) = surface nouvelle.

## 3. Questions et réponses

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | **Premier accès** : que fait l'app si `must_change_password` ? | **Garder la session** après login (ne plus logout). Naviguer vers un écran natif `changer-mot-de-passe` (actuel + nouveau + confirmation) qui appelle `POST /auth/change-password`. Tant que le flag est vrai : même garde serveur (`exigerChangementMotDePasse`) — pas d'accès Tableau. | selon la proposition | oui |
| 2 | **Mot de passe oublié** avec adresse : flux mobile ? | Écran « Mot de passe oublié » → `POST /auth/forgot-password` (réponse neutre). L'e-mail **ne change pas** (lien web seul). Puis l'app propose **« Collez le lien reçu »** : elle parse `token` et `id` depuis l'URL collée, puis l'écran de nouveau MDP (`reset-password`). **Pas** de deep link, App Link ni schéma custom (`mobile/app.json` porte encore `scheme: "hestim"` / `com.hestim.planner` — correction à part, plan court au chef). | **coller le lien dans l'app** (pas de lien profond) | oui |
| 3 | Compte **sans e-mail** : qui délivre un nouveau mot de passe ? | **L'administration**, en personne. L'outil **existe déjà** : `PUT /users/:id` avec `password` par un admin → mot de passe provisoire (`must_change_password = true`) et **fermeture de toutes les sessions** du compte (`userController.js`, raison `password_reset_admin`). **Rien à construire côté serveur.** L'app, sur oubli : texte *« Si votre école ne vous a pas donné d'adresse, demandez un nouveau mot de passe à l'administration »* — sans indiquer si le compte existe. Pas d'e-mail factice. | selon la proposition (outil admin existant) | oui |
| 4 | **SMS** (ou WhatsApp) pour le reset sans e-mail ? | **Non dans MOB-11**. Canal hors bande = guichet / papier / tuteur (EP-18). | selon la proposition | oui |
| 5 | Saisie du **nouveau** mot de passe après oubli (avec e-mail) : dans l'app comment ? | Après collage du lien (Q2) : écran nouveau MDP + confirmation → `POST /auth/reset-password`. Pas de deep link ; le collage **est** le mécanisme d'entrée du jeton. | **coller le lien dans l'app** | oui |
| 6 | **Limites d'essais** : durcir pour le mobile ? | **Réutiliser** les limiteurs actuels. Documenter le contournement identifiant/adresse (#270 → PLA-04). | selon la proposition | oui |
| 7 | Politique du **nouveau** mot de passe | **Inchangée**. L'UI mobile affiche les contraintes. | selon la proposition | non |
| 8 | **MFA** sur mobile ? | Écran **TOTP dans l'app** après login (`POST /auth/mfa/verifier`, même API que le web). **Activation** de la MFA : **site seulement**. | TOTP dans l'app ; activation sur le site seulement | oui |
| 9 | **Sessions** après change / reset | **Comme le web**. | selon la proposition | non |
| 10 | Rôles autres qu'étudiant | MOB-11 **ne change pas** (enseignants = MOB-02). | selon la proposition | non |
| 11 | Lien avec **Q-20** | Identifiant ; pas d'adresse inventée ; collision #270 inchangée. | selon la proposition | oui |
| 12 | Deep links : schéma ? | **Aucun** dans MOB-11. Collage du lien web (Q2). Corriger `scheme` / bundle HESTIM = **autre** plan court. | **pas de lien profond** ; coller le lien | oui |
| 13 | Migration ? | **Aucune** en MOB-11. | selon la proposition (aucune migration) | non |
| 14 | Exemples ? | Fictifs : « Nora Haddad », `n.haddad`, « École Exemple ». | selon la proposition | non |
| 15 | Périmètre **enseignant / parent** ? | **Non** : étudiant seulement. | selon la proposition | non |

## 4. Solution

### 4.1 Principe

Le téléphone reprend les **mêmes garanties** que le web (API, limiteurs, tokens, sessions). On enlève le détour « allez sur le site » pour le provisoire et l'oubli **avec** e-mail. Sans e-mail, on rend le parcours **admin + provisoire + écran de changement mobile** explicite et honnête — pas de magie SMS.

### 4.2 Chaînes

```mermaid
sequenceDiagram
    participant E as Étudiant (app)
    participant A as API auth
    participant M as Messagerie (si e-mail)

    Note over E,A: Premier accès
    E->>A: login (identifiant + MDP provisoire)
    A-->>E: session + must_change_password
    E->>E: écran changer-mot-de-passe
    E->>A: change-password
    A-->>E: OK (autres sessions révoquées)
    E->>E: Tableau

    Note over E,M: Oubli avec e-mail
    E->>A: forgot-password
    A->>M: e-mail (lien web inchangé)
    E->>E: colle le lien dans l'app
    E->>A: reset-password (token + id parsés)
    A-->>E: OK (toutes sessions révoquées)
```

```mermaid
sequenceDiagram
    participant E as Étudiant
    participant Adm as Administration
    participant A as API

    Note over E,A: Sans e-mail
    E->>A: forgot-password
    A-->>E: message neutre (+ texte app : voir l'admin)
    E->>Adm: demande en personne
    Adm->>A: PUT /users/:id password (existant)
    Adm-->>E: provisoire remis (papier / oral)
    E->>A: login + change-password (MOB-11 Q1)
```

### 4.3 Côté serveur

- **Réutiliser** sans modifier le corps de l'e-mail : `change-password`, `forgot-password`, `reset-password`, limiteurs, `PasswordResetToken`.
- Reset admin sans e-mail : **déjà** `PUT /users/:id` + `password` → `must_change_password`, révocation sessions (`password_reset_admin`) — **aucun** nouveau endpoint.
- MFA : permettre `mfa/verifier` pour `X-Client: mobile` (aujourd'hui `MFA_SITE_WEB`) **sans** affaiblir le TOTP ; setup MFA reste web.
- **Pas** de changement de `authController` pour le contenu du mail de reset.

### 4.4 Côté mobile

| Écran / module | Rôle |
|---|---|
| `AuthContext` | Ne plus logout sur `must_change_password` ; router vers change MDP ; défi TOTP (Q8) |
| `connexion.jsx` | Lien « Mot de passe oublié » |
| `changer-mot-de-passe` | Nouveau (premier accès / après reset admin) |
| `mot-de-passe-oublie` | Nouveau : identifiant → forgot ; puis **champ « collez le lien reçu »** + parse `token`/`id` |
| `reinitialiser-mot-de-passe` | Nouveau : nouveau MDP après parse du lien collé |
| `i18n` | Remplacer les messages « uniquement sur le site » pour ces cas |
| Deep linking | **Aucun** dans MOB-11 |

### 4.5 Ce qui ne change pas

- Création de comptes / invitation admin ; `PUT` admin password.
- Contenu de l'e-mail de reset (lien web).
- Politique de mot de passe serveur.
- Refus des rôles non étudiants dans l'app.
- Q-20 collision et e-mail facultatif.
- `scheme` / bundle id HESTIM (`app.json`) — autre plan.

## 5. Fichiers créés ou modifiés

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `docs/conception/application/mob-11-acces-mobile.md` | créé | Plan | — |
| `mobile/src/auth/AuthContext.jsx` | modifié | Provisoire + MFA | court |
| `mobile/src/app/connexion.jsx` | modifié | Lien oubli | court |
| `mobile/src/app/changer-mot-de-passe.jsx` (nom à caler) | créé | Premier accès | < 200 L |
| `mobile/src/app/mot-de-passe-oublie.jsx` | créé | Demande reset | < 150 L |
| `mobile/src/app/reinitialiser-mot-de-passe.jsx` | créé | Nouveau MDP après collage du lien | < 200 L |
| `mobile/src/i18n.js` (ou fichiers langue) | modifié | Textes | — |
| `backend/…` (MFA client mobile) | modifié si besoin | Autoriser vérif. TOTP pour `X-Client: mobile` | delta court |
| `backend/tests/…` | modifié / créé | Provisoire mobile, collage lien, MFA | — |
| `docs/plan/modules/MOB-application.md` | modifié | Ligne MOB-11 | — |
| `docs/sessions/…` | créé | Fiche | — |

## 6. Données et migration

- **Aucune table nouvelle** (proposition Q13).
- Lit / écrit : `Users`, `PasswordResetToken`, `AuthSession` — schémas existants.
- Numéro de migration : **aucun** sauf découverte au code ; sinon réservé au visa.

## 7. Sécurité, isolation et exigences produit

- Réponses **neutres** forgot (anti-énumération) : inchangées ; textes app alignés.
- Rate limit : inchangé au minimum (Q6).
- Tokens reset : toujours hashés, TTL 1 h, usage unique.
- Pas d'e-mail / SMS inventé pour Q-20.
- Deep links : valider `id_user` + token côté serveur uniquement ; pas de confiance au client.
- EP-15 : pas de nouvelle route publique serveur (forgot/reset déjà là).
- EP-18 : étudiant **sans** téléphone — hors MOB-11 (web / admin). Étudiant **avec** téléphone mais **sans** e-mail : guichet (Q3). Connexion lente : écrans légers (JSON auth).
- EP-19 : poids des écrans auth négligeable vs assets app.
- Journal : pas de MDP en clair dans les logs.
- Dépôt public : exemples fictifs seulement.

## 7 bis. Ce que disent les études

Public : **étudiants** sur téléphone (étape 3). Parents / enseignants plus tard (MOB-05 / MOB-02).

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| Décision rouverte 28 nov. | parcours-par-role / decisions.md | Appliquée | Premier accès + récupération téléphone seul |
| Constat parcours | étudiant mobile | Appliquée | Provisoire → site ; oubli = texte |
| Q-20 | decisions / #270 | Appliquée | Identifiant ; e-mail facultatif ; pas d'adresse factice |
| EP-18 | faible équipement | Appliquée | Sans e-mail = admin / papier ; pas SMS imposé |
| MFA site only | code actuel | Trancher Q8 | Proposition : TOTP mobile pour ne pas bloquer |

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Élève sans téléphone** | MOB-11 **sans objet** pour lui : premier accès / oubli sur **web** guichet ou poste école ; admin remet le provisoire. | Parcours web existant + Q3 |
| **B. Connexion lente ou coupée** | Auth = requêtes légères. Hors ligne : **impossible** de changer / reset (serveur requis) — message clair ; pas de file de MDP en local. | Messages hors ligne ; pas de stockage du nouveau MDP en clair |
| **C. Projecteur / rien en salle** | Sans objet en cours. Guichet scolarité pour remise provisoire sans e-mail. | Recette manuelle admin |

## 8. Tests

1. **Provisoire mobile** : login flag vrai → écran change → flag faux → onglets ; sans change, API métier → 403.
2. **Forgot neutre** : identifiant inconnu / sans e-mail / avec e-mail → même forme de réponse ; e-mail seulement dans le 3e cas (test serveur existant à étendre).
3. **Reset mobile** : collage d'un lien valide → parse → MDP changé, sessions mortes ; token rejoué / lien tronqué → refus.
4. **Rate limit** : 429 après plafond compte ; message app.
5. **MFA** (si Q8A) : défi → TOTP OK → session ; TOTP faux → pas de session ; message correct.
6. **Régression web** : ChangerMotDePasse / Forgot / Reset inchangés fonctionnellement.
7. **Pas d'e-mail factice** : création compte sans adresse toujours OK ; forgot ne crée pas d'adresse.

## 9. Étapes de livraison

1. Conception (ce document) → relecture coordinateur → **visa du chef** (sécurité).
2. Écrans mobile change + oubli + reset ; AuthContext.
3. Ajustement serveur MFA mobile (vérif. TOTP) si encore refusé pour `X-Client: mobile`.
4. Tests (collage lien, provisoire, MFA).
5. Fiche ; PR. **Pas** COU-12 tant que ce plan n'est pas relu.

## 10. Risques et retour arrière

| Risque | Mitigation |
|---|---|
| Lien collé tronqué / modifié | Validation serveur du token ; message d'erreur clair |
| Énumération de comptes | Réponses neutres + textes app prudents |
| MFA | TOTP app ; activation site (Q8) |
| Contournement limiteur id/email | Noté PLA-04 ; pas d'affaiblissement |
| SMS demandé plus tard | Hors périmètre (Q4) |
| `scheme` HESTIM dans app.json | Hors MOB-11 ; plan court séparé |

Retour arrière : feature flags client pour renvoyer au web si incident.

## 11. Hors périmètre

- MOB-02 (enseignants), MOB-05 (parents).
- MOB-07 (API non figée) au-delà du domaine déjà dans `FRONTEND_URL` pour les mails.
- SMS / WhatsApp / COM.
- Setup MFA initial dans l'app.
- Changement d'identifiant.
- COU-12, COU-02 (plans suivants de la mission).
- Modification de `suivi.md`.
