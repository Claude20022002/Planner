# MOT-14 · R14 · Construction avec paquets `EN_MEME_TEMPS` durs (réserve 2 d'E1) — conception

| | |
|---|---|
| Module | [MOT](../../plan/modules/MOT-moteur.md) · chantier MOT ouvert le 2026-11-15 |
| Branche | `fix/mot-14-r14-paquets-durs`, depuis `origin/main` **après la fusion de CX-25** (le noyau dans `solver/`) |
| Rédigé par | Claude Code (Opus 5.5), Claude n° 1, le 2026-12-05, d'après [R14](../../recherche/R14-construction-paquets.md) révisée après relecture contradictoire |
| **Validé** | en attente (chef : algorithme du noyau, Q52) |

Plan court. Le diagnostic, les options écartées et les mesures sont dans R14 ; ce plan ne garde que ce qui se code. Mesure du prototype (hors dépôt, 5 graines) : à 40 paquets, `723961c7` échoue sur les 5 graines, O1 + O2 réussit sur les 5 en 817 coups médians (541 sans paquet) ; à 115 paires et à 2000 leçons (307 paires), O1 + O2 réussit sur les 5 graines, là où `723961c7` et O2 + O3 échouent toutes.

## 1. Objet et critère de « terminé »

À 40 paquets `EN_MEME_TEMPS` durs, la construction ne finit plus : 0,96 expulsion par coup, 307 redémarrages en 120 s (R14 § 1). Corriger la construction **sans changer le chemin sans paquet**.

C'est terminé quand :
- les épreuves 1 à 7 de R14 § 5 passent (statut `feasible` vérifié par le vérificateur, 5 graines du solveur) ;
- la trajectoire est identique à celle d'avant (même empreinte) sans paquet, et avec des paquets qui contiennent une épinglée ;
- le débit sans paquet reste au moins à 95 % de l'actuel (médiane sur 15 paires alternées, critère de CX-24) ;
- `mvn test` de `solver/` est vert, ainsi que les épreuves du partiel (CX-21, CX-21b).

## 2. Ce qui existe

Lu à `723961c7` (sources reprises telles quelles par CX-25). La phase 1 de l'expulsion ignore le paquet (`Construction.java:179-193`), puis `appliquer` échoue (C3). La phase 2 expulse tous les membres du paquet, même au bon instant (`Conflits.java:76`, C4). La faute de construction d'un paquet sans épinglée est `excesAttentes` (`PaquetActif.java:81-107`). `Construction.java` fait 264 lignes : le nouveau code va dans deux classes à part.

## 3. Questions et réponses

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| Q52 | Quel lot ? | **O1 + O2** sur une **règle commune R** (R14 § 4) ; **sans O3**, qui n'apporte rien de mesurable (R14 § 5) ; paquets avec épinglée laissés tels quels (garde, Q57) | | oui |
| Q53 | Plafonds des épreuves | 5, 20 et 40 paquets : médiane ≤ 1 s, pire ≤ 5 s ; 115 paires : ≤ 30 s ; privé 2000 (307 paires) : réussite sur les 5 graines sous le plafond de 120 s, les 30 s visés passant au lot suivant (Q58) ; aucun échec d'`appliquer` dû au paquet. Le seuil « expulsions par coup ≤ 0,5 » est retiré (0,53 en médiane à 40 paquets, alors que tout réussit) | | oui |
| Q56 | Compteurs | Sous `--stats`, sur la sortie d'erreur | | non |
| Q57 | Paquets avec une épinglée | Garde (comportement actuel) dans ce lot ; R étendue à `HeritagePaquet` plus tard, si une mesure le demande | | non |
| Q58 | Brassage restant à 307 paires (0,95 expulsion par coup, jusqu'à 194 000 coups contre 1 300 sans paquet) | Recherche à part, après ce lot : ordre (O5), prix d'un partenaire, O4 | | non |

## 4. Solution

**R** (`PaquetsDurs.ajouter`) : pour un paquet `SIMULTANE` dur sans épinglée, R simule les compteurs de `PaquetActif` avec la leçon posée à l'instant τ (`grille.temps`). Tant que la faute de construction du paquet reste positive, R retire, parmi les membres libres placés hors de τ, celui qui la fait le plus baisser, le premier à égalité. Si aucun retrait seul ne la fait baisser, R retire tout un instant. Elle ne retire jamais un membre à τ ni une épinglée, et ne tire aucun hasard. La faute du paquet est nulle quand R s'arrête (démontré, R14 § 4).
- **O1** (phase 1) : R s'ajoute aux conflits de ressources de chaque créneau, et le prix en tient compte.
- **O2** (phase 2) : R remplace `ajouterPaquet` pour ces paquets.
- O3 (pose liée) n'est pas dans ce lot : mesurée sans gain (R14 § 5).

```mermaid
sequenceDiagram
    participant C as Construction
    participant X as Conflits
    participant R as PaquetsDurs
    C->>X: ressources(l, p)
    X->>R: ajouter(paquet, l, p) [O1, si l est membre]
    R-->>X: membres à retirer (marqués)
    C->>C: appliquer : retirer, poserSiDurNul(l)
    C->>X: jour(l, p) [phase 2, rare : O2]
    X->>R: ajouter(paquet, l, p)
```

## 5. Fichiers créés ou modifiés

Dossier `solver/src/main/java/ma/hestim/solver/noyau/` (après CX-25).

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `PaquetsDurs.java` | créé | règle R, garde des épinglées | ≤ 170 lignes |
| `Conflits.java` | modifié | O2 dans `jour`, `paquets(l, p)` pour O1 | 126 → ~145 |
| `Construction.java` | modifié | appel de O1, compteurs `--stats` | 264 → ≤ 280 |
| `solver/src/test/java/…/noyau/PaquetsDursTest.java` | créé | petits cas 1 à 6 de R14 § 5 | ≤ 200 |
| épreuves 1 à 3 et 5 | au banc (`bench/`), mesure hors CI | graines, plafonds, mutants | — |

## 6. Données et migration

Aucune. Ni le contrat du solveur, ni le schéma, ni le format N1 ne changent.

## 7. Sécurité, isolation et exigences produit

Sans objet : un calcul interne du noyau, sans donnée de personne, sans droit, sans réseau. Le noyau n'est pas activé en production (décision de la nuit du 5 déc.).

## 7 bis. Ce que disent les études

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| IFS | [1] § 3 et § 5.1 (BIBLIO) | appliquée | une valeur coûte les variables qu'elle met en conflit, contraintes de groupe comprises ; R14 § 4 |
| C8 | R14 | écartée de ce lot | le recuit ne déplace presque pas les paires : réserve distincte, Q55 (O4) |

Public d'abord servi : le supérieur (étape 3), où les cours en parallèle (TD, langues) font des paquets `EN_MEME_TEMPS`.

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| A, B, C | sans objet : calcul sur le serveur, sans écran ni appareil de l'élève | — |

## 8. Tests

1. `PaquetsDursTest`, les petits cas de R14 § 5 : côtés à deux leçons, `cotes=3`, deux épinglées opposées, deux libres à la même heure, simple et double au même début, deux créneaux de même début.
2. Mutants M1 à M4 (R14 § 5), chacun tué par un petit cas.
3. Épreuves 1 à 3 au banc, sur 5 graines, avec les plafonds de Q53. Empreintes identiques sans paquet et avec la garde.
4. Recette par le coordinateur : empreintes, banc, `mvn test`.
