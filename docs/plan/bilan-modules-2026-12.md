# Bilan des modules manquants et des portails de chaque rôle (24 déc. 2026)

| | |
|---|---|
| Demandé par | le chef, le 24 déc. à 0 h 06 (« s'attaquer aux modules manquants et aux portails de chaque rôle ; bilan d'abord ») |
| Écrit par | le coordinateur, le 24 déc. vers 0 h 15, d'après `suivi.md`, les fichiers des modules, les plans sur `main` et les branches |
| Sert à | décider l'ordre des prochains chantiers. **Aucune décision n'est prise ici** : les propositions du § 6 attendent le chef |

## 1. En bref

- **Les portails de chaque rôle** (UIX-14) ont leur plan, visé le 20 déc., et des maquettes pour les douze accueils (#632). Leur code attend le **lot d d'ADM-01**, la navigation du site par application. Ce lot est lancé ce soir dans une session Claude neuve, dans le bloc B, déjà ouvert.
- **Onze modules n'ont encore aucune fonction faite** : INS, FIN, RHP, COM, PAI, ETA, PIL, GRP, SER, STK et VEN, ce dernier gelé avec la vente. Pour le pilote du supérieur (étape 3), seuls comptent **INS, FIN et RHP**, plus l'import (ADM-03). Les autres sont prévus aux étapes 4 à 7.
- **Trois plans sont déjà validés et n'attendent que leur chantier** : RHP-01 (heures des vacataires, sans dépendance), INS-01 (candidatures) et INS-03 (accréditation des filières). Celui de FIN-01 (frais et caisse) est validé, mais son code attend VEN-02 (entretiens de terrain), mis de côté avec la vente.
- **La règle des 3 chantiers ouverts est dépassée dans les faits** : A, B et D sont ouverts, et le studio (bloc C, noté « en pause » depuis le 10 déc.) avance depuis le 21 déc. Le § 6 propose comment remettre le tableau d'accord.

## 2. Les portails de chaque rôle

| Étape | Contenu | État | Qui |
|---|---|---|---|
| ADM-01, lots a, b et c | rôles, habilitations, API d'attribution, droits nommés sur les routes du serveur | **fait** (#395, #435, #437, #580, #582) | — |
| **ADM-01, lot d** (M) | site : navigation découpée par application, catalogue par rôle propriétaire, garde par droit, mesure du premier chargement | **lancé le 24 déc.** : plan de travail d'abord, au visa du chef (droits) | session Claude neuve, `feat/adm-01d-navigation` |
| ADM-01, lot e (S) | revendication `roles`, données de démonstration, `premier-admin`, parcours par rôle | à faire, après le lot d | à désigner |
| **UIX-14a** (M) | gabarits des « Vue d'ensemble », et les applications dont les blocs existent : Planification, Pédagogie, Espace enseignant, Portail étudiant, Salles | après le lot d ; maquettes prêtes (#632, à fusionner) | à désigner |
| **UIX-14b** (L) | routes de lecture manquantes, puis Scolarité, Vie scolaire, Administration système, Comptabilité, Observation | après UIX-14a | à désigner |
| **UIX-14c** (S) | Direction (après EDT-10), retrait de `AdminDashboard.jsx`, redirections | après UIX-14b et EDT-10 | à désigner |

**Sur le téléphone**, il existe deux rôles : l'étudiant, et l'enseignant, en grande partie fait (MOB-02, MOB-23 lot 1). La scolarité et la direction (MOB-10) et les parents (MOB-05) sont prévus à l'étape 6, donc après le pilote.

## 3. Les modules sans fonction faite, et ce qu'il faut pour le pilote du supérieur

| Fonction | Ce qu'elle fait | Étape | Plan | Dépend de | Prête à coder ? |
|---|---|---|---|---|---|
| **RHP-01** | relevé mensuel des heures des vacataires, d'après les séances visées | 3 | **validé** (`docs/conception/personnel/rhp-01-releve-vacataires.md`) | rien | **oui** |
| **INS-01** | candidature en ligne, pièces, suivi, liste d'attente | 3 | **validé** (`docs/conception/admissions/ins-01-candidatures.md` ; la dépendance à VSC-02 est levée pour l'étape 3, question 1) | — | **oui** |
| **INS-03** | état d'accréditation de chaque filière | 3 | **validé** (`ins-03-accreditation.md`) | INS-01 | après INS-01 |
| **FIN-01** | frais, échéanciers, caisse, reçus bilingues numérotés sans trou | 3 | **validé** (`docs/conception/finance/fin-01-frais-caisse.md`) | **VEN-02** (cinq entretiens de terrain), mis de côté | **non, sauf si le chef lève la dépendance** |
| INS-02 | acompte, contrat annuel signé, réinscription | 3 | à écrire | INS-01, FIN-01 | non |
| FIN-02 | relances, impayés, export comptable | 3 | à écrire | FIN-01 | non |
| FIN-04 | bourses, remises, remboursements | 3 | à écrire | FIN-01 | non |
| **ADM-03** | import des données de l'école | 3 | à écrire (bloc B, sans VSC-07 : chef, 7 déc.) | VSC-01 (conception en cours) | plan d'abord |
| ADM-04 | assistant de démarrage par type d'école | 3 et 5 | à écrire | ADM-02, ADM-03 | après ADM-03 |

**Ce qui vient après le pilote** (étapes 4 à 7, sans plan) : la formation continue (FOR-02 à FOR-04, RHP-02, RHP-03), la communication (COM-01 à COM-05), les paiements (PAI), les échanges avec l'État (ETA, dont Massar), le pilotage (PIL), les réseaux d'écoles (GRP), les services annexes (SER) et les stocks (STK). Rien ne presse pour le pilote.

**Numéros de migration** : les plans d'automne avaient réservé **0093 (RHP-01), 0095 (INS-01) et 0097 (INS-03)**, jamais utilisés. `main` est maintenant à 0129 : chaque fonction recevra du coordinateur un nouveau numéro au moment de son code (0130 et suivants), pour garder les migrations dans l'ordre.

## 4. Les chantiers aujourd'hui

| Bloc | État dans `suivi.md` | En réalité, le 24 déc. |
|---|---|---|
| A. Héberger une école seule | ouvert | la production tourne depuis le 18 déc. (déployée à `61fde397` le 22 déc.) ; les lignes d'EXP-02 à EXP-05 du module sont **à recompter** (elles datent de novembre) ; il reste au moins les sauvegardes quotidiennes (#587), le test d'intrusion et de charge (EXP-08), et PLA-03b |
| B. L'école se configure seule | ouvert | ADM-01 lot d lancé ; ADM-03 et ADM-04 sans plan |
| C. La planification et son studio | **en pause** depuis le 10 déc. | **actif** : E1, EDT-03 et E9 fusionnées ; D1 et E2 prêtes ; E3 en cours chez Codex et Cursor |
| D. L'application mobile | ouvert | près de la fin : essai MOB-01, MOB-08, mesure MOB-03, puis Google Play (MOB-19) ; une douzaine de PR à fusionner |

## 5. Ordre proposé

1. **Finir D** : fusionner les PR mobiles, ton essai MOB-01, MOB-08, MOB-03, puis le plan de MOB-19. C'est la priorité fixée le 12 déc.
2. **Dans B, en parallèle** : ADM-01 lot d, puis UIX-14a, b et c (les portails). Le plan d'ADM-03 (import) s'écrit pendant ce temps.
3. **À la fermeture de D, ouvrir un bloc F, « Inscriptions, heures et frais du supérieur »** : RHP-01, INS-01, INS-03, puis FIN-01 si la dépendance à VEN-02 est levée, INS-02, FIN-02 et FIN-04.
4. **Ensuite le bloc E, prévu depuis le 7 déc.** (devoirs et supports de cours : COU-03, COU-06, COU-12, BIB-06), puis le reste de C (E4 à E8, IAG-02).

## 6. Questions au chef (chacune avec sa proposition)

1. **Le studio (C) est actif alors qu'il est noté en pause.** Proposition : l'inscrire comme ouvert, par exception, jusqu'à la fin de l'étape E3, puis le remettre en pause tant que D n'est pas fermé. Sinon, fermer A à sa place, en reportant ses restes au bloc F.
2. **Bloc F à la fermeture de D**, avec RHP-01 et INS-01 en premier, puisque leurs plans sont validés et qu'ils n'ont pas de dépendance. Proposition : oui.
3. **FIN-01 attend VEN-02** (cinq entretiens avec des directeurs), alors que la vente est mise de côté depuis le 5 nov. Proposition : lever la dépendance pour le pilote du supérieur, comme pour VSC-02 dans INS-01, et faire viser par le chef les réglages par défaut des frais tirés de l'école pilote.
4. **RHP-01 peut-il commencer avant la fermeture de D**, s'il y a un agent libre ? C'est une fonction de taille M, sans dépendance, dont le plan est validé. Proposition : non, pour tenir la règle des 3 chantiers. RHP-01 ouvre le bloc F.
5. **Le recomptage du bloc A** (états d'EXP-02 à EXP-05, devenus faux depuis la mise en ligne du 18 déc.). Proposition : le coordinateur le fait dans `suivi.md` à partir de l'état du serveur que tu lui donnes, sans lancer de commande.
