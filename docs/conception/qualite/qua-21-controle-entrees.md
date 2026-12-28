# QUA-21 · Un contrôle commun des entrées du serveur — conception

| | |
|---|---|
| Module | [QUA](../../plan/modules/QUA-qualite-docs.md) · identifiant **à confirmer** par la coordination |
| Branche | `etude/qua-21-controle-entrees`, depuis `origin/main` `d1948ba94` |
| Rédigé par | session Claude « Audit de sécurité », le 2026-12-28 |
| **Validé** | par le chef de projet, le 28 déc. 2026, avec les trois propositions du § 3. Réponse donnée à la coordination de Cursor |

## 1. Objet et critère de « terminé »

Règle du chef, 28 déc. 2026 : tout ce qui vient d'un utilisateur se contrôle au serveur, de façon stricte. Aujourd'hui, chaque module écrit ce contrôle à sa façon. Ce plan donne **une seule façon de le faire**, et un test qui le vérifie pour toutes les routes.

**Terminé quand :**

1. chaque route dit, à côté de son droit, ce qu'elle accepte ;
2. ce qui n'est pas déclaré est refusé avant toute lecture ou écriture en base ;
3. un test échoue, en la nommant, pour toute route sans déclaration ;
4. ce test essaie lui-même des entrées refusées sur chaque déclaration ;
5. aucun écran, aucun téléphone installé n'a cessé de fonctionner pendant le passage.

## 2. Ce qui existe

| Élément | Constat | Dans ce plan |
|---|---|---|
| Routes | 633 déclarations dans 74 fichiers, dont 355 qui écrivent (compte du 28 déc.) | à déclarer, module par module |
| [`validationMiddleware.js`](../../../backend/middleware/validationMiddleware.js) | contrôles avec `express-validator`, 659 lignes pour tous les modules | repris module par module, puis retiré |
| [`identifiantAdresse.js`](../../../backend/utils/identifiantAdresse.js) | lecture stricte d'un numéro d'adresse, sans conversion | réutilisé tel quel, c'est le modèle à suivre |
| [`shared/avisStage.js`](../../../shared/avisStage.js), `shared/anciens.js` | `champsInconnus` : liste fermée de champs | même idée, mise en commun |
| [`erreurs.js`](../../../backend/utils/erreurs.js) | format commun `{ message, code, violations }` | format des refus |
| [`limitesCorps.js`](../../../backend/middleware/limitesCorps.js) | taille maximale d'un corps | inchangé, reste avant |
| [`habilitationMiddleware.js`](../../../backend/middleware/habilitationMiddleware.js) | droit nommé, « soi », portée | inchangé, même place dans la route |
| [`routes.declarees.test.js`](../../../backend/tests/habilitations/routes.declarees.test.js) | parcourt toutes les routes et exige un droit nommé | même méthode, même aide `parcoursRoutes.js` |

## 3. Questions et réponses

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Quand un texte est trop long, le coupe-t-on ou le refuse-t-on ? | on le refuse avec un message clair : rien ne se perd sans que la personne le sache | oui, 28 déc. 2026 | étape 1 |
| 2 | Un téléphone pas encore à jour peut envoyer un champ que le serveur ne connaît plus. Que fait-on ? | pendant 30 jours, le champ est ignoré et noté, le reste est accepté ; ensuite l'envoi est refusé | oui, 30 jours au moins, 28 déc. 2026 | étape 2 |
| 3 | Écrit-on ce contrôle nous-mêmes, ou ajoute-t-on une bibliothèque ? | nous-mêmes : un petit module sans dépendance nouvelle, que l'équipe lit en entier | oui, 28 déc. 2026 | étape 1 |

## 4. Solution

Une route **déclare** ce qu'elle accepte. Le contrôle **accepte ou refuse** ; il ne corrige rien et ne convertit rien. Le contrôleur reçoit une copie qui ne contient que les champs déclarés.

```mermaid
sequenceDiagram
    participant C as Client
    participant D as Droit
    participant E as Entrées
    participant P as Portée
    participant S as Contrôleur
    C->>D: requête
    D-->>C: 401 ou 403 si le compte n'a pas le droit
    D->>E: compte autorisé
    E-->>C: 400 si une entrée n'est pas conforme
    E->>P: copie : champs déclarés seulement
    P-->>C: 404 si l'objet n'est pas à lui
    P->>S: objet autorisé, entrées contrôlées
```

**L'ordre compte.** Le droit d'abord : un compte sans droit n'apprend rien sur ce que la route attend. La portée après : elle lit la base avec des valeurs déjà contrôlées. Un test vérifie cet ordre.

### 4.1 Déclarer une route

Les déclarations sont dans `backend/routes/entrees/<fichier de routes>.js`, pour garder les fichiers de routes courts.

```js
// routes/entrees/exemple.js
export const modifierFiche = entrees({
    chemin: { id: identifiant() },
    corps: {
        titre: texte({ max: 120 }),
        note: nombre({ min: 0, max: 20, decimales: 2 }).ouNul(),
        niveaux: liste(choix(NIVEAUX), { max: 10 }).facultatif(),
    },
});

// routes/exempleRoutes.js
router.put("/:id", authenticateToken, exigerDroit("exemple.ecrire"), modifierFiche, asyncHandler(modifier));
```

| Déclaration | Pour |
|---|---|
| `entrees({ chemin, filtres, corps, entetes })` | la plupart des routes ; une partie absente veut dire « rien n'est attendu là » |
| `sansEntree()` | une route qui n'attend rien |
| `entreeFichier({ chemin, filtres, types, tailleMax })` | un dépôt de fichier : le reste est contrôlé avant de lire le fichier, dont le contenu est jugé par le lecteur en place |
| `entreesDuService({ chemin, fonction })` | un service qui contrôle déjà un corps complexe avec une liste fermée ; la fonction est nommée, et un test de refus est exigé |

### 4.2 Les types

| Type | Accepte | Refuse |
|---|---|---|
| `identifiant()` | un entier de 1 à 2 147 483 647 | zéro en tête, signe, texte dans un corps |
| `entier`, `nombre` | un nombre fini dans ses bornes, **bornes obligatoires** | texte, vide, liste, nombre infini |
| `booleen()` | `true` ou `false` | `"true"`, `1` |
| `texte({ max })` | une chaîne non vide, **maximum obligatoire** | trop longue, caractères de contrôle |
| `texteLong({ max })` | comme `texte`, avec retours à la ligne | idem |
| `date()`, `heure()`, `instant()` | `AAAA-MM-JJ` qui existe, `HH:MM`, ISO avec fuseau | 30 février, date sans fuseau pour un instant |
| `choix(liste)` | une valeur de la liste, en général prise dans `referentiel.js` | toute autre valeur |
| `liste(type, { max })` | une liste, **maximum obligatoire** | une valeur seule, trop d'éléments, doublon si `unique` |
| `objet({ … })` | un objet fermé, comme le corps | un champ non déclaré |

Trois ouvertures, chacune écrite à part, et l'une n'entraîne pas l'autre :

- `.facultatif()` : le champ peut manquer ;
- `.ouNul()` : `null` est admis ;
- `.ouVide()` : `""` est admis, pour un **texte ou un choix**, là où le vide veut dire « effacer ». Le service en fait un `null`, comme aujourd'hui. Un nombre, un identifiant, une date ou un booléen n'ont pas cette ouverture : un vide ne vaut jamais 0. Si un client installé en envoie un, la PR le dit et le cas revient à la relecture.

Un texte fait seulement d'espaces compte comme vide. La longueur se compte en caractères, sans les espaces du début et de la fin, comme le font déjà les services. Le texte transmis, lui, n'est pas changé.

Dans l'adresse, tout arrive en texte. `identifiant`, `entier`, `booleen` et `date` y lisent leur écriture exacte, et **la valeur reste un texte**, comme aujourd'hui : les contrôleurs ne changent pas.

Les règles entre plusieurs champs (« la fin suit le début ») et l'état de la base restent dans les services.

### 4.3 Ce que le module refuse au démarrage

Une déclaration fausse arrête le serveur, donc les tests :

- un texte, un nombre ou une liste sans borne ;
- un nom de chemin qui ne correspond pas à l'adresse de la route ;
- `id_user`, `role`, `id_ecole` ou `portee` dans un corps, sans raison écrite : `identifiant().designe("l'enseignant à remplacer")`. Le compte, le rôle et l'école de la personne qui agit viennent de la session.

### 4.4 La réponse

```json
{
  "message": "Le champ « titre » dépasse 120 caractères.",
  "code": "ENTREE_INVALIDE",
  "violations": [{ "champ": "titre", "regle": "max", "limite": 120, "message": "120 caractères au plus" }]
}
```

- Dix violations au plus. La valeur reçue n'est **jamais** répétée, ni dans la réponse, ni dans le journal.
- `regle` et `limite` permettent aux écrans de traduire (EP-16). Les trois langues ont une phrase par règle.
- Des écrans installés reconnaissent un refus à son `code` et à son texte (la fiche de l'enseignant, par exemple). Une route ancienne garde donc les siens : `entrees({ … }, { code: "FICHE_ENSEIGNANT_INVALIDE", messages: { … } })`. Une route neuve n'en a pas besoin.
- Tant que des écrans lisent encore `error` et `errors[0].message`, la réponse les porte aussi. Ils partent à la dernière étape.

### 4.5 Le passage, sans rien casser

| Mode | Champ inconnu | Nombre envoyé en texte (`"5"`) | Autre écart |
|---|---|---|---|
| `refuser` | 400 | 400 | 400 |
| `observer` | retiré de la copie, et noté | accepté si l'écriture est exacte, et noté | 400 |

Une route **neuve** est toujours en `refuser`. Une route **ancienne** passe d'abord par `observer`, 30 jours au moins après la mise en production, puis par `refuser` quand plus rien n'est noté.

**La note** : méthode, modèle de l'adresse et nom du champ, une seule fois par démarrage du serveur. Un nom de champ vient du client : il n'est écrit que s'il a la forme d'un nom (lettres, chiffres, `_`, 40 au plus), sinon « autre ». Deux cents notes au plus. Ni valeur, ni compte, ni adresse IP.

**Avant de choisir un type sur une route ancienne**, l'auteur de la PR relève trois choses et les écrit dans la PR :

1. ce que lit le contrôleur ou le service : un champ oublié dans la déclaration disparaîtrait ;
2. ce qu'envoient le site **et** le téléphone, versions installées comprises : champs vides, `null`, nombres en texte ;
3. ce qu'ils lisent d'un refus : code et texte.

Un écart attendu s'écrit dans la déclaration (`.ouVide()`, `.ouNul()`), il ne se découvre pas en production. Les tests d'intégration de la route passent avant et après.

**Le cas qui sert de modèle : la fiche de l'enseignant.** Le site et le téléphone envoient tous les champs à chaque fois, avec `""` pour ceux qui sont vidés. Chaque texte y est donc `.facultatif().ouNul().ouVide()`, et le titre, qui se choisit dans une liste, aussi.

### 4.6 Le test de toutes les routes

`backend/tests/habilitations/routes.entrees.test.js`, avec l'aide `parcoursRoutes.js` :

1. une route sans déclaration échoue et se nomme ;
2. l'ordre session, droit, entrées, portée est vérifié ;
3. les routes pas encore passées au module sont dans une **liste figée**. Le test échoue si une route neuve y entre, si une route déjà déclarée y reste, ou si une entrée ne correspond à aucune route. La liste ne peut que rétrécir ;
4. les routes en `observer` ont une date de fin. Passé cette date, le test le rappelle sans échouer : une CI ne doit pas dépendre du jour ;
5. pour chaque déclaration, des refus sont **fabriqués** : champ en trop, mauvais type, liste à la place d'une valeur, trop long, hors bornes, trop d'éléments, et `null` ou vide là où la déclaration ne les admet pas. Sans base ni réseau, donc en quelques secondes.

La liste figée dit « pas encore déclarée ici ». Elle ne dit rien du contrôle que la route fait déjà à sa façon.

## 5. Fichiers créés ou modifiés

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `backend/entrees/types.js` | créé | les types du § 4.2, fonctions pures | 200 |
| `backend/entrees/declarer.js` | créé | les quatre déclarations, contrôles du démarrage | 150 |
| `backend/entrees/refus.js` | créé | réponse et notes du mode `observer` | 80 |
| `backend/routes/entrees/*.js` | créés | les déclarations, un fichier par fichier de routes | 150 chacun |
| `backend/tests/habilitations/routes.entrees.test.js` | créé | § 4.6 | 200 |
| `backend/tests/habilitations/routesDeclarees/entreesEnAttente.js` | créé | la liste figée | données |
| `backend/tests/habilitations/aides/parcoursRoutes.js` | modifié | rend aussi la déclaration d'une route | + 15 |
| `backend/tests/entrees/*.test.js` | créés | types, déclarations, refus | 3 fichiers de 200 |
| `backend/routes/*.js` | modifiés, par étape | une garde de plus par route | — |
| `backend/middleware/validationMiddleware.js` | réduit, puis retiré | — | 0 |
| `docs/api/ERREURS.md` | modifié | le code `ENTREE_INVALIDE` et les règles | — |

## 6. Données et migration

Aucune table, aucune migration, aucune donnée touchée. Une valeur ancienne plus longue que la nouvelle limite reste lisible. Les limites suivent donc la taille des colonnes, et une limite plus courte demande de vérifier d'abord ce qui existe.

## 7. Sécurité, isolation et exigences produit

- **Isolation** : la portée reste vérifiée par `exigerPortee` et par les services. Un numéro bien écrit n'est pas un numéro autorisé.
- **Affichage** : le contrôle ne remplace pas l'échappement. Un texte s'affiche toujours comme du texte.
- **Hors session** : les liens publics, le webhook et OpenID Connect suivent la même règle, en déclaration à part.
- **EP-9** : aucun client installé ne casse (§ 4.5). **EP-14** : aucun réglage n'éteint le contrôle ; le mode est écrit dans le code. **EP-15** : même méthode que la liste des routes publiques. **EP-16** : refus traduits.
- **EP-12**, **EP-13** : sans effet ; rien ne sort de l'installation.

## 7 bis. Ce que disent les études

Public servi d'abord : le supérieur ; le module ne suppose aucun type d'école.

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| M4 | une route ouverte sans connexion | appliquée | même principe : une liste écrite et un test qui échoue sinon |
| M5 | fuite des fiches entre comptes | en partie | les valeurs sont contrôlées avant la portée ; la portée reste la garde contre ce défaut |

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Élève sans téléphone ni ordinateur** | sans objet : aucun écran ne change | — |
| **B. Connexion lente ou coupée** | un envoi gardé hors ligne part parfois des jours après, d'une ancienne version : le mode `observer` l'accepte. En `refuser`, le téléphone garde la saisie et montre le refus, il ne la perd pas | test de l'appel hors ligne avec un champ de trop |
| **C. Ordinateur et projecteur, ou rien dans la salle** | sans objet | — |

Aucun pays supposé : pas de format de téléphone, de devise ni de fuseau écrit dans les types.

## 8. Tests

- **Types** : pour chacun, valeurs acceptées, refusées et aux bornes ; texte avec accents, arabe et emoji (longueur comptée en caractères).
- **Déclaration** : chaque refus au démarrage du § 4.3.
- **Corps réels** : la fiche de l'enseignant, avec le corps que construit `corpsEnvoi` au site et au téléphone. Tous les champs vides, un seul vidé, tous remplis : accepté, et le champ vidé est effacé en base. Un corps réel de ce genre pour chaque route ancienne qui admet le vide.
- **Copie** : un champ inconnu n'arrive jamais au contrôleur, dans les deux modes, `__proto__` et `constructor` compris.
- **Réponse** : elle ne contient jamais la valeur reçue, vérifié avec une valeur reconnaissable ; le journal non plus.
- **Toutes les routes** : § 4.6. Le test est d'abord prouvé sur de petites applications d'essai, comme `routes.declarees.test.js`.
- **Par étape** : les tests d'intégration du module passent sans modification, sauf ceux qui attendaient l'ancien message.
- **Durée** : le temps ajouté par requête est mesuré à l'étape 1 et écrit dans la PR. Repère : moins de 1 ms pour un corps ordinaire.

## 9. Étapes de livraison

Une étape, une PR, une relecture. Les effectifs sont à recompter à chaque étape.

Les étapes sont écrites **dans l'ordre où elles se font**.

| Étape | Contenu | Écritures | Taille |
|---|---|---|---|
| 0 | Ce plan, validé par le chef | — | — |
| 1 | Le module, ses tests, le test de toutes les routes, la liste figée. **Aucune route changée** | 0 | M |
| 2 | Connexion, comptes, étudiants, enseignants, appartenances | 44 | M |
| 4 | Cours, sondages, annonces, bibliothèque, activités, idées | 36 | M |
| 5 | Stages : offres, conventions, suivi, remises, avis, anciens | 27 | M |
| 6 | Séances, reports, imprévus, disponibilités, réservations, examens | 40 | M |
| 7 a et b | Référentiel, calendrier, salles, campus, école, moteur, génération | 73 | deux M |
| 8 | Présences, justificatifs, documents, jeux | 47 | M |
| 3 | Devoirs, passations, quiz, quiz en direct | 24 | M |
| 9 | Évaluations, projets, studio, assistant | 61 | M |
| 10 | Routes montées à part dans `app.js` | 3 | S |
| 11 a, b et c | Les lectures : filtres et pages (278 routes) | 0 | trois M |
| 12 | Passage à `refuser` partout ; retrait de la liste figée, de `validationMiddleware.js` et des anciens champs d'erreur | 0 | M |

- L'étape 1 commence dès la validation : elle ne touche aucune route.
- Aucune des étapes 2 à 11 ne commence avant la fusion des lots en cours sur les mêmes fichiers. L'étape 3 passe après l'étape 8, car plusieurs de ces lots changent les routes des devoirs et des quiz.
- Dès l'étape 1 fusionnée, **toute route neuve utilise le module**. Les PR déjà ouvertes à ce moment entrent dans la liste figée.

## 10. Risques et retour arrière

| Risque | Parade |
|---|---|
| un écran envoie un champ oublié dans la déclaration | `observer` d'abord ; relevé des envois du site et du téléphone dans chaque PR ; tests du module |
| une ancienne application installée reçoit un refus | 30 jours en `observer`, et `refuser` seulement quand plus rien n'est noté |
| un client installé envoie `""` ou `null` pour effacer | relevé du § 4.5 avant de choisir le type ; `.ouVide()` ou `.ouNul()` écrit dans la déclaration ; test avec le corps réel |
| une limite trop courte bloque un vrai usage | limites prises sur les colonnes ; le message dit la limite |
| deux contrôles en parallèle pendant des semaines | l'ancien contrôle d'une route est retiré dans la même PR que sa déclaration |
| conflits avec les autres branches | une étape par module, après les PR ouvertes |
| Express 5 | `req.query` n'y est plus modifiable : la copie est posée à un seul endroit, dans `declarer.js` |

**Retour arrière** : annuler la PR de l'étape. Aucune donnée n'est touchée. Pour une seule route, la remettre en `observer`.

**Vérifié avant d'écrire** : dans Express 4.22.1, une garde de route peut remplacer le chemin, les filtres et le corps, et les gardes suivantes lisent la copie. Essai isolé, hors du dépôt.

## 11. Hors périmètre

La portée et les droits (ADM-01) ; l'affichage des textes ; le contenu des fichiers déposés ; les limites de débit ; le contrôle dans les écrans, qui reste un confort ; la description publique de l'API, que ces déclarations rendront possible plus tard.
