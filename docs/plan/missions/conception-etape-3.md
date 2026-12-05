# Mission · conception de l'étape 3 · RHP-01, DOC-01, INS-01, FIN-01

| | |
|---|---|
| État | ouverte : RHP-01 d'abord |
| Agent | agent de Cursor (éditeur) |
| Modèle recommandé | son modèle le plus fort, effort élevé : chaque plan touche aux données personnelles, à l'argent ou aux documents officiels, et décide du schéma |
| Attribuée le | 2026-11-30, par le coordinateur ; accord du chef : oui, le 2026-11-30 (« étape 3, un plan à la fois ») |
| Module et chantier | [RHP](../modules/RHP-personnel-paie.md), [DOC](../modules/DOC-documents-verifiables.md), [INS](../modules/INS-admissions.md), [FIN](../modules/FIN-finance-ecole.md) · **hors chantier, par exception du chef** : la conception seulement ; le code attend l'ouverture du chantier du module |
| Fonctions | dans l'ordre : **RHP-01** relevé mensuel des heures des vacataires (M) ; **DOC-01** certificats, attestations et relevés (M) ; **INS-01** formulaire public de candidature (L) ; **FIN-01** frais, échéanciers, caisse et reçus (XL, à découper en lots dans le plan) |
| Branche | une par fonction, depuis `origin/main` : `feat/rhp-01-releve-vacataires`, puis `feat/doc-01-certificats`, `feat/ins-01-candidatures`, `feat/fin-01-frais-caisse` |
| Dossier de travail | `..\travaux-planner\rhp-01-releve-vacataires` (créé par le coordinateur), puis un dossier par branche |
| Plan de conception | à écrire, un à la fois ([modèle](../modeles/conception.md)) · validé par **le chef** (données personnelles, argent, schéma partagé) |

## Critère de « terminé »

Pour chaque fonction, un plan de conception commité seul sur sa branche, relu par le coordinateur, porté au chef. Il contient :

- le critère de « terminé » du fichier du module, recopié et précisé ;
- ce qui existe, avec des liens vers le code lu (fichier et ligne) ;
- **toutes les questions** que le code, le plan et `decisions.md` ne tranchent pas, numérotées, chacune avec une proposition ;
- les données et la migration envisagée (sans numéro : le coordinateur le réserve au visa) ;
- la sécurité, l'isolation entre écoles et les données personnelles ;
- les sections « Ce que disent les études » et « EP-18 : tous les contextes » (élève ou personnel sans appareil, réseau absent, papier) ;
- les tests prévus, dont un qui mord ;
- les étapes de livraison.

Le plan suivant commence quand le précédent est relu par le coordinateur (le visa du chef peut venir en parallèle).

## Périmètre d'écriture

L'agent peut modifier, sur la branche de la fonction en cours :

- son plan : `docs/conception/personnel/rhp-01-releve-vacataires.md`, puis `docs/conception/documents/doc-01-certificats.md`, `docs/conception/admissions/ins-01-candidatures.md`, `docs/conception/finance/fin-01-frais-caisse.md` ;
- le fichier du module de la fonction (`docs/plan/modules/…`), pour sa ligne d'état seulement ;
- sa fiche de session (`docs/sessions/`).

L'agent ne touche pas :

- au code (`backend/`, `frontend/`, `mobile/`, `shared/`, `vitrine/`) : **aucun code dans cette mission** ;
- à `docs/plan/suivi.md` et `docs/plan/decisions.md` : le coordinateur les tient ;
- tout le reste : s'il doit en sortir, il s'arrête et le demande.

## Ce qui est déjà décidé

- **RHP** : le visa des séances (`VisaSeance`, EDT) est exigé avant tout export pour la paie ; un appel validé est un indice, pas une preuve ; **pas de paie dans Planner** (17 nov.) : on exporte vers le logiciel de paie de l'école. Le relevé d'un mois ne compte que les séances visées et reste identique s'il est refait.
- Les appels saisis après coup (M-1) et reçus hors ligne (MOB-08) comptent pour le visa, avec un état distinct (`visaSeances.js`).
- Le **relevé du vacataire** fait partie des « décisions rouvertes » de l'étude des parcours par rôle (28 nov.) : son plan est un **plan de produit**, visé par le chef.
- Dépôt public : aucune donnée réelle (nom d'école, personne, montant réel) dans les plans ; exemples fictifs.
- Plusieurs écoles, une base par école (D-03) ; schéma adaptable par structure (17 nov.).

## Questions en attente

| N° | Question | Proposition | À qui |
|---|---|---|---|
| — | à poser par l'agent dans chaque plan | — | chef |

## Prompt à donner à l'agent

```text
Tu travailles sur Planner. Ta mission : la conception de l'étape 3 (RHP-01, puis DOC-01, INS-01, FIN-01),
hors chantier par exception du chef : des plans seulement, aucun code.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
puis ta fiche de mission docs/plan/missions/conception-etape-3.md.
Commence par RHP-01 : branche feat/rhp-01-releve-vacataires, dans le dossier ..\travaux-planner\rhp-01-releve-vacataires.
Tu n'écris que dans le périmètre de la fiche. S'il faut en sortir, arrête-toi et demande.
Lis le code existant avant d'écrire (VisaSeance, visaSeances.js, Enseignant.statut, serviceRoutes, M-1, MOB-08).
Pose toutes tes questions dans le plan, numérotées, chacune avec une proposition. Ne suppose aucun chiffre ni choix de produit.
Règles : fiche de session en fin de session, suivi.md non modifié ; tout est commité ; jamais de git push.
Quand le plan est commité, dépose ton rapport dans ta boîte (sortie) : le coordinateur le relit avant le chef.
```

## Suivi

| Date | Relecture ou événement | Verdict |
|---|---|---|
| 2026-11-30 | mission écrite, déposée dans la boîte de l'agent de Cursor | — |

## Suite accordée par le chef le 30 novembre (15 h 15)

Les quatre premiers plans sont écrits : RHP-01, DOC-01 et INS-01 visés (migrations 0093, 0094, 0095), FIN-01 prêt (questions au chef à une prochaine séance). **Suite, même règles (conception seule, un plan à la fois, relecture du coordinateur avant le suivant) :**

| Ordre | Fonction | Branche | Plan |
|---|---|---|---|
| 5 | **DOC-02** diplômes vérifiables : page publique (ce que l'école autorise), archivage, révocation (M ; dépend de DOC-01 et de VSC-04) | `feat/doc-02-diplomes` | `docs/conception/documents/doc-02-diplomes.md` |
| 6 | **INS-03** état d'accréditation de chaque filière, affiché au candidat (S ; dépend d'INS-01) | `feat/ins-03-accreditation` | `docs/conception/admissions/ins-03-accreditation.md` |

DOC-02 part des choix visés de DOC-01 (sceau HMAC, page publique minimale, contenu figé, nom figé après anonymisation) et pose la question de sa dépendance à VSC-04 (notes du scolaire). INS-03 part d'INS-01 visé. Aucun pays, ministère ni libellé d'accréditation officiel en dur.
