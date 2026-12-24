# QUA-19 · Lecture des cookies : objet sans prototype et décodage tolérant — plan court

<!-- Rôle : plan court d'un durcissement du lecteur de cookies du serveur (QUA-19, tri de CodeQL du 24 déc. 2026). -->

| | |
|---|---|
| Module | [QUA](../../plan/modules/QUA-qualite-docs.md) · durcissement de QUA-19 (sécurité, hors chantier) |
| Branche du plan | `doc/exp-08-plan-intrusion` (équipe 6, nuit du 24 déc.) ; code sur `fix/qua-19-lecture-cookies` |
| Rédigé par | Claude Code (Opus 5.5), équipe 6 Sécurité, le 2026-12-24 |
| **Validé** | **oui, par le chef**, 24 déc. 2026, 14 h 36, dans la session de l'équipe 6 (plan visé tel quel, propositions acceptées) |

## 1. Objet et critère de « terminé »

`backend/middleware/cookieMiddleware.js` (16 lignes) lit l'en-tête `Cookie` dans un objet ordinaire, et décode chaque valeur par `decodeURIComponent` sans garde. CodeQL le signale (`js/remote-property-injection`). Gravité retenue au tri : **basse** (aucun effet hors des requêtes du client qui envoie l'en-tête). Le correctif suit la manière des bibliothèques connues (`cookie` de jshttp) : objet sans prototype, valeur gardée telle quelle si elle ne se décode pas.

**Terminé** quand :
1. `req.cookies` est créé par `Object.create(null)` ;
2. une valeur qui ne se décode pas reste la valeur brute, sans exception ;
3. les noms et les valeurs des cookies de Planner (`__Host-…`, `__Secure-…`) se lisent comme avant ;
4. le test de régression mord (rouge avant, vert après) ; l'alerte CodeQL de la PR est rejetée par le chef comme faux positif, avec sa raison (avenant du 24 déc., § 12), et celle de `main` se ferme à la fusion ;
5. le fichier porte son commentaire de rôle (règle de code du dépôt, absent aujourd'hui).

## 2. Ce qui existe

- Lecteurs : `authMiddleware.js:18-19`, `csrfMiddleware.js:41,53`, `authController.js:407,445`, `presenceRoutes.js:61`, `services/cours/studylib.js:28`. Tous lisent un **nom fixe** (`ACCESS_COOKIE`, `REFRESH_COOKIE`, `CSRF_COOKIE`) : aucun ne parcourt l'objet, aucun n'appelle une méthode de `Object.prototype` dessus.
- Montage : `app.js` (global) et `routes/oidcRoutes.js:27`.
- Aucun test unitaire du lecteur.

## 3. Questions et réponses

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Un même nom présent deux fois : lequel garder ? | Ne rien changer dans ce correctif (le dernier l'emporte aujourd'hui). Les cookies de session portent `__Host-`, qu'un sous-domaine ne peut pas poser | proposition acceptée (chef, 24 déc.) | non |
| 2 | Remplacer le lecteur par la bibliothèque `cookie` ? | Non : aucune dépendance nouvelle pour 16 lignes | proposition acceptée (chef, 24 déc.) | non |

## 4. Solution

```js
// Rôle : lire l'en-tête Cookie dans req.cookies (objet sans prototype, valeurs décodées si possible).
const decoder = (valeur) => {
    try {
        return decodeURIComponent(valeur);
    } catch {
        return valeur;
    }
};

export const parseCookies = (req, _res, next) => {
    req.cookies = Object.create(null);
    const header = req.headers.cookie;
    if (!header) return next();
    for (const item of header.split(";")) {
        const [rawName, ...rawValue] = item.trim().split("=");
        if (!rawName) continue;
        req.cookies[rawName] = decoder(rawValue.join("="));
    }
    return next();
};
```

## 5. Fichiers créés ou modifiés

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `backend/middleware/cookieMiddleware.js` | modifié | lecteur | 25 lignes |
| `backend/tests/middleware/cookieMiddleware.test.js` | créé | régression | 50 lignes |
| `docs/conception/qualite/fix-qua-19-lecture-cookies.md` | créé | ce plan | 80 lignes |

## 6. Données et migration

Aucune.

## 7. Sécurité, isolation et exigences produit

ASVS V1.2 (décodage sûr des entrées) et V15.3 (pas d'affectation dynamique sur un objet à prototype). Aucun changement de droits, d'isolation ni de donnée. Pas d'avis privé : basse, sans effet hors du client qui envoie l'en-tête.

## 8. Tests

`cookieMiddleware.test.js`, sans MySQL :
- un en-tête avec une valeur mal encodée et un cookie ordinaire : `next()` est appelé, le cookie ordinaire est lu (**rouge avant** : exception) ;
- un cookie nommé comme une propriété de `Object.prototype` : propriété propre de `req.cookies`, et `Object.getPrototypeOf(req.cookies) === null` (**rouge avant**) ;
- les trois noms de Planner, valeurs encodées : lus comme avant.

Puis la suite unitaire du serveur, verrou de tests pris.

## 9. Étapes de livraison

1. Visa du chef.
2. `fix/qua-19-lecture-cookies` depuis `origin/main` : le test d'abord (rouge, chiffres notés), puis le correctif, un commit chacun.
3. Relecture du coordinateur, push, PR au titre neutre (« Lecture des cookies : objet sans prototype »).

## 10. Risques et retour arrière

Un code qui appellerait `req.cookies.hasOwnProperty(…)` casserait (objet sans prototype). Aucun appel de ce genre aujourd'hui (§ 2). Retour arrière : annuler le commit.

## 11. Hors périmètre

Les autres alertes vraies du tri (journaux, objet local du studio) : avec B-1 de QUA-19 et en hygiène.

## 12. Avenant du 24 décembre 2026, 18 h 56 (décision du chef)

CodeQL (`js/remote-property-injection`) ne reconnaît pas `Object.create(null)` comme une garde : l'alerte de `main` sur ce lecteur reparaît à la ligne de l'affectation, comme une alerte nouvelle de la PR, au lieu de se fermer. Le code reste celui du § 1 : objet sans prototype, et tous les lecteurs lisent un nom fixe (§ 2). Le chef a choisi de **rejeter l'alerte de la PR comme faux positif**, avec cette raison, plutôt que de changer le code (liste de noms connus ou `Map`, écartées). Le critère 4 est récrit en conséquence ; l'alerte de `main` se ferme quand la PR est fusionnée.
