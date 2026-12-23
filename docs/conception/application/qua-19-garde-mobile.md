# QUA-19 : garde de session et lecteur du mobile

<!-- Rôle : plan court du correctif mobile de QUA-19 (lot C, constats C-1 et C-2, avis privé).
     Aucun code avant le visa du chef. Titre neutre : dépôt public. -->

| | |
|---|---|
| Module | [QUA](../../plan/modules/QUA-qualite-docs.md) · hors chantier, à la demande du chef (23 déc. 2026) |
| Branche | `fix/qua-19-garde-mobile` |
| Rédigé par | agent de Cursor, le 2026-12-23 |
| **Validé** | par Claude20022002 le 2026-12-23, propositions 6 à 12, après relecture du coordinateur |
| Source | `main` à `1bdc83d6` |

Contexte : QUA-19, lot C, constats C-1 et C-2 (avis privé). Les réponses du chef du 23 déc., 13 h 44, sont reprises au § 3.

## 1. Objet et critère de « terminé »

Le correctif ferme C-1 et C-2. C-3, C-5 et C-8 partent avec, parce que les réponses 1 et 2 et le durcissement de la WebView les ferment. Les autres constats moyens restent au bilan de QUA-19.

**Terminé quand** :

1. un écran hors de la liste publique n’affiche rien sans session, y compris s’il est ouvert par un lien `iplanner://` ;
2. `/apercu` avec `source=local` ne lit qu’un fichier du compte courant, sous un dossier autorisé, chemin résolu, sans `..` ;
3. le lecteur n’affiche que `application/pdf`, `image/png`, `image/jpeg` ou `image/webp` ; le type vient de la signature du fichier dès qu’il est lu ;
4. la page image de la WebView n’écrit que l’un de ces types ; la navigation hors de la page interne est refusée ;
5. à la déconnexion, les dossiers `compte/` et `compte-photos/` et les clés `compte.cv.*`, `compte.photo.*`, `compte.linkedin.*` sont absents ;
6. hors développement, l’application n’ouvre plus d’adresse `http://` ;
7. les cinq tests du § 8 échouent sur le code actuel et passent après le correctif.

## 2. Ce qui existe

Lu sur `main` à `1bdc83d6`. Inventaire des fichiers concernés et de leur rôle.

| Élément | Où | Rôle |
|---|---|---|
| Pile racine | `mobile/src/app/_layout.jsx` | Navigation de l’application, notifications, pastilles. |
| Onglets | `mobile/src/app/(onglets)/_layout.jsx` | Groupe des onglets, selon l’état de session. |
| Écrans d’accès | `connexion.jsx`, `installation.jsx`, `mot-de-passe-oublie.jsx`, `reinitialiser-mot-de-passe.jsx`, `changer-mot-de-passe.jsx` | Connexion, adresse de l’école (MOB-07), mot de passe oublié, réinitialisation après collage du lien (MOB-11), premier accès. |
| Aperçu | `mobile/src/app/apercu.jsx` | Choisit le fichier et le type à afficher. |
| Appels internes de `source=local` | `GroupeCarriere.jsx` (CV) ; `demandes/[id].jsx` (PDF d’une demande, copie dans `cache/apercu/<école>/<compte>/`) | Ouvrent l’aperçu d’un fichier déjà sur le téléphone. La photo de profil s’affiche dans le Compte. |
| Ancienne adresse document | `mobile/src/app/document/[id].jsx` | Renvoie vers `/apercu`. |
| Signatures | `mobile/src/apercu/signatures.js` | `natureDe` lit les premiers octets. `modeDuType` choisit le mode d’affichage à partir du type. |
| Lecteur | `mobile/src/documents/Lecteur.jsx` | Affiche un PDF (pdf.js, ou moteur natif sur iPhone) ou une image dans une WebView. |
| Session | `mobile/src/auth/AuthContext.jsx` | États de session. `purgerTelephone` vide le titulaire, l’aperçu, les copies de bibliothèque et `planner.cache.*`. |
| Compte sur le téléphone | `mobile/src/compte/carriere.js`, `photo.js` | CV, photo et LinkedIn du compte, dossiers `compte/` et `compte-photos/`, clés `compte.cv.*`, `compte.photo.*`, `compte.linkedin.*`. |
| Adresse de l’école | `installation.js`, `config.js` | Origine de l’installation. Hors développement, l’adresse de l’école est en `https://`. |
| Adresses ouvertes | `espaces/ouvrir.js`, `cours/ouvrirSupport.js`, `ui/liensTexte.js`, `ui/TexteAvecLiens.jsx`, `cours/donneesCours.js` | Ouverture d’une page web, d’un support, affichage des liens d’un texte, classement d’une vidéo. |
| Liens déjà en `https://` | `lienSur`, `lienOuvrable`, `lienVisioValide`, `validerLinkedin` | Contrôle des adresses de ces parcours. |
| Liens de l’application | schéma `iplanner` (`app.json`) ; `installation?adresse=` (MOB-07) ; `alertes/liens.js` ; `/document/[id]` ; notifications dans `_layout.jsx` | Un lien d’alerte ou de notification ouvre un écran interne. |

## 3. Questions et réponses

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Purge du CV, de la photo et de LinkedIn à la déconnexion | tout effacer | **oui, tout effacer** : fichiers `compte/`, `compte-photos/` et clés `compte.cv.*`, `compte.photo.*`, `compte.linkedin.*` (23 déc., 13 h 44) | réglé |
| 2 | Garde de session sur toute la pile | oui, `_layout` racine, liste fermée | **oui**. Liste indiquée : connexion, mot de passe oublié, premier accès. Relève des autres écrans publics : § 4.1 (23 déc., 13 h 44) | réglé |
| 3 | `http://` hors développement | refuser | **plus aucune adresse `http://` ouverte hors développement** (23 déc., 13 h 44) | réglé |
| 4 | Constats moyens | bilan QUA-19, sans bloquer la CI | **oui**. Hors de ce correctif, sauf C-3, C-5 et C-8 (23 déc., 13 h 44) | réglé |
| 5 | Épinglage TLS pour le pilote | non | **non** (23 déc., 13 h 44) | réglé |
| 6 | `/installation` dans la liste publique ? | **oui**. Sans adresse d’école, la connexion n’a pas de serveur (MOB-07). Le lien `iplanner://installation?adresse=` continue de préremplir, sans ouvrir de session. | **oui**, comme la proposition (23 déc., 13 h 53) | réglé |
| 7 | `/reinitialiser-mot-de-passe` public ? | **oui**. MOB-11 : l’étudiant colle le lien, l’écran lit `token` et `id`. Sans cet écran, le collage n’aboutit pas. | **oui**, comme la proposition (23 déc., 13 h 53) | réglé |
| 8 | Lien profond ouvert sans session | **connexion (ou installation), puis retour à l’écran demandé** si le chemin est interne et que la session est `connecte`. Pendant `motDePasseAChanger`, seul le premier accès. Pas de retour vers un écran public. | **oui**, comme la proposition (23 déc., 13 h 53) | réglé |
| 9 | Word et PowerPoint dans l’aperçu | **garder « Ouvrir avec… »** si la signature est zip ou ole. La liste fermée des quatre types vaut pour la lecture dans l’application (PDF et images). Un type hors liste et hors zip/ole : message d’erreur déjà traduit, pas de lecture. | **oui**, comme la proposition (23 déc., 13 h 53) | réglé |
| 10 | Dossiers autorisés pour `source=local` | **trois** : `compte/` (CV du compte), `compte-photos/` (photo du compte), `cache/apercu/<empreinte>/<id_user>/` (copies déjà isolées, dont le PDF d’une demande). Rien d’autre. | **oui**, comme la proposition (23 déc., 13 h 53) | réglé |
| 11 | JavaScript de la WebView | **actif pour le PDF Android** (pdf.js). **Coupé pour la page image**. iPhone : le moteur PDF natif reste. | **oui**, comme la proposition (23 déc., 13 h 53) | réglé |
| 12 | Texte d’aide de l’annuaire (`i18n.js`, « http:// ou https:// ») | **ne changer que l’ouverture**. Le champ peut encore mentionner les deux schémas ; `lienOuvrable` n’ouvre déjà que `https://`. Recaler le texte dans une passe de textes, hors de ce correctif. | **oui**, comme la proposition (23 déc., 13 h 53) | réglé |

## 4. Solution

Une garde unique, un contrôle du fichier local, un type lu dans le fichier, une WebView bornée, une purge complète, plus d’ouverture `http://` hors développement.

```mermaid
sequenceDiagram
    participant Lien as Lien iplanner
    participant Garde as Garde du _layout racine
    participant Auth as AuthContext
    participant Apercu as Écran /apercu
    participant Lecteur as Lecteur
    Lien->>Garde: chemin demandé
    Garde->>Auth: etat
    alt deconnecte et écran hors liste publique
        Garde-->>Lien: /connexion ou /installation
        Auth-->>Garde: connecte
        Garde-->>Apercu: retour au chemin gardé
    else connecte
        Garde->>Apercu: écran
        Apercu->>Apercu: source=local, chemin du compte, signature
        Apercu->>Lecteur: fichier et type lu
        Lecteur->>Lecteur: page interne, navigation bornée
    end
```

### 4.1 Garde de session

Fichier nouveau : `mobile/src/auth/garde.js` (liste et décision) et appel depuis `Pile` dans `_layout.jsx`.

Liste publique fermée :

- `/connexion`
- `/installation`
- `/mot-de-passe-oublie`
- `/reinitialiser-mot-de-passe`
- `/changer-mot-de-passe` seulement si `etat === 'motDePasseAChanger'`

Règles :

- `chargement` : rien d’autre, comme aujourd’hui dans les onglets.
- `deconnecte` : un chemin hors liste va à `/installation` si aucune origine, sinon `/connexion`. Le chemin demandé est gardé en mémoire (pas sur le disque).
- `motDePasseAChanger` : tout chemin autre que `/changer-mot-de-passe` y renvoie.
- `connecte` : les écrans métier s’ouvrent. Un écran public déjà connecté garde ses redirections actuelles (`connexion.jsx:40-42`).
- Après connexion, si un chemin a été gardé et que l’état est `connecte`, `router.replace` vers ce chemin, une seule fois.

La garde des onglets reste : deuxième filet, même décision.

Effet sur les liens déjà utilisés : `installation?adresse=` inchangé ; alertes, notifications, `/document/[id]`, `/apercu`, `/seance/[id]` et le reste de la pile passent par la garde. Un lien d’alerte touché sans session montre la connexion, puis l’écran de l’alerte.

### 4.2 `/apercu` et `source=local`

Fichier nouveau : `mobile/src/apercu/fichierLocal.js`.

- Session `connecte` exigée avant toute lecture. Sans titulaire (`titulaireCourant()`), refus.
- `uri` : chaîne, décodée une fois. Refus si `..`, si le chemin n’est pas sous l’un des trois dossiers du § 3 question 10, après résolution (`File.uri` / chemin réel).
- Pour `compte/` et `compte-photos/`, le nom du fichier porte l’`id_user` courant (`cv-<id>.pdf`, `<id>.jpg`).
- Fichier absent ou refusé : l’écran montre `app.document.erreur`, sans lire le contenu.
- Dès que le fichier est lu, `premiersOctets` puis `natureDe`. Le MIME affiché et passé au lecteur vient de cette nature (`application/pdf`, `image/png`, `image/jpeg`, `image/webp`). Le `mime` du lien ne sert plus à choisir le mode de lecture.
- `modeDuType` : égalité stricte avec l’un des quatre types, plus `image/jpg` déjà accepté aujourd’hui, ramené à `image/jpeg`. Plus de `startsWith`.

Les autres sources (`annonce`, `evenement`, `projet`, `support`, `devoir-*`, `bibliotheque`) gardent leurs copies isolées. Après téléchargement, le type vient aussi de la signature.

### 4.3 WebView

- `pageImage` : le type écrit dans `data:` est choisi dans une table fermée (`png` → `image/png`, etc.). Aucune chaîne libre.
- `originWhitelist` : `about:blank`, et `file://` seulement pour le PDF natif iPhone, borné au fichier déjà validé.
- `onShouldStartLoadWithRequest` : vrai seulement pour le chargement initial de la page interne ou du fichier local. Toute autre navigation est refusée.
- Messages `postMessage` : traités seulement s’ils viennent de cette WebView (origine de la page interne).
- JavaScript : voir question 11.
- iPhone : `allowingReadAccessToURL` reste le dossier parent du PDF déjà validé.

### 4.4 Purge

`purgerTelephone` garde l’ordre actuel, puis ajoute le compte, avant `viderCache` :

1. `definirTitulaire(null)`
2. `viderApercu()`
3. `viderCopiesDocuments()`
4. **nouveau** : effacer le dossier `compte/` s’il existe ; effacer `compte-photos/` s’il existe ; retirer toutes les clés AsyncStorage qui commencent par `compte.cv.`, `compte.photo.`, `compte.linkedin.`
5. `viderCache()`

Même chemin pour `oublier`, session perdue, et démarrage sans jetons. Une étape qui échoue n’empêche pas les suivantes (`etape`).

Les fonctions `retirerCv`, `retirerPhoto`, `retirerLinkedin` restent pour un retrait volontaire pendant la session.

### 4.5 `http://`

Une aide unique, par exemple `adresseOuverte(url)` dans `mobile/src/espaces/ouvrir.js` : `https://` toujours ; `http://` seulement si `__DEV__`. `ouvrirAdresse`, `ouvrirSupport` et `TexteAvecLiens` l’utilisent. `liensTexte.js` peut encore reconnaître un lien `http://` pour l’afficher ; l’ouverture hors développement ne part pas.

Inchangé : adresse d’installation et `configurationSure` (déjà refus hors développement) ; `mailto:` des offres ; `webcal:` de l’agenda, dérivé de l’origine.

## 5. Fichiers créés ou modifiés

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `docs/conception/application/qua-19-garde-mobile.md` | créé | ce plan | 220 lignes |
| `mobile/src/auth/garde.js` | créé | liste publique et décision | 80 lignes |
| `mobile/src/apercu/fichierLocal.js` | créé | chemin du compte, signature | 80 lignes |
| `mobile/src/app/_layout.jsx` | modifié | garde dans `Pile` | +25 lignes |
| `mobile/src/app/(onglets)/_layout.jsx` | modifié | même décision, second filet | quelques lignes |
| `mobile/src/app/apercu.jsx` | modifié | `source=local`, type lu | +30 lignes |
| `mobile/src/apercu/signatures.js` | modifié | `modeDuType` strict | quelques lignes |
| `mobile/src/documents/Lecteur.jsx` | modifié | page image, origines, navigation | +25 lignes |
| `mobile/src/auth/AuthContext.jsx` | modifié | purge du compte | +15 lignes |
| `mobile/src/compte/carriere.js`, `photo.js` | modifié | oubli de toutes les clés et dossiers | +20 lignes chacun |
| `mobile/src/espaces/ouvrir.js`, `cours/ouvrirSupport.js` | modifié | plus de `http://` hors développement | quelques lignes |
| `mobile/__tests__/` | créé / modifié | tests du § 8 | — |

Rien dans `backend/`, `frontend/`, `shared/`, `docs/plan/suivi.md`.

## 6. Données et migration

Aucune table, aucune migration. Données du téléphone seulement : fichiers et clés déjà nommés. Après déconnexion, le CV, la photo et LinkedIn se rajoutent à la prochaine session, comme un premier usage.

## 7. Sécurité, isolation et exigences produit

- Contrôle côté application pour l’affichage local. Le serveur reste juge des fichiers qu’il sert.
- Isolation : copies d’aperçu déjà par école et par compte (`dossier.js`). `source=local` rejoint cette règle.
- ASVS : `14.3.1` (effacement à la fin de session), `3.5.5` (messages de la WebView), `3.7.2` (adresses ouvertes).
- EP-13 : aucun envoi nouveau. EP-18 : lecture hors ligne d’un fichier déjà là, une fois connecté. EP-19 : poids inchangé.
- Dépôt public : ce document décrit le comportement attendu. Le détail des constats reste dans l’avis privé.

## 7 bis. Ce que disent les études

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| QUA-17 | grille ASVS, 11 déc. | appliquée | `14.3.1` et `3.5.5` passent de « en partie » vers le comportement du § 4, après le correctif |
| QUA-19 | plan d’audit, 23 déc. | appliquée | titre neutre, avis privé, test qui échoue avant et passe après |
| MOB-07 | adresse de l’installation | appliquée | `/installation` reste public ; `http://` déjà refusé hors développement pour l’origine |
| MOB-09 | pdf.js local | appliquée | JavaScript reste pour le PDF Android ; aucun retour vers un CDN |
| MOB-11 | premier accès, mot de passe oublié | appliquée | les écrans du parcours restent joignables sans session métier |
| M11 | application lente | écartée | hors objet |
| N2 | appel hors ligne | écartée | hors objet |

Public : étudiant et enseignant du pilote du supérieur. Rien de propre à une école.

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Au moins un élève sans téléphone ni ordinateur** | sans objet : le correctif porte sur l’application déjà installée | — |
| **B. Connexion lente ou coupée** | un fichier déjà sur le téléphone se lit hors ligne, session ouverte. Sans session, l’écran de connexion. Poids de l’application inchangé | tests Jest ; essai mode avion après le visa |
| **C. Ce qu’a l’école** | sans objet : pas de projection ni d’impression nouvelles | — |

Aucun pays, aucune devise, aucun fuseau ajouté.

## 8. Tests

Comportement attendu de chaque test :

1. **Lien profond sans session** : monter `/apercu` et `/seance/1` avec `etat: 'deconnecte'` : redirection vers `/connexion` (ou `/installation` sans origine).
2. **`source=local` hors du dossier du compte** : URI hors des trois dossiers, ou avec `..` : l’écran ne lit pas le fichier et montre l’erreur d’ouverture. Un CV du compte courant, session ouverte, se lit encore.
3. **Type hors liste** : `pageImage` ou le rendu de `Lecteur` avec un type qui n’est pas exactement l’un des quatre : le HTML produit ne contient que l’un des quatre types, ou la lecture est refusée.
4. **Navigation de la WebView** : `onShouldStartLoadWithRequest` refuse une adresse `https://` tierce. `originWhitelist` se limite à `about:blank`, et à `file://` seulement pour le PDF natif iPhone.
5. **Après déconnexion** : `lireCv(id)`, le fichier `cv-<id>.pdf`, la photo et la clé LinkedIn sont absents.

Ensuite : suite Jest du mobile, `npx expo lint`. Essai sur téléphone après le visa : lien `iplanner://` sans session, ouverture du CV connecté, déconnexion.

Les tests existants de `apercu-projet-reseau.test.js` et `demandes-catalogue.test.js` sont mis à jour pour fournir une session et un chemin autorisé.

## 9. Étapes de livraison

1. Ce plan, commité seul. Visa du chef, après relecture du coordinateur. Réécriture neutre du § 2 et du § 8, avant le code (chef, 23 déc., 13 h 53).
2. Tests du § 8, d’abord rouges.
3. Garde, fichier local, signatures, lecteur, purge, `http://`.
4. Suite Jest, lint, fiche de session.

## 10. Risques et retour arrière

- Un lien d’alerte sans session demande une connexion de plus. C’est le but.
- Un PDF Word ouvert aujourd’hui par « Ouvrir avec… » reste ouvert si la question 9 est acceptée.
- Retour arrière : annuler les commits du correctif. Les fichiers du compte, une fois effacés, se rajoutent à la main.

## 11. Hors périmètre

- C-4, C-6, C-7, C-9 côté site, C-10 à C-18 : bilan QUA-19.
- Site (`frontend/`), serveur, épinglage TLS.
- Isolation du cache `planner.cache.*` par compte (C-4).
- `docs/plan/suivi.md`, grille ASVS et bilan public : après fusion, par le coordinateur.
