# MOT-14 · Marge de capacité : activation, valeurs et écrans — conception

| | |
|---|---|
| Module | [MOT](../../plan/modules/MOT-moteur.md) et [EDT](../../plan/modules/EDT-emploi-du-temps.md) · programme MOT-14, étape 5 |
| Branche | `feat/mot-14-marge-activation`, base `4c39985d` |
| Taille | **M** · migration : aucune proposée (question 9) |
| Rédigé par | Agent de Cursor (Grok 4.7), le 2026-12-04 |
| **Validé** | visé par le chef le 4 déc. (les douze propositions ; question 8 corrigée : le plafond vaut aussi pour les réservations et les examens) |

Plan parent visé : [mot-14-marge-deploiement.md](mot-14-marge-deploiement.md). Le chef a visé ce plan le 4 décembre 2026.

## 1. Objet et critère de « terminé »

L'étape 4 est recettée : la marge inactive laisse le produit comme aujourd'hui, et le vrai solveur place dans la marge quand les tests l'activent. L'étape 5 rend cette activation possible pour l'école.

**Terminé quand** : un administrateur active la marge dans « Configuration », après la confirmation de la question 4, et les valeurs par type prennent effet à une date ; la fiche salle et l'import enregistrent `marge_places` et `capacite_max` ; un dépassement dans la marge se lit (places, pourcentage) à la saisie et dans le rapport ; aucune séance, aucune réservation et aucun examen n'est enregistré au-delà de `capacite_max`, même forcé ; désactiver ramène au comportement d'aujourd'hui. Les parcours Playwright sont ceux du coordinateur.

## 2. Ce qui existe (lu sur `4c39985d`)

| Objet | Où | Aujourd'hui |
|---|---|---|
| Lecteur | `capaciteSalle.js:4` | `active` vaut faux par défaut ; les appelants du produit ne le passent pas |
| Formule | `capaciteSalle.js:17` et `:31` | `limite = min(capacité + marge, capacite_max)` ; plafond envoyé même sans marge |
| Catalogue | `06-salles.json`, groupe `SAL.CAPACITE` | `MARGE_PCT` et `MARGE_PLACES`, `modifiable: non`, donc refusées à l'écriture |
| Écriture MP-1 | `ecriture.js:43`, `versions.js` | version datée, auteur, aperçu ; `moteurValeursRoutes` exige l'administrateur |
| Journal | `historique.js:18` et `:99` | l'onglet Historique nomme l'auteur et la date ; le journal de sécurité garde la clé, pas la valeur |
| Réglages | `reglagesEcole.js:20`, `OngletReglages.jsx` | cinq nombres ; une structure par type n'a pas de champ |
| Fiche et import | `SalleDialog.jsx`, `salleController.js:13` et `:188` | `marge_places` et `capacite_max` sont ignorés (`margeCapacite.test.js`) |
| Saisie | `affectationRules.js:254` | au-delà de la limite : bloquant `capacite` ; dans la marge : avertissement `marge_capacite` (places, %) |
| Forçage séance | `seances.js:65`, `reportDecision.js:27` | l'administrateur enregistre quand même, avec une justification |
| Écran de saisie | `Affectations.jsx:133` | le succès ne montre que le nombre d'avertissements, pas leur phrase |
| Déploiement | `deploiement.js:134` | une violation bloquante saute la séance ; pas de forçage |
| Rapport | `rapport.js:88`, `RapportGeneration.jsx:79` | `a_corriger` dit déjà le module, la date, la salle, les places et le pourcentage |
| Solveur | `Salle.java:61`, `ContraintesEmploiDuTemps.java:125` | au-delà de la limite (plafond compris) : contrainte dure |
| Assistant, imprévus, recherche | `assistant.js:93`, `imprevus.js:138`, `emploiDuTempsController.js:441` | ils ne proposent qu'une salle admise |
| Réservations | `reservations.js:88`, `assistant.js:175` | capacité nominale ou d'examen ; le forçage administrateur existe ; `capacite_max` n'est pas lu |
| Types | `referentiel.js:6` | huit libellés ; pas de type « atelier » |
| Écran | `DESIGN.md`, `PRODUCT.md` | administration sur ordinateur ; libellés, cibles de 40 px, liste sous 700 px |

Déjà tranché par le plan parent (3 et 4 décembre) : valeurs MP-1 par type, exception de salle, marge inactive tant que l'école ne l'active pas, confirmation que la capacité saisie n'est pas la limite de sécurité, avertissement dans la marge, blocage au-delà, réservations sans marge, rapport, TD comme le cours, réunion à 0, cours +10 % et 5 places, amphi +10 %, labo, informatique et atelier à 0 %. `null` en places : le pourcentage agit seul (amphi). Type absent : 0. Droits : administrateur. Retour : marge à 0.

## 3. Questions et réponses

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Où vit l'activation ? | Booléen daté `SAL.CAPACITE.MARGE_ACTIVE`, portée établissement, `modifiable: etablissement`. Absent ou faux : `lireMargeSalle` ne lit pas les barèmes. Écarté : une colonne d'établissement, un interrupteur hors des versions, une variable d'environnement. | proposition | sécurité |
| 2 | Phrase exacte de la confirmation ? | « Je confirme que le nombre de places de chaque salle est celui du cours, et non une limite de sécurité. Si une salle a un plafond de sécurité, je le saisis à part : Planner ne le dépassera pas. » La case non cochée refuse l'application. | proposition | sécurité, produit |
| 3 | Quelle trace (qui, quand) ? | La version appliquée : auteur, date d'effet, horodatage, visibles dans Historique. La phrase reste à l'écran, elle n'entre pas dans le journal de sécurité (il ne garde pas les valeurs). Écarté : une table de signatures. | proposition | sécurité |
| 4 | Quand redemander la case ? | Seulement quand on passe de inactif à actif, y compris une réactivation. Un changement de barème déjà actif ne la redemande pas. | proposition | produit |
| 5 | Comment poser les défauts sur les huit types ? | Cours et TD : 10 % et 5 places. Amphi : 10 % et `null` places. Les quatre labos et la réunion : 0 % et 0 place. Pas de type Atelier : un type ajouté plus tard et absent du barème vaut 0. L'écran préremplit ; rien n'est écrit avant l'application par l'administrateur, à la date d'effet du brouillon. Écarté : une migration ou le jeu d'essai qui écrirait ces nombres, et un type Atelier créé ici. | proposition | valeurs |
| 6 | Bornes des nombres ? | Pourcentage entier de 0 à 100. Places du type : entier ≥ 0, ou `null`. `marge_places` de la salle : entier ≥ 0, ou vide. `capacite_max` : entier ≥ 1, ou vide ; il peut être sous la capacité. Écarté : aucune borne. | proposition | saisie |
| 7 | Le forçage peut-il dépasser `capacite_max` ? | Non. Une violation `capacite` dont l'effectif dépasse `capacite_max` porte `forceable: false` ; `enregistrerSeance` et `verifierPlace` refusent malgré l'administrateur et la justification. Entre la marge et le plafond, le forçage justifié reste (question 5 du parent, EP-14). Sans plafond, le forçage d'un dépassement reste celui d'aujourd'hui. Écarté : interdire tout forçage de capacité ; laisser forcer au-delà du plafond. | proposition | sécurité |
| 8 | Le plafond couvre-t-il réservations et examens ? | Non dans cette étape : le plan parent les laisse hors marge. Ils comparent encore à la capacité nominale ou d'examen, et l'administrateur peut forcer. | **Non** à la proposition : `capacite_max` vaut aussi pour les réservations et les examens (4 déc.). La marge, elle, ne s'y applique pas. Au-delà du plafond, le forçage est refusé, comme à la question 7. | sécurité |
| 9 | Faut-il une migration ? | Non. Les deux colonnes sont déjà là (0100). Le booléen et les barèmes sont des valeurs MP-1. Aucun numéro demandé. | proposition | données |
| 10 | Colonnes absentes à l'import ? | Absentes : on ne touche pas la valeur déjà en base. Cellule vide : `null`. Valeur illégale : l'import entier est refusé. Écarté : remettre à `null` dès que la colonne manque (un ancien fichier effacerait les plafonds). | proposition | import |
| 11 | Aides des deux champs ? | Places en plus : « Places en plus pour cette salle seule. Vide : on suit le type. Zéro : aucune place en plus. » Plafond : « Plafond à ne jamais dépasser, même en forçant. Vide : pas de plafond. Il peut être plus bas que la capacité du cours. » Les deux champs sont toujours là : le plafond agit déjà sans marge. | proposition | produit |
| 12 | Comment montrer l'avertissement de la question 5 ? | Le succès de la saisie reprend la phrase du serveur (salle, places, pourcentage), pas seulement le compte. Le rapport de génération garde la liste `a_corriger`, déjà au bon texte. Écarté : une deuxième fenêtre, qui ressemblerait à un refus. | proposition | écran |

Choix d'écran retenu, réversible : la section « Marge de capacité » est dans l'onglet Réglages, sous son propre titre, et passe par le même brouillon, le même aperçu et la même version que les cinq réglages. Écarté : un quatrième onglet, ou une page seulement sous les salles (la question 1 du parent place les valeurs dans Configuration).

## 4. Solution

```mermaid
sequenceDiagram
    participant Admin
    participant Ecran as Configuration
    participant Version as Version MP-1
    participant Lecteur as lireMargeSalle
    Admin->>Ecran: barème par type et case cochée
    Ecran->>Version: applique, date d'effet, auteur
    Note over Version: MARGE_ACTIVE, MARGE_PCT, MARGE_PLACES
    Lecteur->>Version: lit à la date de la séance
    Lecteur-->>Lecteur: inactive si la valeur manque ou vaut faux
```

`MARGE_PCT` et `MARGE_PLACES` passent à `modifiable: etablissement`. Une fonction pure refuse une clé hors `TYPES_SALLE`, un pourcentage hors bornes, une place négative. `null` reste permis dans `MARGE_PLACES` seulement. La case fait partie de la demande d'application : le serveur refuse `MARGE_ACTIVE` à vrai sans elle. Désactiver écrit une version `MARGE_ACTIVE` à faux ; les barèmes restent en historique et ne sont plus lus.

Le forçage des autres règles ne change pas. Le déploiement et le solveur refusent déjà au-delà de la limite : on n'y ajoute pas de forçage. Les chemins qui contournent aujourd'hui sont `seances.js` (séance, et le remplacement d'enseignant qui l'appelle) et `reportDecision.js` (report).

Réservations et examens (réponse 8) : la marge ne change pas leur capacité nominale ou d'examen. Si `capacite_max` est renseigné et que l'effectif le dépasse, la violation `capacite` porte `forceable: false`. `reservations.js` et `examens.js` refusent alors le forçage. L'assistant de réservation ne propose pas une salle dans ce cas. Aucun de ces fichiers n'est dans `solver/` ni dans `generation/timefold/`.

## 5. Fichiers créés ou modifiés

À l'étape de code, le visa étant donné.

| Fichier | Action | Rôle | Taille visée |
|---|---|---|---|
| `06-salles.json` | modifié | `MARGE_ACTIVE` ; les trois deviennent modifiables par l'établissement | inchangée |
| `capaciteSalle.js` | modifié | lit le booléen daté quand l'appelant ne force pas `active` | sous 80 |
| `controleMarge.js` | créé | bornes des deux structures et de la case | sous 80 |
| `versions.js`, `apercu.js`, `moteurValeursController.js` | modifiés | appellent ce contrôle ; `confirmation_marge` vient du corps, il n'est pas stocké | |
| `valeursDeLEcole.js` | modifié | la réponse des réglages porte les trois valeurs, pour préremplir | |
| `SectionMarge.jsx` | créé | une ligne par type, deux nombres, case, aides | sous 200 |
| `OngletReglages.jsx` | modifié | insère la section dans le brouillon existant | |
| `brouillon.js`, `useBrouillon.js` | modifiés | la case voyage avec le même brouillon | |
| `SalleDialog.jsx`, `fiche.js` | modifiés | deux champs, aides, envoi | |
| `controleChampsSalle.js` | créé | bornes des deux champs ; `salleController.js` l'appelle sans grossir | sous 80 |
| `affectationRules.js` | modifié | la violation `capacite` porte `forceable: false` au-delà du plafond ; le fichier ne grossit pas | |
| `seances.js`, `reportDecision.js` | modifiés | refus si `forceable` est faux | |
| `Affectations.jsx` | modifié | la phrase d'avertissement au succès | |
| `fr.js`, `en.js` | modifiés | aides des deux champs de la fiche | |
| `configuration.fr.js`, `configuration.en.js` | modifiés | textes de la section (déjà hors du premier chargement) | |
| `reservations.js`, `examens.js` | modifiés | plafond, forçage refusé (réponse 8) | |
| `assistant.js` | modifié | ne propose pas une réservation au-delà du plafond (déjà cité au § 2) | |
| tests du § 8 | créés ou modifiés | le test qui attend les champs ignorés change de sens | |

## 6. Données et migration

Aucune migration. `Salles.marge_places` et `Salles.capacite_max` existent, nulles sur l'existant. Les trois valeurs sont des lignes de version, portée établissement. Une base déjà en service reste inactive tant qu'aucune version ne pose `MARGE_ACTIVE`.

## 7. Sécurité, isolation et exigences produit

Sécurité des personnes : questions 2, 3, 7 et 8. Droits : administrateur, déjà exigé sur les routes des valeurs et des salles. Isolation : aucun canal nouveau, les valeurs restent celles de l'école. EP-4 : la phrase nomme la salle, les places et le pourcentage. EP-14 : le forçage justifié reste pour les autres règles ; le plafond de la question 7 est la seule exception proposée. EP-16 : français et anglais, comme le reste de l'application. Aucun pays, aucun plafond légal en dur.

## 7 bis. Ce que disent les études

Public d'abord : le supérieur (cours, TD, amphi, labos). Les types viennent de la liste de l'école.

| Ligne | Étude | Appliquée ou écartée | Comment |
|---|---|---|---|
| M18 | étude 14 | appliquée | salles du supérieur souvent justes ; la marge est un choix de l'école |
| — | Trinity College, Strathclyde | appliquée | confirmation, et plafond que le forçage ne traverse pas (question 7) |
| — | UniTime, « room ratio » | écartée | présence attendue, plus tard (plan parent) |
| M2, EP-4 | étude 14 | appliquée | l'avertissement et le refus disent les places |
| N1, M12 | étude 14 | appliquée | poids mesuré, sans nouveau plafond inventé |

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Sans téléphone d'élève** | sans objet pour l'élève : écran d'administration | — |
| **B. Connexion lente ou coupée** | pas de téléchargement. Poids du premier chargement et du morceau Configuration, gzip niveau 9, écrits dans la PR (même mesure qu'ADM-02b). Le brouillon reste dans le navigateur jusqu'à l'application. | EP-19 |
| **C. Projecteur ou rien dans la salle** | la section et le rapport se lisent projetés : texte, pas une couleur seule ; cibles 40 px ; sous 700 px, une fiche par type. Rien ne s'imprime à part. | axe, parcours clavier |

## 8. Tests

Unitaires : booléen absent ou faux → marge non lue ; date d'effet future non appliquée ; carte refusée (type inconnu, pourcentage hors bornes, place négative, `null` interdit dans le pourcentage) ; `forceable: false` seulement au-delà de `capacite_max` ; dans la marge, l'avertissement garde places et pourcentage ; plafond sous la capacité même marge inactive (déjà couvert, on le garde).

Intégration : version appliquée puis `lireMargeSalle` actif à la date ; création, modification et import enregistrent les deux champs ; colonne absente ne les efface pas ; séance au-delà du plafond refusée avec `forcer` et une justification ; séance entre la marge et le plafond forcée par l'administrateur ; déploiement inchangé (séance dans la marge créée, au-delà sautée).

Mutants à tuer : valeur absente lue comme active ; application sans la case ; forçage au-delà du plafond qui réussit ; désactivation qui laisse le pourcentage ; import sans colonne qui remet les plafonds à `null` ; type absent qui reçoit le barème du cours ; succès de saisie qui n'affiche que le compte. Deux mutants de plus, à la main dans une copie : retirer le contrôle de `capacite_max` d'une réservation, puis d'un examen ; le test correspondant doit échouer.

Parcours Playwright, lancés par le coordinateur : activer avec la case et lire l'auteur dans Historique ; refuser sans la case ; enregistrer les deux champs ; importer ; saisir dans la marge et lire la phrase ; forcer au-delà du plafond et échouer ; lire la ligne du rapport ; désactiver et constater le refus d'une place de trop ; clavier et axe sur la section, la fiche et le rapport.

## 9. Étapes de livraison

1. Ce plan, visé par le chef.
2. Après le visa, dans cet ordre : catalogue et lecteur, contrôles d'écriture, refus de forçage, écrans et textes, tests. `suivi.md` n'est pas modifié ici.

## 10. Risques et retour arrière

Une école peut confirmer à tort : la désactivation est une version `MARGE_ACTIVE` à faux, et les séances déjà placées restent. Une date d'effet dans le passé change les contrôles des séances modifiées après cette date, comme toute autre valeur MP-1. Retour de code : retirer la section et remettre `modifiable: non` ; les colonnes restent nulles.

## 11. Hors périmètre

La marge sur les examens et les réservations (leur capacité reste nominale ou d'examen). Le plafond, lui, s'y applique (réponse 8). Autres ressources à marge, présence attendue, création d'un type Atelier, traduction arabe (non publiée). `solver/` et `generation/timefold/` ne sont pas modifiés.
