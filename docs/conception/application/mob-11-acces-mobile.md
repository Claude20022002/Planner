# MOB-11 · Premier accès et mot de passe oublié depuis le téléphone seul — conception

| | |
|---|---|
| Module | [MOB](../../plan/modules/MOB-application.md) · hors chantier (exception du chef, 30 nov. : conception seule) |
| Branche | `feat/mob-11-acces-mobile` |
| Rédigé par | agent de Cursor, le 2026-11-30 |
| **Validé** | en attente |
| Mission | [decisions-rouvertes](../../plan/missions/decisions-rouvertes.md) |
| Source mesurée | `origin/main` `59a688d7` ; étude `etude/parcours-par-role` (étudiant mobile) |

## 1. Objet et critère de « terminé »

**Du besoin (décision rouverte, 28 nov.)** : un étudiant doit pouvoir faire son **premier accès** (mot de passe provisoire) et **récupérer** un mot de passe oublié **depuis le téléphone seul**, sans devoir passer par le site web.

**Précisé pour MOB-11** : à la fin,

1. après connexion mobile avec `must_change_password`, l'app affiche un **écran de choix de mot de passe** (même API que le web) et n'exige plus le site ;
2. l'app propose **« Mot de passe oublié »** : si le compte a une adresse, le flux existant (token + e-mail) aboutit à un **écran mobile** de saisie du nouveau mot de passe (deep link ou saisie du jeton) ;
3. si le compte **n'a pas d'adresse** (Q-20), l'app **ne prétend pas** envoyer un lien : elle explique clairement le parcours **admin → mot de passe provisoire remis hors ligne** (guichet / papier), puis le point 1 ;
4. les **limites d'essais** (IP + compte) restent au moins aussi strictes que sur le web ; pas de contournement mobile ;
5. un compte avec **MFA** n'est plus un cul-de-sac trompeur sur mobile (Q8) ;
6. après changement ou reset, les **sessions** sont traitées comme sur le web (révocation).

**Vérification** : (a) provisoire → écran change → entrée Tableau sans web ; (b) oubli avec e-mail → reset mobile → connexion ; (c) oubli sans e-mail → message neutre + parcours admin, aucun e-mail inventé ; (d) 10 échecs compte → 429 ; (e) MFA : comportement tranché (Q8) sans message « identifiants incorrects » faux.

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
| 1 | **Premier accès** : que fait l'app si `must_change_password` ? | **Garder la session** après login (ne plus logout). Naviguer vers un écran natif `changer-mot-de-passe` (actuel + nouveau + confirmation) qui appelle `POST /auth/change-password`. Tant que le flag est vrai : même garde serveur (`exigerChangementMotDePasse`) — pas d'accès Tableau. | | oui |
| 2 | **Mot de passe oublié** avec adresse : flux mobile ? | Écran « Mot de passe oublié » → `POST /auth/forgot-password` avec l'identifiant saisi (réponse neutre inchangée). Puis : **(A)** deep link `planner://reinitialiser?token=…&id=…` dans l'e-mail **en plus** de l'URL web ; **(B)** l'e-mail ne contient que l'URL web (statut quo) et l'app affiche seulement « consultez votre messagerie ». **Proposition : (A)** avec repli web si l'app n'est pas installée (lien https qui ouvre l'app si possible, sinon page web). | | oui |
| 3 | Compte **sans e-mail** : qui délivre un nouveau mot de passe ? | **L'administration** (écran comptes existant / même service que l'invitation) : génère ou saisit un mot de passe **provisoire**, `must_change_password = true`, l'affiche **une fois** (ou l'imprime) pour remise **en personne** / tuteur. **Pas** d'e-mail factice. L'app, sur oubli : si le serveur répond neutre sans envoi (comportement actuel), le texte mobile explique *« Si votre école ne vous a pas donné d'adresse, demandez un nouveau mot de passe à l'administration »* — **sans** indiquer si le compte existe. | | oui |
| 4 | **SMS** (ou WhatsApp) pour le reset sans e-mail ? | **Non dans MOB-11** (pas de canal imposé ; COM / PAI plus tard). Le canal hors bande = guichet / papier / tuteur (EP-18). Si le chef veut un SMS optionnel plus tard : autre fonction. | | oui |
| 5 | Saisie du **nouveau** mot de passe après oubli (avec e-mail) : dans l'app comment ? | Écran `reinitialiser-mot-de-passe` (token + id + nouveau MDP) branché sur deep link (Q2) **et** sur une saisie manuelle du jeton (secours si le lien ne s'ouvre pas). Même `POST /auth/reset-password`. | | oui |
| 6 | **Limites d'essais** : durcir pour le mobile ? | **Réutiliser** les limiteurs actuels (pas de code path moins strict). Documenter le contournement identifiant/adresse (#270 → PLA-04) sans l'aggraver ici. Proposition additionnelle : sur `forgot-password`, conserver `authRateLimiter` ; **ne pas** révéler si l'e-mail a été envoyé (déjà le cas). | | oui |
| 7 | Politique du **nouveau** mot de passe | **Inchangée** (mêmes règles serveur que le web : longueur, pas l'identifiant dedans, etc.). L'UI mobile affiche les contraintes. | | non |
| 8 | **MFA** sur mobile ? | Aujourd'hui login MFA → `MFA_SITE_WEB`. Options : **(A)** dans MOB-11, écran TOTP mobile après login (`POST /auth/mfa/verifier`, même défi) ; **(B)** laisser MFA = web seulement, mais corriger le message client (« Confirmez la double authentification sur le site »). **Proposition : (A)** — sinon un étudiant MFA ne peut toujours pas « téléphone seul ». Setup MFA initial reste admin/web. | | oui |
| 9 | **Sessions** après change / reset | **Comme le web** : change-password révoque les autres sessions ; reset révoque toutes. Après succès mobile : stocker les nouveaux jetons, entrer dans les onglets. | | non |
| 10 | Rôles autres qu'étudiant | MOB refuse déjà non-étudiant. MOB-11 **ne change pas** cela (enseignants = MOB-02). | | non |
| 11 | Lien avec **Q-20** | Connexion et oubli par **identifiant** (ou adresse si présente). Aucune adresse inventée. Collision identifiant/adresse déjà refusée (#270) — ne pas réouvrir. | | oui |
| 12 | Deep links : schéma ? | Proposition : lien https de l'école du type `{FRONTEND_URL}/reinitialiser-mot-de-passe?…` avec **App Links / Universal Links** vers l'app si installée ; sinon page web. Schéma custom seul (`planner://`) en secours documenté. Config par installation (MOB-07 plus tard pour l'API ; ici le domaine = `FRONTEND_URL` déjà connu du serveur mail). | | oui |
| 13 | Migration ? | **Probablement aucune** si on réutilise colonnes et tokens existants. Si deep link ou journal d'événements « reset_mobile » : éventuellement colonnes — **numéro réservé au visa** seulement si besoin. Proposition : **pas de migration** en MOB-11. | | non |
| 14 | Exemples ? | Fictifs : étudiant « Nora Haddad », identifiant `n.haddad`, école « École Exemple ». Pas de vraies adresses. | | non |
| 15 | Périmètre **enseignant / parent** ? | **Non** : étudiant seulement (MOB actuel). | | non |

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
    A->>M: lien (web + app)
    E->>A: reset-password (token)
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
    Adm->>A: définit MDP provisoire
    Adm-->>E: code remis (papier / oral)
    E->>A: login + change-password (MOB-11 Q1)
```

### 4.3 Côté serveur

- **Réutiliser** `change-password`, `forgot-password`, `reset-password`, limiteurs, `PasswordResetToken`.
- E-mail de reset : corps du message — ajouter le même lien https (Q12) ; pas de second secret.
- Événements `JournalSecurite` existants à conserver ; éventuellement `mot_de_passe_change_mobile` si utile (non bloquant).
- MFA : si Q8 = A, autoriser `mfa/verifier` pour `X-Client: mobile` (aujourd'hui refus explicite) **sans** affaiblir le TOTP.

### 4.4 Côté mobile

| Écran / module | Rôle |
|---|---|
| `AuthContext` | Ne plus logout sur `must_change_password` ; router vers change MDP ; gérer code `MFA_REQUIS` / défi (Q8) |
| `connexion.jsx` | Lien « Mot de passe oublié » → nouvel écran |
| `changer-mot-de-passe` | Nouveau |
| `mot-de-passe-oublie` | Nouveau (identifiant, message neutre + aide sans e-mail) |
| `reinitialiser-mot-de-passe` | Nouveau (deep link + saisie manuelle) |
| `i18n` | Retirer / remplacer les messages « uniquement sur le site » pour ces cas |
| Deep linking | Expo Router linking (Q12) |

### 4.5 Ce qui ne change pas

- Création de comptes / invitation admin.
- Politique de mot de passe serveur.
- Refus des rôles non étudiants dans l'app.
- Q-20 collision et e-mail facultatif.

## 5. Fichiers créés ou modifiés

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `docs/conception/application/mob-11-acces-mobile.md` | créé | Plan | — |
| `mobile/src/auth/AuthContext.jsx` | modifié | Provisoire + MFA | court |
| `mobile/src/app/connexion.jsx` | modifié | Lien oubli | court |
| `mobile/src/app/changer-mot-de-passe.jsx` (nom à caler) | créé | Premier accès | < 200 L |
| `mobile/src/app/mot-de-passe-oublie.jsx` | créé | Demande reset | < 150 L |
| `mobile/src/app/reinitialiser-mot-de-passe.jsx` | créé | Token | < 200 L |
| `mobile/src/i18n.js` (ou fichiers langue) | modifié | Textes | — |
| `backend/controllers/authController.js` | modifié | E-mail lien ; MFA mobile si Q8A | delta court |
| `backend/tests/…` | modifié / créé | Provisoire mobile, forgot neutre, MFA | — |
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
3. **Reset mobile** : token valide → MDP changé, sessions mortes ; token rejoué → refus.
4. **Rate limit** : 429 après plafond compte ; message app.
5. **MFA** (si Q8A) : défi → TOTP OK → session ; TOTP faux → pas de session ; message correct.
6. **Régression web** : ChangerMotDePasse / Forgot / Reset inchangés fonctionnellement.
7. **Pas d'e-mail factice** : création compte sans adresse toujours OK ; forgot ne crée pas d'adresse.

## 9. Étapes de livraison

1. Conception (ce document) → relecture coordinateur → **visa du chef** (sécurité).
2. Écrans mobile change + oubli + reset ; AuthContext.
3. Ajustements serveur (lien e-mail, MFA mobile si Q8A).
4. Deep links / tests.
5. Fiche ; PR. **Pas** COU-12 tant que ce plan n'est pas relu.

## 10. Risques et retour arrière

| Risque | Mitigation |
|---|---|
| Deep link mal configuré magasin | Repli URL web + saisie manuelle du jeton (Q5) |
| Énumération de comptes | Réponses neutres + textes app prudents |
| MFA oubliée | Q8 explicite |
| Contournement limiteur id/email | Noté PLA-04 ; pas d'affaiblissement |
| SMS demandé plus tard | Hors périmètre (Q4) |

Retour arrière : feature flags client pour renvoyer au web si incident.

## 11. Hors périmètre

- MOB-02 (enseignants), MOB-05 (parents).
- MOB-07 (API non figée) au-delà du domaine déjà dans `FRONTEND_URL` pour les mails.
- SMS / WhatsApp / COM.
- Setup MFA initial dans l'app.
- Changement d'identifiant.
- COU-12, COU-02 (plans suivants de la mission).
- Modification de `suivi.md`.
