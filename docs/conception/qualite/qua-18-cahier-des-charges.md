# QUA-18 · Cahier des charges d'ingénieur de Planner — conception

| | |
|---|---|
| Module | [QUA](../../plan/modules/QUA-qualite-docs.md) · libre, demande du chef du 19 déc. 2026 |
| Branche | `doc/qua-18-cahier-des-charges` |
| Rédigé par | Claude (session de rédaction, VS Code), le 2026-12-19 |
| Taille | L (5 jours bruts) |
| **Validé** | par Claude20022002 le 2026-12-19 (propositions 6, 7 et 8 acceptées) |

## 1. Objet et critère de « terminé »

**Objet.** Un cahier des charges professionnel d'ingénieur, **tenu à jour**, qui présente Planner : contexte, problématique, objectifs, périmètre, besoins, architecture, **besoins matériels et infrastructure mesurés**, exploitation, planning, risques, recette. Il s'adresse à l'équipe et aux agents (référence), et peut être remis à une école ou à son DSI. Il est technique et chiffré, **sans donnée d'une école réelle** (le dépôt est public).

**Critère de « terminé » de la V1.**

1. Les 14 parties du plan (§ 4) sont écrites, chacune avec ses sources citées (fichier du dépôt).
2. Au moins 6 diagrammes (Mermaid, rendus en images) et les images existantes du dépôt réutilisées ; chaque figure a une légende et un renvoi dans le texte.
3. Un script lance la chaîne complète et produit `cahier-des-charges.pdf` sur le poste du chef, **sans rien installer de plus** que ce que les réponses du § 3 retiennent.
4. Le tableau des révisions, le numéro de version et la date sont dans le PDF.
5. Chaque chiffre de la partie 9 porte sa **provenance** (mesuré, réel agrégé, lu dans la configuration, ou « à mesurer »). Aucun chiffre n'est inventé.
6. `scripts/verifier-neutre.mjs` passe ; une vérification locale ne trouve dans `docs/cahier-des-charges/` aucune adresse IP, aucun nom de personne ni d'école réelle, aucune donnée de `donnees-terrain`.
7. Les liens relatifs vers le dépôt sont tous valides (vérifiés par script).

## 2. Ce qui existe

Lu sur `origin/main` (`0f8d8803`) et sur la branche de coordination du 19 déc. :

| Besoin du cahier | Source | Remarque |
|---|---|---|
| Produit, modules, étapes, EP-1 à EP-19 | [docs/plan/README.md](../../plan/README.md), `docs/plan/modules/*.md`, `docs/plan/decisions.md` | 31 modules ; l'ordre « supérieur d'abord » (21 nov.) |
| PRD, parcours, design | `docs/plan/prd-par-role.md`, `docs/plan/app-flow.md`, `docs/plan/design-brief.md` (QUA-16, #482) | base des acteurs et des besoins par rôle |
| Conformité | `docs/plan/conformite.md`, `docs/conformite/` (QUA-17, #485) | loi 09-08, RGPD, ASVS niveau 2 |
| Envois sortants | `docs/envois-sortants.md` (QUA-09) | EP-13 |
| Architecture | `docs/architecture/vue-d-ensemble/` (conteneurs, d'après `docker-compose.yml`), `docs/architecture/*.png` | le reste de `docs/architecture/README.md` date d'octobre (trois tiers) : à ne pas reprendre |
| Serveur | `docs/recette/serveur-2026-11.md` (profil Debian : 4 cœurs, 7,6 Gio, pas de swap, 75 Go) ; `deploy/vps/docker-compose.vps.yml` (limites mémoire par conteneur) ; `DEPLOIEMENT.md` | `docs/SERVER_PROFILE.md`, cité par la fiche, **n'existe pas** : `serveur-2026-11.md` en tient lieu (question 6) |
| Mesures du solveur | `docs/conception/moteur-planification/mesures.md` (MOT-02, MOT-12) ; E6a (`bench/tasks/E6-PROTOCOLE.md`) ; cas réel du 19 déc. dans `decisions.md` (ligne de 2 h 00, chiffres agrégés) | sur la branche de coordination seulement, pas encore sur `main` |
| Sauvegardes, supervision | `deploy/vps/sauvegarder.sh`, `docs/recette/essais-restauration.md`, `essais-supervision.md` | |
| Contexte et problématique | `docs/etude-marche/`, `docs/plans/plan-produit/04-plan-fusionne.md`, `docs/ecole/` (source seulement) | |

Ce qui manque et sera dit « à mesurer » : E6b (en cours le 19 déc., fin vers 19 h 45), l'essai de charge par taille d'école (pas de plan), la mesure EP-10 du collège de 600 élèves, le premier chargement de l'application web (EP-19).

## 3. Questions et réponses

| N° | Question | Proposition | Réponse du chef (19 déc.) | Bloque |
|---|---|---|---|---|
| 1 | Chaîne Markdown → LaTeX → PDF | Docker `pandoc/latex` épinglé | **Pandoc en Docker + XeTeX de MiKTeX du poste** : image `pandoc/core` épinglée pour Markdown → LaTeX, compilation par le `xelatex` de MiKTeX. Mermaid rendu par l'image `mermaid-cli` en Docker. Rien d'installé dans le système. | non |
| 2 | PDF commité ? | non | **Non**, produit seulement, ignoré par git ; un PDF par version marquée est joint à la version publiée | non |
| 3 | Plan type | 14 parties + annexes | **Oui, tel quel** (§ 4) | non |
| 4 | Versions du document | numéro + révisions + marque git | **Oui** : V1, V1.1… ; tableau des révisions en tête ; marque `doc-cdc-vN` posée par le chef | non |
| 5 | Essai de charge | cité « à mesurer », plan à part | **Oui** : le cahier le cite ; le coordinateur ouvre son plan (EXP ou MOT) | non |
| 6 | **Nouvelle** : `docs/SERVER_PROFILE.md` n'existe pas. Je prends `docs/recette/serveur-2026-11.md` et les limites de `docker-compose.vps.yml` comme profil du serveur. | accepter | **Accepté** | non (proposition appliquée) |
| 7 | **Nouvelle** : le cas réel (19 déc.) et E6b ne sont pas sur `main`. Puis-je citer la ligne de 2 h 00 de `decisions.md` depuis la branche de coordination, en chiffres agrégés, avec la provenance « décision du 19 déc. » ? | oui ; si la branche est fusionnée avant mon rendu, le lien pointe sur `main` | **Accepté** | non |
| 8 | **Nouvelle** : nom du projet dans le texte. Le dépôt dit « Planner » ; les anciens documents portent le nom de l'école pilote suivi de « Planning ». | « Planner » partout ; aucun nom d'école, « l'école pilote » au besoin | **Accepté** | non |

## 4. Solution

### 4.1 Principe

Le cahier est un **document dérivé**, pas une deuxième source de vérité : il **renvoie** aux fichiers du dépôt (module, décision, mesure) et ne recopie que ce qu'un lecteur extérieur doit lire d'un seul tenant. Quand un fichier source change, la partie correspondante du cahier cite la date de la source et se corrige à la révision suivante. Chaque partie a un **propriétaire de source** et une **règle de mise à jour** (tableau § 4.3).

### 4.2 Chaîne de production

```mermaid
flowchart LR
    MD["Sources Markdown<br/>docs/cahier-des-charges/*.md"] --> MM["mermaid-cli (Docker)<br/>diagrammes → PDF/SVG"]
    MM --> PD["pandoc/core (Docker, épinglé)<br/>gabarit LaTeX, version, date"]
    IMG["Images du dépôt<br/>docs/architecture, captures"] --> PD
    PD --> TEX["cahier-des-charges.tex"]
    TEX --> XE["xelatex (MiKTeX du poste)<br/>2 passes : table des matières"]
    XE --> PDF["cahier-des-charges.pdf<br/>(ignoré par git)"]
```

Un script `docs/cahier-des-charges/generer.ps1` enchaîne les étapes et s'arrête au premier échec. Un second script, `verifier.mjs`, contrôle les liens, la neutralité (adresses IP, noms) et la présence des sources citées, **avant** la génération.

### 4.3 Les 14 parties, leurs sources et leur règle de mise à jour

| N° | Partie | Contenu | Sources | Mise à jour |
|---|---|---|---|---|
| 1 | Contexte | marché, écoles visées, existant | `etude-marche/`, `plan-produit/04-plan-fusionne.md` | à chaque décision de cible |
| 2 | Problématique | reproches faits aux outils, ce que Planner résout | `etude-marche/01`, `09`, `14` | rare |
| 3 | Objectifs | vision, étapes 0 à 7, EP-1 à EP-19 en tableau | `plan/README.md` §§ 2, 6 | à chaque changement de feuille de route |
| 4 | Périmètre | dans / hors du produit, conditions légales | `plan/README.md`, `decisions.md`, `conformite.md` | idem |
| 5 | Acteurs et rôles | rôles, tâches par rôle, droits | `prd-par-role.md`, `app-flow.md` | à chaque nouveau rôle |
| 6 | Besoins fonctionnels par module | une sous-partie par module : ce qui existe, ce qui reste (état tiré de `modules/*.md`) | `plan/modules/*.md` | à chaque version |
| 7 | Besoins non fonctionnels | sécurité (ASVS 2, isolation), données personnelles, disponibilité, performances, accessibilité, trois langues, EP-18 et EP-19 | `conformite.md`, `conformite/`, `envois-sortants.md`, EP | à chaque version |
| 8 | Architecture | diagrammes de composants, de déploiement, de séquence (connexion, génération d'un emploi du temps par le solveur, envoi d'une notification) | `architecture/vue-d-ensemble/`, `docker-compose.yml`, conceptions | quand `docker-compose.yml` change |
| 9 | **Besoins matériels et infrastructure** | serveur de référence, mémoire par conteneur, cœurs, stockage, sauvegardes, réseau, **dimensionnement par taille d'école**, mesures du solveur, ce qui reste « à mesurer » | `serveur-2026-11.md`, `docker-compose.vps.yml`, `mesures.md`, E6a/E6b, cas réel agrégé | **à chaque mesure nouvelle** |
| 10 | Exploitation et supervision | déploiement, sauvegarde nocturne chiffrée, restauration, supervision, journaux | `DEPLOIEMENT.md`, `deploy/vps/`, `recette/essais-*.md` | à chaque changement du serveur |
| 11 | Planning et jalons | étapes, chantiers ouverts, tailles (estimations avant conception) | `suivi.md`, `plan/README.md` | à chaque version |
| 12 | Risques | tableau probabilité × impact × parade (mémoire sans swap, point unique de défaillance, données de mineurs, dépendance au fournisseur d'IA, solveur à grande échelle…) | `decisions.md`, `conformite.md`, mesures | à chaque version |
| 13 | Critères de recette | définition de « terminé », parcours par rôle, seuils mesurés | `plan/README.md` § 4, `recette/` | à chaque version |
| 14 | Glossaire | termes (chantier, étape, EP, noyau, solveur, établissement…) | `plan/` | à chaque terme nouveau |
| A | Annexes | table des routes d'API, registre des traitements (renvoi), liste des variables d'environnement (sans valeurs), index des sources | dépôt | à chaque version |

### 4.4 La partie 9 : règles de chiffrage

La partie la plus demandée par le chef ; elle suit des règles strictes pour ne rien inventer.

1. **Quatre statuts de provenance**, écrits dans chaque tableau : *mesuré* (banc, date, machine), *réel agrégé* (décision du 19 déc., sans détail d'école), *configuré* (limite lue dans `docker-compose.vps.yml`), *à mesurer* (aucun chiffre).
2. **Serveur de référence** : celui du profil de novembre (4 cœurs, 7,6 Gio, 75 Go, pas de swap, Debian 12). Les marges sont **calculées** (somme des limites des conteneurs contre la mémoire disponible) et le script de vérification refait la somme à partir de `docker-compose.vps.yml`, pour qu'un changement de limite fasse échouer la génération.
3. **Dimensionnement par taille d'école** : un tableau « petite / moyenne / grande » dont chaque cellule est **soit un chiffre mesuré, soit « à mesurer (essai de charge) »**. La V1 ne contient aucune projection sans mesure. Les seuls chiffres de capacité sont ceux du solveur (MOT-02 : 480 et 960 étudiants ; cas réel agrégé ; E6a/E6b quand ils sont lus par le coordinateur).
4. **E6b et essai de charge** : la V1 les cite en tant que mesures en attente, avec la page où elles entreront (révision V1.1). Le plan de l'essai de charge n'est pas écrit ici (réponse 5).
5. Aucune adresse IP, aucun nom d'hôte, aucun nom d'école ; les machines sont dites « serveur de référence », « poste de mesure ».

### 4.5 Diagrammes prévus

| Figure | Type | Source |
|---|---|---|
| Vue d'ensemble d'une installation | image existante (`vue-d-ensemble.png`) | `docs/architecture/` |
| Composants : site, API, solveur, bibliothèque, quiz, Redis, MySQL | Mermaid `flowchart` | `docker-compose.yml` |
| Déploiement : serveur de référence, réseau, sauvegarde hors serveur | Mermaid `flowchart` | `docker-compose.vps.yml`, `sauvegarder.sh` |
| Séquence : connexion et contrôle des droits | Mermaid `sequenceDiagram` | conceptions de la plateforme |
| Séquence : génération d'un emploi du temps (site → API → solveur → publication) | Mermaid `sequenceDiagram` | conception du moteur |
| Séquence : envoi d'une notification et plages de silence | Mermaid `sequenceDiagram` | conception COM |
| Étapes 0 à 7 et chantiers | Mermaid `gantt` sans dates (des étapes, pas des dates) | `plan/README.md` |
| Budget mémoire par conteneur | graphique en barres, tiré du compose par script | `docker-compose.vps.yml` |

Le diagramme d'octobre (trois tiers) n'est **pas** repris.

## 5. Fichiers créés ou modifiés

Tous sous le périmètre de la fiche de mission.

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `docs/cahier-des-charges/README.md` | créé | mode d'emploi : générer, corriger, publier une version | 80 lignes |
| `docs/cahier-des-charges/00-revisions.md` | créé | numéro de version, date, tableau des révisions | 40 lignes |
| `docs/cahier-des-charges/01-contexte.md` … `14-glossaire.md`, `A-annexes.md` | créés | une partie par fichier (300 lignes au plus chacun) | 15 fichiers |
| `docs/cahier-des-charges/figures/*.mmd` | créés | sources Mermaid | 8 fichiers |
| `docs/cahier-des-charges/figures/*.png` | copiés ou générés (ignorés par git s'ils sont générés) | images | |
| `docs/cahier-des-charges/gabarit/cdc.latex`, `cdc.lua` | créés | gabarit pandoc (le gabarit par défaut demande des paquets absents de MiKTeX) et filtre : figures Mermaid, largeur des tableaux, codes longs | 60 et 110 lignes |
| `docs/cahier-des-charges/generer.ps1` | créé | chaîne Docker + xelatex, versions d'images épinglées | 100 lignes |
| `docs/cahier-des-charges/verifier.mjs` | créé | liens, neutralité, somme des limites mémoire | 150 lignes |
| `docs/cahier-des-charges/etat-modules.mjs`, `figures.mjs` | créés | état des modules tiré du suivi ; extraction des diagrammes | 90 et 30 lignes |
| `docs/cahier-des-charges/.gitignore` | créé | ignore le PDF, le `.tex`, les images générées | 5 lignes |
| `docs/conception/qualite/qua-18-cahier-des-charges.md` | créé | ce plan | |
| `docs/plan/modules/QUA-qualite-docs.md` | modifié | ligne de QUA-18 | 1 ligne |
| `docs/sessions/2026-12-19-doc-qua-18-cahier-des-charges.md` | créé | fiche de session et prompt de reprise | |

`verifier.mjs` est un script de documentation, pas du code du produit ; s'il fallait le brancher sur la CI, ce serait une demande au coordinateur (fichiers de CI hors périmètre).

## 6. Données et migration

Aucune table, aucune migration, aucun code du produit.

## 7. Sécurité, isolation et exigences produit

- **Dépôt public** : aucune adresse IP, aucun nom d'hôte, aucun secret, aucun nom de personne ni d'école réelle, aucun fichier de `travaux-planner\donnees-terrain\`. Le cas réel n'entre que par les chiffres agrégés de `decisions.md`.
- **Neutralité** : `scripts/verifier-neutre.mjs` et `verifier.mjs` (liste de motifs : adresses IP, noms propres connus du dossier terrain).
- **Chaîne** : images Docker épinglées par condensat (`@sha256`) relevé à la première génération ; aucun script téléchargé à l'exécution hors images.
- **EP concernées** : EP-13 (le cahier décrit les envois sortants par renvoi, sans les recopier), EP-16 (le document est en français ; les trois langues de l'interface y sont décrites), EP-18 et EP-19 (décrites dans la partie 7).
- Isolation I-1 à I-16 : décrite dans la partie 7 (renvoi à la conception de la plateforme), non modifiée.

## 7 bis. Ce que disent les études

Cette fonction n'ajoute aucune fonction du produit. Elle sert d'abord l'équipe et les agents, puis une école ou son DSI. Le registre des études est [14-reprendre-et-depasser.md](../../etude-marche/14-reprendre-et-depasser.md). Relevé fait : **aucune de ses lignes ne demande un cahier des charges**. Celles qui fixent des exigences du produit sont **décrites** dans le cahier (parties 7 et 13), pas appliquées au document.

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| N1 (EP-19) | poids des pages, premier chargement mesuré | décrite | partie 7 ; mesure du premier chargement « à mesurer » en partie 9 |
| N2, R9 (EP-18) | appel à la main hors ligne | décrite | partie 6 (module MOB) et partie 7 |
| N3, R10 (EP-18) | poids affiché avant téléchargement, reprise | décrite | partie 7 |
| Étude 01 et 09 | reproches faits aux outils, failles des ERP scolaires | reprises | partie 2 (problématique), avec renvoi |

## 7 ter. EP-18 : tous les contextes

Le document est lu sur un écran ou imprimé ; il n'y a ni appareil ni réseau à supposer.

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Élève sans téléphone ni ordinateur** | sans objet : le cahier est un document pour l'équipe et la direction d'une école ; il **décrit** comment Planner sert cet élève (partie 7) | lecture de la partie 7 |
| **B. Connexion lente ou coupée** | un PDF autonome (polices et images intégrées) ; le poids du PDF est écrit dans la révision | taille notée au tableau des révisions |
| **C. Ordinateur et projecteur, ou rien** | A4 portrait, lisible en noir et blanc : les figures n'utilisent pas la couleur seule pour distinguer deux éléments ; imprimable | contrôle visuel d'une page imprimée en niveaux de gris |

Aucun pays supposé dans le texte : monnaie, fuseau et outils de l'État sont ceux « de l'école » ; le Maroc n'apparaît que comme premier marché, daté de la décision.

## 8. Tests

Un document n'a pas de tests unitaires ; il a des **contrôles automatiques** (`verifier.mjs`) et une relecture :

1. tout lien relatif du cahier pointe un fichier existant ;
2. aucun motif d'adresse IP, de secret ni de nom propre interdit ;
3. la somme des limites mémoire du compose est égale à celle écrite en partie 9 (échec sinon) ;
4. chaque tableau de la partie 9 a une colonne « provenance » sans cellule vide ;
5. le PDF se génère de bout en bout sur le poste du chef, deux fois de suite, avec le même résultat (sauf la date) ;
6. relecture du coordinateur avant la PR.

## 9. Étapes de livraison

1. **Conception** (ce document) : commit seul, visa du chef.
2. **Chaîne** : gabarit, `generer.ps1`, `verifier.mjs`, un chapitre d'essai, un PDF de 3 pages qui prouve la chaîne (commit).
3. **Parties 1 à 5** (contexte, problématique, objectifs, périmètre, acteurs) (commit).
4. **Parties 6 et 7** (besoins fonctionnels par module, non fonctionnels) (commit).
5. **Parties 8 et 9** (architecture, infrastructure mesurée) avec les huit figures (commit).
6. **Parties 10 à 14 et annexes** (commit).
7. **PDF de la V1**, contrôle de neutralité et des liens, ligne de QUA-18 dans le fichier du module, fiche de session (commit). Le coordinateur relit, le chef pousse.

Révisions suivantes (hors de cette session) : V1.1 avec E6b ; V1.2 avec l'essai de charge ; puis à chaque décision qui change la cible ou l'architecture.

## 10. Risques et retour arrière

| Risque | Parade |
|---|---|
| Le document se périme | règle de mise à jour par partie (§ 4.3) ; chaque partie cite la date de sa source ; tableau des révisions |
| Un chiffre erroné ou inventé | quatre statuts de provenance ; « à mesurer » plutôt qu'une estimation ; somme mémoire vérifiée par script |
| Fuite d'un nom ou d'une adresse dans un dépôt public | `verifier.mjs` avant toute génération ; relecture du coordinateur |
| La chaîne Docker ou MiKTeX ne marche pas sur le poste (paquets LaTeX manquants, Docker arrêté) | étape 2 de la livraison prouve la chaîne **avant** d'écrire le texte ; sinon retour au chef avec les options |
| Le texte recopie les fichiers sources et diverge | le cahier renvoie, il ne recopie que ce qu'un lecteur extérieur doit lire d'un seul tenant |
| E6b ou le cas réel changent un chiffre | ils entrent en V1.1 ; la V1 les dit « en cours » avec leur date |

**Retour arrière** : la branche ne touche que `docs/` ; un revert la supprime.

## 11. Hors périmètre

- le **plan et l'exécution de l'essai de charge** (le coordinateur ouvre son plan, EXP ou MOT) ;
- toute modification de code, de CI, de `suivi.md`, de `decisions.md`, de fichier de configuration ou de serveur ;
- la publication du PDF (le chef pose la marque et le joint à la version) ;
- les fichiers de `donnees-terrain\` ;
- une version en anglais ou en arabe ;
- une version à destination commerciale (pas de prix : ils sont gelés avec la vente).

## Écarts constatés à la réalisation (19 déc.)

Aucun ne change le périmètre ni une décision du chef.

1. **Gabarit** : `cdc.latex` et `cdc.lua` à la place de `cdc.tex`. Le gabarit par défaut de pandoc charge `footnote`, `bookmark` et d'autres paquets que le MiKTeX du poste n'a pas, et son miroir de paquets est injoignable : le gabarit maison ne charge que des paquets présents.
2. **Diagrammes** : rendus en **PNG à l'échelle 3** et non en SVG ou PDF : le PDF « ajusté » de Mermaid sortait déformé.
3. **Ajouts** : `etat-modules.mjs` (tableau de la partie 6 produit à partir du suivi, pour qu'il se tienne à jour) et `figures.mjs`.
4. **Annexes** : la table des routes d'API prévue n'est pas écrite en V1 (liste en annexe B des variables d'environnement à la place) ; elle viendra en V1.1.
5. **Liens du § 2** corrigés : le PRD, l'app flow, le design brief et la conformité sont sous `docs/plan/`.

## Révision 1.1 (20 déc.) : E6b et table des routes

Le verdict d'E6b est lu par le coordinateur le 20 déc. (16 h 26) ; le chef rouvre la session QUA-18 le même jour. La révision 1.1 suit le § 9 (« V1.1 avec E6b ») et l'écart 4 (table des routes).

| N° | Question | Proposition | Réponse du chef (20 déc., vers 17 h 15, outil de questions) |
|---|---|---|---|
| 9 | La 1.0 n'est pas publiée et E6b est lu : quel numéro ? | 1.1, seule publiée | **Oui** : le tableau des révisions garde 1.0 (19 déc.) et 1.1 (E6b) ; le chef ne pose que la marque `doc-cdc-V1.1` et ne joint que ce PDF |
| 10 | Table des routes d'API : 602 routes dans 72 fichiers. Quelle forme ? | un résumé par préfixe, produit par script | **Oui** : une ligne par fichier de routes (préfixe, nombre de routes par verbe, rôle), produite par `routes-api.mjs` à chaque génération, comme l'état des modules ; le détail reste dans `backend/routes/` |

Contenu de la 1.1 :

1. **Partie 9** : résultats d'E6b (serveur de référence, 19 déc.), avec la provenance « mesuré » ; la contre-mesure demandée par le chef le 20 déc. (graines 301 à 303 et ITC-2007) et la bascule du noyau restent « à mesurer » et « décision du chef ». E6b ne remplit pas le tableau par taille d'école : la taille des scénarios synthétiques n'est pas écrite sur `main`, elle n'est donc pas reprise.
2. **Parties 12 et 13** : risques R8 et R14, ligne de recette du solveur.
3. **Annexe D** : `routes-api.md`, produit par `routes-api.mjs`. Le rôle de chaque ligne est celui du commentaire de tête du fichier de routes (lu dans le code, pas réécrit) ; le préfixe vient de ce commentaire, ou de la constante de montage exportée par le fichier.
4. `verifier.mjs` contrôle aussi les deux tableaux produits (`etat-modules.md`, `routes-api.md`).

Écarts constatés à la réalisation de la 1.1 (20 déc.) :

5. **Annexe D en quatre colonnes** (préfixe, nombre de routes, routes par verbe, rôle suivi du nom du fichier) au lieu d'une colonne par verbe et d'une colonne « fichier » : à neuf colonnes, le tableau débordait en A4 portrait. Le compte par verbe est gardé (« 3 GET, 2 POST »).
6. **Filtre `cdc.lua`** : dans un tableau, tout code en ligne devient sécable (après « / », « - », « _ », « . », « : » et entre une minuscule et une majuscule), en petit caractère, quelle que soit sa longueur. Hors des tableaux, rien ne change (seuil de 24 caractères gardé). Les autres tableaux ont été relus à l'image.
7. **Compte des routes** : 614 routes montées dans 71 fichiers sur 72 (un fichier non monté, l'historique des affectations, désactivé dans `app.js`). Le chiffre de 602 posé dans la question 10 était un premier comptage à la main, qui ne voyait pas les routes déclarées par une fonction d'aide ; le script les compte, et un `grep` indépendant redonne 614.

## Révision 1.2 (20 déc., soir) : machine de mesure du solveur

Ajout demandé par le chef le 20 déc. au soir. Partie 9, section « Machine de mesure (banc) », marquée « décidé » (chef, 20 déc., 22 h 54) : budget fixe de 60 s par calcul (un processeur plus rapide n'abrège pas une campagne, seul le nombre de calculs simultanés l'abrège) ; durées d'E6c (840 calculs, environ 14 h 30) et du cas réel CX-33 (540, environ 9 h 20) sur le serveur de référence, un calcul à la fois ; un calcul par cœur réservé dès la prochaine campagne ; machine dédiée visée (8 cœurs physiques dédiés, 16 si possible ; 16 à 32 Go ; aucune carte graphique, QJE-07 écartant pour l'instant un modèle d'IA hébergé) ; une campagne entière sur une même machine, sur des cœurs dédiés et non partagés.

| N° | Question | Proposition | Réponse du chef (20 déc. au soir) |
|---|---|---|---|
| 11 | La 1.1 n'est pas publiée : la ligne de la machine de mesure ouvre-t-elle une 1.2 ? | 1.2, seule publiée | **Oui** : version courante 1.2, marque `doc-cdc-V1.2` ; ni la 1.0 ni la 1.1 ne sont publiées |

Le tableau des provenances de la partie 9 gagne la valeur « décidé » : choix daté du chef, règle ou cible, pas une mesure.

Corrections après la relecture de l'agent de Cursor (21 déc., transmise par le coordinateur) :

8. Les durées d'E6c et de CX-33 sont des estimations du coordinateur (840 et 540 calculs de 60 s au plus, plus la préparation) : provenance « calculé », pas « décidé ». La mémoire visée reste « 16 à 32 Go », sans la règle de calcul, absente de la décision du chef dans `decisions.md`.
9. Mesures de MOT-02 : seule la version après #182 est gardée, version écrite dans la provenance (les plages d'avant mêlaient les deux versions).
10. Partie 1 : 96 fichiers de migration numérotés (dernier : 0124), et non 99 entrées ; le dernier numéro réservé est lu dans le `suivi.md` du coordinateur.
11. La liste des provenances du `README.md` du cahier a les six valeurs ; le module QUA reçoit le critère de « terminé » de QUA-18.
