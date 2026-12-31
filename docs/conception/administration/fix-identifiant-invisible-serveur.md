# Correctif · un identifiant collé avec un caractère invisible est accepté par le serveur (plan court)

| | |
|---|---|
| Module | [ADM](../../plan/modules/ADM-administration.md) · correctif, sans chantier |
| Branche | `fix/adm-identifiant-serveur`, depuis `origin/main` (`c003fa528`) : ce plan seul |
| Rédigé par | Claude Opus 5.6, session « Recettes du téléphone », le 2026-12-28, à la demande du chef |
| Taille | S : une règle partagée, une recherche de compte, sans migration |
| **Validé** | par le chef le 28 déc. 2026 : « Oui à tout, je valide l'étude et le plan ». Code après la fusion de `fix/mob-identifiant-invisible` |

## 1. Le défaut

Un identifiant copié depuis un message, un tableur ou un fichier peut se terminer par un caractère que l'écran ne montre pas. Le serveur ne retire que les espaces : il cherche un autre compte, ne le trouve pas et répond « identifiant ou mot de passe incorrect ». La personne relit son identifiant, le voit juste et ne comprend pas.

Vu le 28 déc. pendant l'essai sur iPhone, avec U+FFFC. L'application le retire désormais (`fix/mob-identifiant-invisible`). Restent le site et les applications déjà installées.

| Endroit | Aujourd'hui | Source |
|---|---|---|
| Connexion | `saisie.trim()`, puis identifiant, puis adresse | `backend/controllers/authController.js:202-205` |
| Mot de passe oublié | le même code, recopié ; la réponse est neutre, donc **le lien ne part pas et rien ne le dit** | `authController.js:631-640` |
| Création et import de comptes | `trim()`, puis refus des espaces ; un caractère invisible est **enregistré** | `backend/services/comptes.js:23, 130-132, 185` |
| Import d'étudiants, d'enseignants | de même | `etudiantController.js:324-325`, `enseignantController.js:269-275` |
| Changement d'identifiant ou d'adresse | de même | `userController.js:120, 138` |
| Commande du premier administrateur | de même | `backend/services/premierAdmin.js:77, 96-99` |

Le second cas est le plus gênant : un compte **créé** avec un caractère invisible ne s'ouvre jamais en tapant son identifiant.

## 2. Critère de « terminé »

1. Sur le site comme sur une ancienne version de l'application, un identifiant ou une adresse collés avec un caractère invisible ouvrent le bon compte, et « Mot de passe oublié » envoie le lien.
2. Aucun nouveau compte ne peut être enregistré avec un tel caractère.
3. Personne ne perd son accès : qui se connecte aujourd'hui se connecte encore.
4. Le mot de passe n'est jamais modifié.

## 3. Questions

| N° | Question | Proposition | Réponse du chef |
|---|---|---|---|
| 1 | À la création ou à l'import d'un compte, retire-t-on le caractère, ou refuse-t-on la ligne ? | le retirer sans rien dire, comme les espaces au bord : la personne qui importe ne peut pas le voir, donc pas le corriger | **oui** |
| 2 | Que fait-on des comptes déjà enregistrés avec un tel caractère ? | ne rien changer en masse. Une lecture seule, lancée par le chef, donne leur nombre (§ 5) ; l'administration les corrige un par un dans Utilisateurs | **oui** |

## 4. Solution

**Une règle, un fichier.** `identifiantPropre`, écrite pour l'application, passe dans `shared/identifiant.js`, lu par l'application et le serveur. Elle retire U+FFFC, U+FEFF, U+200B à U+200F, U+202A à U+202E, U+2060 à U+2069, puis les espaces des bords. Les lettres accentuées et arabes restent.

**Une recherche de compte.** `compteParCle`, dans `services/comptes.js`, remplace le code recopié dans la connexion, le mot de passe oublié et la commande du premier administrateur.

```mermaid
flowchart TD
    A[Texte reçu] --> B[Texte sans les espaces des bords]
    B --> C{Un compte a cet identifiant,<br/>ou cette adresse ?}
    C -- oui --> F[Ce compte]
    C -- non --> D{Le texte contenait<br/>un caractère invisible ?}
    D -- non --> G[Aucun compte]
    D -- oui --> E{Un compte a le texte nettoyé ?}
    E -- oui --> F
    E -- non --> G
    F --> H[Vérification du mot de passe, inchangée]
    G --> H
```

**Pourquoi le texte exact d'abord ?** Un compte enregistré avec un caractère invisible s'ouvre peut-être aujourd'hui par copier-coller. Nettoyer d'emblée fermerait cet accès. L'ordre choisi ne retire rien à personne ; il n'ajoute de recherche que si un caractère invisible est présent.

**À l'écriture**, l'identifiant et l'adresse sont nettoyés avant les contrôles d'espace, de longueur et d'unicité : deux comptes ne peuvent plus différer par un caractère que personne ne voit.

**Ce qui ne change pas** : les réponses (401 et message neutre), le calcul de l'empreinte même sans compte, la double authentification, le journal, le contrat des applications installées (`email` ou `identifiant`).

## 5. Fichiers et données

| Fichier | Créé / modifié | Rôle |
|---|---|---|
| `shared/identifiant.js` | créé | la règle |
| `mobile/src/auth/regles.js` | modifié | rend la règle partagée au lieu de sa copie ; les deux écrans qui la lisent ne changent pas |
| `backend/utils/cleConnexion.js` | créé | lecture stricte d'un identifiant et d'une adresse, sans base |
| `backend/services/comptes.js` | modifié | `compteParCle` ; création et import |
| `backend/middleware/compteDemande.js`, `routes/authRoutes.js` | créé, modifié | à la connexion, le compte est cherché une seule fois ; `rateLimiterMiddleware.js` et `login` lisent ce résultat |
| `backend/middleware/validationMiddleware.js` | modifié | nettoie avant de contrôler, à la création et au changement |
| `backend/controllers/authController.js` | modifié | connexion, mot de passe oublié |
| `backend/controllers/{userController,etudiantController,enseignantController}.js` | modifiés | changement et imports |
| `backend/services/premierAdmin.js` | modifié | commande du premier administrateur |

Le site ne change pas : le serveur nettoie ce qu'il envoie. Aucune migration : nettoyer en masse pourrait créer deux comptes au même identifiant.

**Lecture seule de la question 2**, école par école. Elle ne rend que des numéros de compte :

```sql
SELECT id_user FROM Users
WHERE REGEXP_LIKE(CONCAT(identifiant, IFNULL(email, '')),
  '[\\x{FFFC}\\x{FEFF}\\x{200B}-\\x{200F}\\x{202A}-\\x{202E}\\x{2060}-\\x{2069}]');
```

Elle sera essayée sur une base fictive avant d'être donnée au chef.

## 6. Sécurité

- Le mot de passe reste exigé : trouver le compte ne l'ouvre pas.
- Un compte inconnu et un mauvais mot de passe donnent toujours la même réponse.
- Types stricts gardés : un texte seulement, jamais un tableau.
- La limite d'essais par compte suit le compte trouvé, quelle que soit l'écriture. Son décompte ne s'annonce pas : la réponse ne porte que celui de l'adresse IP.
- Relecture de sécurité avant la fusion, et fusion par le chef.

**Contextes (EP-18)** : aucun écran nouveau, aucun poids ajouté. Le correctif sert d'abord la personne qui a reçu ses accès par message et ne peut que les copier.

### 6 bis. Entrées : contrôle strict

Règle du chef du 28 déc. : « Il faut des contrôle toute les entrer utilisateurs de façon stricte (zero trust) ». Ajout à faire viser par la coordination avant le code.

| Entrée | Contrôle du serveur |
|---|---|
| `identifiant` ou `email`, à la connexion et au mot de passe oublié | un texte seulement ; 1 000 caractères au plus **avant** le nettoyage, 255 après. Trop long : aucune recherche en base, et la même réponse que pour un compte inconnu, calcul de l'empreinte compris |
| Le même, dans le journal des connexions | la valeur nettoyée et bornée, jamais le texte brut |
| `identifiant` et `email`, à la création, à l'import et au changement | nettoyés, puis longueur, espaces, forme de l'adresse et unicité ; les champs lus sont nommés un par un, jamais le corps donné tel quel au modèle |
| Champ inconnu | jamais enregistré. Il n'est pas refusé ici : ces routes existent, et des applications installées les appellent |

Tests en plus : nombre, objet et tableau à la place du texte ; 256 caractères ; texte brut de 1 001 caractères, refusé sans être nettoyé ; texte fait seulement de caractères invisibles ; champ en trop (`role`, `actif`) sans effet sur le compte.

## 7. Tests

- **Règle** : chaque caractère, au début, au milieu, à la fin ; lettres accentuées et arabes gardées ; texte vide.
- **Connexion** : identifiant, puis adresse, avec U+FFFC ; compte enregistré avec le caractère, ouvert par le même collage ; deux comptes qui ne diffèrent que par lui : chacun ouvre le sien ; mot de passe avec un caractère invisible, comparé tel quel ; tableau refusé (400).
- **Mot de passe oublié** : le lien part au bon compte ; réponse neutre inchangée pour un compte inconnu.
- **Écriture** : création, trois imports, changement d'identifiant et d'adresse, premier administrateur : valeur nettoyée en base, doublon refusé (409).
- **Existants** : `auth.test.js` et les tests d'import passent sans changement.

## 8. Étapes

1. Fait le 28 déc. : réponses et « validé » du chef.
2. Code après la fusion de `fix/mob-identifiant-invisible`, qui porte la règle à déplacer. Une seule PR.
3. Relecture de sécurité, CI, fusion par le chef.
4. Après la mise en service : la lecture du § 5, puis les corrections par l'administration s'il y en a.

**Retour arrière** : annuler la PR suffit ; aucune donnée n'est transformée.

## 9. Hors périmètre

Le nom, le prénom et le numéro d'étudiant collés avec le même caractère ; un message d'erreur plus précis à la connexion, qui dirait si le compte existe.
