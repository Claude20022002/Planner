# QUA-19 · Portées des droits réservés à l'école — plan court

<!-- Rôle : plan court d'un durcissement des habilitations (ADM-01) trouvé pendant la relecture de sécurité
     de la nuit du 24 déc. 2026 : `porteesDuDroit` doit tenir compte du suffixe « :ecole ». -->

| | |
|---|---|
| Module | [ADM](../../plan/modules/ADM-administration.md) · durcissement de QUA-19 (hors chantier : sécurité) |
| Branche du plan | `doc/exp-08-plan-intrusion` (équipe 6, nuit du 24 déc.) ; code sur `fix/qua-19-portees-ecole` |
| Rédigé par | Claude Code (Opus 5.5), équipe 6 Sécurité, le 2026-12-24 vers 1 h 30 |
| **Validé** | **oui, par le chef**, 24 déc. 2026, 14 h 36, dans la session de l'équipe 6 (plan visé tel quel, propositions acceptées) |

## 1. Objet et critère de « terminé »

La matrice des droits (`backend/services/habilitations/matrice.js`) écrit `resp_planification:ecole` pour dire « le rôle 9, **dans sa portée école seulement** ». `aDroit` et `droitSansPortee` respectent ce suffixe. `porteesDuDroit` ne le respecte pas : il retire le suffixe et rend **toutes** les portées du rôle. Ainsi `objetDansPortee(user, couples, "planning.forcer")` répond « oui » pour un planificateur limité à une filière, sur un objet de sa filière, alors que la matrice lui refuse ce droit.

Aujourd'hui, aucun appel de `main` ne s'en sert sans `exigerDroit` ou `aDroit` d'abord : tous les appels ont été relus le 24 déc. (`objetDansPortee`, `conditionPortee`, `porteesDuDroit`, `exigerPortee` : 21 appels sur `main`, plus ceux d'E3a). Le défaut ne s'ouvre que si un nouvel appel oublie `aDroit`. Le correctif ferme ce piège au niveau de la fonction.

**Terminé** quand :
1. pour une entrée `role:ecole`, `porteesDuDroit` ne rend que les portées `ecole` de ce rôle, et `objetDansPortee` comme `conditionPortee` en héritent ;
2. une entrée nue (`resp_planification`) garde toutes les portées du rôle, et rien d'autre ne change ;
3. le test de régression mord : rouge sur le code d'avant, vert après ;
4. les suites `backend/tests/habilitations/` et la suite unitaire du serveur restent vertes.

## 2. Ce qui existe

| Fichier | Ce qu'il fait |
|---|---|
| `matrice.js:183-195` | `roleDeLEntree` retire le suffixe ; `entreesRemplies` exige la portée école pour une entrée `:ecole` |
| `matrice.js:217-223` | `porteesDuDroit` : rôles à portée qui donnent le droit, suffixe retiré, **toutes** leurs portées |
| `portee.js:69-72`, `:95-106` | `objetDansPortee`, `conditionPortee` : lisent `porteesDuDroit` |
| `tests/habilitations/matrice.test.js:150-168` | « une entrée réservée à la portée école compte aussi » : vérifié seulement pour un compte qui **a** la portée école |

## 3. Questions et réponses

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Un même droit a-t-il, pour un même rôle, une entrée nue et une entrée `:ecole` ? | Aucun aujourd'hui. Si cela arrive, l'entrée nue l'emporte (toutes les portées) : c'est la plus large, et elle est écrite exprès | proposition acceptée (chef, 24 déc.) | non |
| 2 | Faut-il aussi un test de la matrice qui interdit un nouvel appel à `objetDansPortee` sans `aDroit` ? | Non : après ce correctif, l'oubli ne donne plus rien de plus que la matrice | proposition acceptée (chef, 24 déc.) | non |
| 3 | Ordre avec E3a (`lots.js`, qui fait déjà `aDroit` avant la portée) | Indépendant ; le contrôle d'E3a reste (deux verrous valent mieux qu'un) | proposition acceptée (chef, 24 déc.) | non |

## 4. Solution

Dans `porteesDuDroit`, pour chaque rôle à portée du compte qui porte le droit :
- si **une** de ses entrées est nue, rendre toutes ses portées (comportement actuel) ;
- sinon (seulement `role:ecole`), rendre ses seules portées de type `ecole`.

```js
export const porteesDuDroit = (user, droit) => {
    const roles = codesRoles(user);
    const entrees = definition(droit).roles;
    return [...new Set(entrees.map(roleDeLEntree))]
        .filter((role) => ROLES_A_PORTEE.includes(role) && roles.includes(role))
        .flatMap((role) => {
            const nue = entrees.includes(role);
            return porteesDe(user, role).filter((p) => nue || p.type === "ecole");
        });
};
```

## 5. Fichiers créés ou modifiés

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `backend/services/habilitations/matrice.js` | modifié | `porteesDuDroit` | + 4 lignes (228 → 232) |
| `backend/tests/habilitations/matrice.test.js` | modifié | test de régression | + 12 lignes |
| `docs/conception/administration/fix-qua-19-portees-ecole.md` | créé | ce plan | 90 lignes |

## 6. Données et migration

Aucune.

## 7. Sécurité, isolation et exigences produit

Durcissement du contrôle d'accès (ASVS V8.2, autorisation au niveau des fonctions et des données). La sécurité ne baisse nulle part : une portée en moins, jamais en plus. Aucun effet sur l'isolation entre écoles (une portée est toujours lue dans la base de l'école courante). Aucune donnée d'élève. Pas d'avis privé : aucun défaut exploitable sur `main`.

## 8. Tests

- `matrice.test.js`, nouveau test : un planificateur limité à la filière 4 → `porteesDuDroit(…, "planning.forcer")` vaut `[]` et `objetDansPortee(…, [{ id_filiere: 4 }], "planning.forcer")` vaut `false` (**rouge avant**) ; le même compte garde `[{ type: "filiere", id_filiere: 4 }]` pour `planning.ecrire` ; un planificateur à portée école garde sa portée pour `planning.forcer` (test existant).
- Puis `npx jest tests/habilitations` et la suite unitaire du serveur, verrou de tests pris.

## 9. Étapes de livraison

1. Visa du chef sur ce plan.
2. `fix/qua-19-portees-ecole` depuis `origin/main` : le test d'abord (rouge, chiffres notés), puis le correctif (vert), un commit chacun.
3. Relecture du coordinateur, push, PR au titre neutre (« Portées des droits réservés à l'école »).

## 10. Risques et retour arrière

Un écran qui lirait, par `conditionPortee`, une liste sous un droit `:ecole` pour un compte à portée étroite recevrait une liste vide. Aucun appel de ce genre aujourd'hui (relevé du 24 déc.). Retour arrière : annuler le commit.

## 11. Hors périmètre

La question de la lecture du studio par l'intervenant (`planning.lire` sans portée) : posée au chef à part, au bilan du matin.
