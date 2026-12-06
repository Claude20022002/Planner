# UIX-12 · DESIGN.md réduit à un renvoi — conception

| | |
|---|---|
| Module | [UIX](../../plan/modules/UIX-interface.md) · hors chantier, décision du chef du 5 décembre 2026 |
| Branche | `feat/uix-12-design` |
| Dossier | `..\travaux-planner\uix-12-design` |
| Rédigé par | agent de Cursor (Grok 4.7), le 2026-12-05 |
| **Validé** | **par l'agent de Cursor le 2026-12-05**, par délégation : fonction S, documentation seule, sans migration, sans enjeu de sécurité, sans donnée de mineur et sans choix de produit. Le fond est déjà tranché par le chef le 5 décembre : `DESIGN.md` devient un renvoi. |

## 1. Objet et critère de « terminé »

`DESIGN.md` (332 lignes à la racine) décrit encore le système « panneau à volets ». L'étude 18, § 12, constate qu'il est périmé et contraire à la charte. Le chef décide de le réduire à un renvoi vers la charte et les règles d'interface, sans nom ni photo d'école.

**Terminé** quand :

- `DESIGN.md` est une page courte qui indique où est la vérité, sans être un second document de style ;
- il ne contient aucun nom d'école, aucun nom de pays, aucune image et aucune couleur écrite en dur ;
- il cite les règles bloquantes par leur numéro, sans les recopier ;
- `README.md` et `docs/README.md` disent « charte et règles d'interface » à la place de « Système visuel » ;
- les conceptions datées gardent leur texte ;
- `node scripts/verifier-neutre.mjs` passe.

`docs/plan/regles-interface.md` n'est pas encore sur `main` : il arrive avec la PR #345. Le lien s'écrit comme s'il y était déjà. La fiche de session le dit.

## 2. Ce qui existe

Lu sur cette branche, créée depuis `origin/main`. `git grep -n "DESIGN.md"` (5 décembre 2026, 21 h 50).

### Ce que `DESIGN.md` contient

Un en-tête de jetons (couleurs, polices, rayons, espaces, composants) puis un guide : « Hall des départs », deux sols (panneau et bureau), palette nommée d'après l'école pilote, Barlow et Barlow Condensed, capitales, cibles de 40 px, rayons de 2 à 6 px, aucune ombre, photos de campus, recettes de composants, et une liste d'obligations et d'interdits. L'une interdit un tableau de bord de cartes de chiffres.

### Ce qui est encore vrai, et où c'est écrit

Ces faits restent vrais dans le produit. Ils ne sont pas recopiés dans le nouveau fichier.

| Fait encore vrai | Où il est écrit aujourd'hui |
|---|---|
| Une seule source de jetons, vérifiée | `shared/charte/` ; `node shared/charte/generer.mjs --verifier` |
| Le site a un thème unique, clair ou sombre, Studio quiz compris | `frontend/src/design-system/themeCharte.js` (UIX-10b) |
| Le mobile a deux thèmes, clair et sombre | `mobile/src/theme.js` (UIX-10d) |
| La vitrine lit des jetons générés, sans mode sombre | `vitrine/src/styles/jetons.css` |
| Les jeux web lisent le thème du site ; les jeux du téléphone lisent le thème mobile ; l'accent est le jeton `jeu` | charte ; pas de feuille de style propre aux jeux (UIX-10e n'est pas faite) |
| Le panneau des départs existe encore ; ses jetons sont dans la charte | section « Panneau des départs » de `shared/charte/README.md` |
| Les couleurs d'état ne servent qu'à des états | règle RI-03, bloquante |
| Le tableau de bord de l'administration existe | UIX-11, faite |

### Ce qui disparaît

Tout le reste du fichier : l'en-tête de jetons, les noms de couleurs, les recettes, les photos, le nom de l'école, la règle des capitales, l'interdiction du tableau de bord, et les règles nommées en anglais. Ce qui en survit est déjà une règle RI ou un jeton : on cite le numéro, on ne recopie pas le texte.

### Qui pointe vers `DESIGN.md`

| Fichier | Lignes | Décision |
|---|---|---|
| `README.md` | 439 | **Changer** : « Système visuel » devient « charte et règles d'interface ». Le lien reste `DESIGN.md`, qui renvoie plus loin. |
| `docs/README.md` | 21 | **Changer**, même libellé. La précision « couleurs, typographie, composants » disparaît : elle promettait un second guide. |
| `docs/plan/modules/UIX-interface.md` | 19 | **Changer**. Ce n'est pas une conception datée : la phrase dit encore que le système visuel est le panneau à volets. Elle indique la charte et les règles. Une ligne UIX-12 est ajoutée (la PR #345 en ajoute une « à faire » : le coordinateur réconcilie). |
| `frontend/src/design-system/components/StateChip.jsx` | 7 | **Changer le commentaire seulement.** Il cite une règle de `DESIGN.md` qui n'existera plus. Le composant ne change pas. |
| `docs/conception/interface/conception-socle-neutre.md` | 9, 21, 87, 276 | **Laisser** : conception datée. |
| `docs/conception/interface/uix-06a-interface.md` | 119, 170 | **Laisser**. |
| `docs/conception/interface/uix-06b-referentiel.md` | 118 | **Laisser**. |
| `docs/conception/moteur-planification/mot-14-marge-activation.md` | 39 | **Laisser**. |
| `docs/conception/qualite/qua-01-readme-produit.md` | 99 | **Laisser**. |
| `docs/plan/missions/uix-06b-equipe.md` | 38 | **Laisser** : mission datée. |
| `docs/sessions/2026-11-11-doc-inventaire-outils-formation.md` | 103 | **Laisser** : fiche datée. |
| `docs/ecole/plan.txt` | 649 | **Laisser** : vision ; ses choix de pile ne s'appliquent pas. |
| `.impeccable/surfaces/frontend-src.md` | 32 | **Laisser** : brief daté du système ancien. Le mot y nomme la pièce de fin de cette passe, pas le guide en vigueur. |

## 3. Questions et réponses

| N° | Question | Proposition | Réponse | Bloque |
|---|---|---|---|---|
| 1 | Réécrire `DESIGN.md` d'après la charte, ou le réduire à un renvoi ? | Le réduire à un renvoi | **Chef, 5 décembre** : un renvoi, sans nom ni photo d'école | non |
| 2 | Qui valide ce plan ? | L'agent, fonction S de documentation seule | **Ce document**, par délégation | non |
| 3 | Que faire des renvois dans les conceptions datées ? | Les laisser | **Mission** : une conception datée garde son texte | non |

## 4. Solution

`DESIGN.md` ne fixe plus rien. Il dit trois choses : où sont les jetons et comment on les vérifie ; où sont les règles RI-01 à RI-59 et la grille du § 9 ; où chaque surface prend son thème.

Les règles bloquantes sont citées par leur numéro, sans leur texte : RI-03, RI-05, RI-07, RI-14, RI-15, RI-16, RI-17, RI-18, RI-19, RI-20, RI-24, RI-27, RI-28, RI-31, RI-32, RI-34, RI-38, RI-41, RI-50, RI-51, RI-52, RI-53, RI-54.

```mermaid
flowchart LR
    D["DESIGN.md<br/>renvoi"] --> C["shared/charte/<br/>jetons et vérification"]
    D --> R["docs/plan/regles-interface.md<br/>RI-01 à RI-59, grille § 9"]
    C --> S["Site : themeCharte.js"]
    C --> M["Mobile : theme.js"]
    C --> V["Vitrine : jetons.css généré"]
    S --> J["Jeux web"]
    M --> T["Jeux du téléphone"]
```

## 5. Fichiers créés ou modifiés

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `docs/conception/interface/uix-12-design.md` | créé | ce plan, commité seul | < 200 lignes |
| `DESIGN.md` | modifié | renvoi court | < 80 lignes |
| `README.md` | modifié | libellé du lien | une cellule |
| `docs/README.md` | modifié | libellé du lien | une cellule |
| `docs/plan/modules/UIX-interface.md` | modifié | phrase du système visuel, ligne UIX-12, critère | trois endroits |
| `frontend/src/design-system/components/StateChip.jsx` | modifié | commentaire : plus de citation d'une règle disparue | une phrase |
| `docs/sessions/2026-12-05-feat-uix-12-design.md` | créé | fiche de session | modèle |

`docs/plan/suivi.md` n'est pas modifié.

## 6. Données et migration

Aucune table, aucune migration.

## 7. Sécurité, isolation et exigences produit

Aucun canal d'isolation. Aucun droit. Aucune donnée de mineur.

EP-2 : un seul endroit pour le style, la charte. EP-18 : le renvoi ne suppose aucun pays. EP-19 : page Markdown courte, sans image. Les autres exigences ne visent pas un guide.

## 7 bis. Ce que disent les études

Le registre `docs/etude-marche/14-reprendre-et-depasser.md` (§ 2 à § 5) ne contient aucune ligne sur ce guide. Le constat est l'étude 18, § 12, sur `origin/doc/etude-planificateurs` (commit `983c03c0`) ; le fichier n'est pas encore sur `main`.

Public : tous. Le document reste neutre pour la suite, quel que soit le niveau d'enseignement.

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| `DESIGN.md` périmé (Barlow, capitales, focus, cibles de 40 px, rayons, aucune ombre, photos et couleurs de l'école) | 18, § 12 | appliquée | le fichier devient un renvoi ; rien de cela n'est recopié |
| Règle des capitales | 18, § 12 | appliquée | elle disparaît ; la casse normale reste celle de la charte |
| Interdit du tableau de bord de chiffres | 18, § 12 | appliquée | l'interdit disparaît ; UIX-11 prime, sans être récrit ici |
| Conflits, confirmations, boutons-icônes, sens de lecture, police arabe, emploi du temps, brouillon, dialogue des violations | 18, § 12 | écartées | autres fonctions (UIX-06d, UIX-03, UIX-04, EDT-09, ADM-02b, MOT-13) |

## 7 ter. EP-18 : tous les contextes

Sans objet : la fonction n'affiche aucun écran et ne fait rien télécharger. Le fichier est un renvoi Markdown, lisible sans appareil particulier et sans réseau une fois le dépôt obtenu.

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Au moins un élève sans téléphone ni ordinateur** | sans objet : aucun écran d'élève | — |
| **B. Connexion lente ou coupée** | sans objet : pas de page servie, pas de média | le fichier ne contient aucune image |
| **C. Ordinateur et projecteur, ou rien dans la salle** | sans objet : documentation du dépôt | — |

Aucun pays supposé : aucune devise, aucun fuseau, aucun férié, aucun format de téléphone ni aucun outil de l'État.

## 8. Tests

`node scripts/verifier-neutre.mjs`. Il ne lit pas `DESIGN.md` : la relecture du fichier tient lieu de contrôle du nom, du pays, de l'image et des couleurs. Aucun test de comportement : le seul code touché est un commentaire.

## 9. Étapes de livraison

1. Ce plan, commité seul.
2. Le renvoi, les deux index, le fichier du module et le commentaire.
3. `node scripts/verifier-neutre.mjs`, fiche de session, rapport. Pas de push.

## 10. Risques et retour arrière

Le lien vers `docs/plan/regles-interface.md` est en avance sur `main` jusqu'à la fusion de la PR #345. Retour arrière : `git revert` de la branche, sans migration.

La ligne UIX-12 du module peut entrer en conflit avec celle de la PR #345. Le coordinateur garde l'état « renvoi écrit » et retire « à faire ».

## 11. Hors périmètre

Réécrire les conceptions datées, `docs/ecole/plan.txt`, le brief `.impeccable`, les écrans, les jetons, UIX-10e, et toute règle recopiée dans `DESIGN.md`.
