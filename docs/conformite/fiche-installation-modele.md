# Fiche d'installation : modèle vide

<!-- Rôle : annexe de docs/plan/conformite.md (QUA-17, plan, question 2). Ce que l'exploitant d'une installation
     de Planner remplit pour elle. Le dépôt est public : la fiche remplie est gardée HORS du dépôt. -->

**Ne remplissez jamais ce fichier dans le dépôt.** Copiez-le hors du dépôt (dossier de l'exploitant, accès restreint), une fiche par installation. Une fiche remplie contient des noms, des pays, des contrats : rien de cela n'entre dans un dépôt public (décision du 7 nov.).

Chaque ligne renvoie à ce qui la demande : [conformite.md](../plan/conformite.md), le [registre](registre-traitements.md) (T-n), la [grille ASVS](asvs-5.0-niveau-2.md).

## 1. Qui

| Champ | Valeur | Demandé par |
|---|---|---|
| Installation (nom interne) | | — |
| École ou écoles servies | | registre |
| Responsable du traitement : l'école, son représentant, son contact pour les données | | loi 09-08, art. 1 ; RGPD, art. 4-7 |
| Délégué à la protection des données, s'il y en a un | | RGPD, art. 37 |
| Exploitant (sous-traitant) et son contact | | 09-08, art. 23-2 ; RGPD, art. 28 |
| Personnes qui ont un accès au serveur | | 09-08, art. 24 |

## 2. Où

| Champ | Valeur | Demandé par |
|---|---|---|
| Hébergeur et **pays** du centre de données | | 09-08, art. 43 et 44 ; Q-23 |
| Relais HTTPS : versions de TLS, certificat, HSTS | | grille, V12, `v5.0.0-3.4.1` |
| Horloge synchronisée (NTP) | oui / non | grille, `v5.0.0-16.2.2` |
| Stockage des sauvegardes : service, **pays ou région** | | T-20 ; art. 43 |
| Verrouillage des sauvegardes et durée | | T-20 |
| Qui détient la clé privée des sauvegardes, et où | | T-20 |
| Date du dernier essai de restauration | | EXP |

## 3. Ce qui part au-dehors

Un envoi coupé s'écrit « coupé ». La liste des envois possibles : [envois-sortants.md](../envois-sortants.md).

| Envoi | Actif ? | Fournisseur et pays | Contrat ou garanties du transfert |
|---|---|---|---|
| IA : texte (questions, idées de projet) | | | |
| IA : images, voix, transcription | | | |
| Courriel (SMTP) | | | |
| Notifications push (Expo, puis Google ou Apple) ; contenu générique ou complet | | | |
| Sonde de supervision | | | |
| Contrôle des mots de passe divulgués (`MOTS_DE_PASSE_FUITES`) | | | |

## 4. Formalités de l'école

| Formalité | Référence et date | Demandé par |
|---|---|---|
| Déclaration ou autorisation CNDP, par traitement | | 09-08, art. 12 ; registre |
| Autorisation pour les données de santé (justificatifs, santé) | | 09-08, art. 12-1-a et 21 ; T-07 |
| Autorisation de transfert hors du Maroc, si besoin | | 09-08, art. 43 et 44 |
| Registre des activités de traitement (école dans l'UE) | | RGPD, art. 30 |
| AIPD faite, et sa date | | RGPD, art. 35 ; [conformite.md](../plan/conformite.md), § 8 |
| Contrat de sous-traitance signé, et sa version | | README du plan, § 6 |
| Information des personnes (texte et date de mise en ligne) | | 09-08, art. 5 ; RGPD, art. 13 et 14 |
| Test d'intrusion (EXP-08) : date et rapport | | README du plan, § 6 |

## 5. Réglages de l'école

| Réglage | Valeur | Demandé par |
|---|---|---|
| Durée de garde d'une année close (5 ans par défaut, Q-12) | | T-01, T-03 |
| Ouvertures des supports (COU-05) : allumé, base et information confirmées | | T-09 |
| Questions en classe (COU-04) : allumé, base et information confirmées | | T-09 |
| Module santé (VSC-14) | éteint / allumé | T-21 |
| Quiz externe | éteint / allumé | T-11 |
| Durées R-1 à R-13 du registre (décidées par le chef le 11 déc.) : confirmées par l'école, ou les siennes | | registre, § 3 |

## 6. En cas de violation de données

| Champ | Valeur |
|---|---|
| Qui l'exploitant prévient à l'école (nom, moyen, joignable quand) | |
| Délai promis par l'exploitant | **24 heures** après la découverte (décision du chef, 11 déc.) |
| Autorité à prévenir par l'école (CNDP ; autorité de l'UE pour une école de l'UE : 72 heures) | |
| Où l'école et l'exploitant tiennent chacun leur registre des violations | |
