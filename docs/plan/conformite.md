# Plan de conformité de Planner : loi 09-08, RGPD, OWASP ASVS niveau 2

<!-- Rôle : pour chaque obligation de la loi 09-08, du RGPD et d'ASVS 5.0.0 niveau 2, sa source, ce qui la couvre
     dans Planner et ce qui manque (QUA-17). Annexes sous docs/conformite/. Plan validé :
     docs/conception/qualite/qua-17-conformite.md (chef, 11 déc. 2026). -->

> **Ce document n'est pas un avis juridique.** Il décrit ce que fait le code de Planner et ce que demandent les textes, tels qu'une équipe technique les lit. Il prépare le travail d'un juriste ; il ne le remplace pas. Aucune donnée réelle de mineur n'entre dans Planner avant que les points du § 1 soient vérifiés ([README du plan](README.md), § 6).

| | |
|---|---|
| Lu sur | `main` à `79e1be90` (11 déc. 2026) |
| Textes lus | **loi n° 09-08** du 18 février 2009, Bulletin officiel n° 5714 du 5 mars 2009 ([copie de la CNDP](https://www.cndp.ma/wp-content/uploads/2023/11/Loi-09-08-Fr.pdf), lue le 11 déc.) ; **RGPD**, règlement (UE) 2016/679 ([EUR-Lex](https://eur-lex.europa.eu/eli/reg/2016/679/oj)) ; **OWASP ASVS 5.0.0**, publiée le 30 mai 2025 ([asvs.owasp.org](https://asvs.owasp.org/)) |
| Référentiel | décision du chef du 11 déc. ([decisions.md](decisions.md), ligne 1101) : loi 09-08 et CNDP ; RGPD pour les écoles en France et dans l'UE ; ASVS niveau 2 ; ISO 27001 plus tard, si un client l'exige |
| Annexes | [registre des traitements](../conformite/registre-traitements.md) · [grille ASVS 5.0.0 niveau 2](../conformite/asvs-5.0-niveau-2.md) · [modèle de fiche d'installation](../conformite/fiche-installation-modele.md) |

## 1. Ce qu'un juriste doit vérifier avant la première donnée réelle de mineur

Chaque point est une question ouverte. La réponse du juriste devient une décision datée dans `decisions.md`.

1. **Qui est responsable, qui est sous-traitant** (§ 2), dans chacun des deux modes d'hébergement : installation exploitée par l'éditeur, installation exploitée par l'école.
2. **Le texte en vigueur** : la loi 09-08, son décret d'application (n° 2-09-165) et les délibérations de la CNDP qui touchent l'enseignement ; vérifier qu'aucune réforme de la loi n'a été adoptée depuis 2009.
3. **Les formalités de l'école** pour chaque traitement du registre : déclaration préalable ou autorisation (art. 12), et le contenu de la déclaration (art. 15).
4. **Les données de santé** : un justificatif d'absence peut révéler la santé (art. 1-3). Autorisation préalable (art. 12-1-a, 21), mesures de l'art. 24 ; pour une école de l'UE, l'exception de l'art. 9-2 du RGPD qui s'applique.
5. **Les mineurs** : qui consent, qui reçoit l'information et qui exerce les droits pour un élève mineur. La loi 09-08 n'a pas de règle propre aux mineurs (lecture du texte, à confirmer) ; le RGPD en a (art. 8, considérant 38).
6. **Les transferts hors du Maroc** (art. 43 et 44) : hébergeur, sauvegardes, push (Expo, Google, Apple), IA, courriel, sonde, contrôle des mots de passe divulgués (§ 4). Lesquels demandent une autorisation de la CNDP ?
7. **Les bases légales** proposées dans le registre (art. 4 ; RGPD, art. 6), pour une école publique et pour une école privée.
8. **Les durées de conservation** : celles déjà fixées et celles que le chef a retenues le 11 déc. (R-1 à R-13 du registre), face aux obligations d'archives scolaires (dossiers, notes, diplômes).
9. **Le contrat de sous-traitance** : ses clauses (09-08, art. 23-2 et 25 ; RGPD, art. 28-3), dont le délai de 24 heures pour prévenir l'école d'une violation (§ 6).
10. **L'information des personnes** (art. 5 ; RGPD, art. 13 et 14) : le texte à montrer dans le produit, dont celui des tuteurs de stage, qui n'ont pas de compte (T-16).
11. **La notification d'une violation au Maroc** : la loi 09-08 ne la prévoit pas (lecture du texte) ; la CNDP la demande-t-elle par une délibération ?
12. **L'AIPD** (§ 7) : est-elle exigée, et la CNDP en demande-t-elle l'équivalent dans le dossier d'autorisation ?
13. **Les surveillances dans le produit** : première ouverture des supports (COU-05), sorties de l'onglet pendant un quiz (T-11), téléphone lié à l'appel (T-06) : information et proportionnalité (art. 3-1-c).
14. **Le RGPD hors de l'UE** : s'applique-t-il à une école du Maroc qui reçoit des étudiants résidant dans l'UE (art. 3) ?

## 2. Les rôles

| Acteur | Rôle proposé | Source | Ce qu'il fait |
|---|---|---|---|
| L'école | **responsable du traitement** | 09-08, art. 1 ; RGPD, art. 4-7 | décide des finalités ; fait ses formalités ; informe les personnes ; répond à leurs demandes ; prévient l'autorité d'une violation |
| L'exploitant de l'installation (l'éditeur, ou l'école elle-même) | **sous-traitant**, s'il n'est pas l'école | 09-08, art. 23-2 et 25 ; RGPD, art. 28 | héberge, sauvegarde, met à jour ; n'agit que sur instruction ; prévient l'école d'une violation en 24 heures |
| L'éditeur du code | ni l'un ni l'autre, s'il n'exploite pas | — | Planner ne lui envoie rien ([envois-sortants.md](../envois-sortants.md), « L'essentiel ») |
| Les fournisseurs choisis par l'exploitant (IA, courriel, push, stockage, sonde) | **sous-traitants ultérieurs** | RGPD, art. 28-2 et 28-4 | reçoivent ce que liste le § 4 |

Pour le pilote, une seule école du supérieur, sur sa propre installation (décision du 7 déc.) : qui l'exploite est à écrire dans sa fiche d'installation, hors du dépôt.

## 3. Formalités et registre

- **Au Maroc** : chaque traitement fait l'objet d'une **déclaration préalable** ou, pour les données sensibles, d'une **autorisation** de la CNDP (art. 12) ; la déclaration contient ce que liste l'art. 15. C'est l'école qui la fait. Le [registre](../conformite/registre-traitements.md) lui donne, traitement par traitement, ce que le code fait.
- **Dans l'UE** : l'école tient un registre des activités de traitement (RGPD, art. 30-1) ; l'exploitant tient le sien, comme sous-traitant (art. 30-2).
- **Ce que Planner fournit** : le registre (T-01 à T-21), la grille ASVS (mesures de sécurité, art. 23 ; RGPD, art. 32), la liste des envois sortants. **Ce que l'école fait** : choisir et confirmer les bases légales, les durées, ses formalités ; les écrire dans sa [fiche d'installation](../conformite/fiche-installation-modele.md).

## 4. Sous-traitants et transferts

Un envoi vers un autre pays que celui de l'école est un **transfert** : au Maroc, permis vers un État qui assure un niveau de protection suffisant (art. 43), sinon dans les cas de l'art. 44 ou sur autorisation de la CNDP ; dans l'UE, chapitre V du RGPD (art. 44 à 49). Le pays de chaque fournisseur dépend du choix de l'exploitant : il va dans la fiche d'installation.

| Envoi | Données | Pays possible | Pour l'éteindre | Source |
|---|---|---|---|---|
| Hébergement de l'installation | tout | celui de l'hébergeur choisi ; Maroc pour une école qui l'exige (Q-23) | — | `decisions.md`, ligne 139 |
| Sauvegardes | tout, **chiffré** (le stockage ne peut pas le relire) | celui du stockage (scripts prévus pour Backblaze B2) | — | T-20 ; `deploy/vps/sauvegarder.sh` |
| IA, texte | sujet, support, transcription de l'enseignant ; filière, niveau, centres d'intérêt de l'étudiant ; **aucun nom ni identifiant** | celui du fournisseur réglé | `IA_CLE` vide | T-12, T-18 |
| IA, images, voix, transcription | description, texte à lire, média de l'enseignant | idem | clé de la nature vide | T-12 |
| Notifications push | jeton du téléphone, lien ; texte générique par défaut, complet avec `PUSH_CONTENU=complet` | Expo, puis Google ou Apple (hors du Maroc et de l'UE) | `PUSH_DISABLED=true` | T-14 |
| Courriel | adresse, nom, liens secrets, corps des annonces, séances | celui du serveur de courriel | `EMAIL_USER`, `SMTP_USER` vides | T-01, T-05, T-14 |
| Sonde de supervision | une requête, sans donnée | celui du service | `BATTEMENT` vide | `envois-sortants.md`, § 3 |
| Contrôle des mots de passe divulgués | les 5 premiers caractères de l'empreinte SHA-1 du mot de passe, rien d'autre | service tiers | `MOTS_DE_PASSE_FUITES=false` | `backend/utils/passwordHelper.js` ; **absent d'`envois-sortants.md`** (§ 12) |
| Google Agenda, depuis l'appareil de la personne | l'adresse secrète de son agenda | Google | la personne ne s'abonne pas | T-05 |

Chaque fournisseur actif demande un contrat qui le lie comme sous-traitant ultérieur (RGPD, art. 28-4) et, hors du pays de l'école, une base de transfert : c'est le point 6 du § 1.

## 5. Droits des personnes

| Droit | Loi 09-08 | RGPD | Ce qui existe sur `main` | Ce qui manque |
|---|---|---|---|---|
| Information | art. 5 | art. 13, 14 | page de confidentialité du site public (`vitrine/src/pages/[lang]/confidentialite.astro`), pour le site seul ; information avant collecte prévue par COU-05 et COU-04 (décisions du 5 déc.) | une mention dans le produit, par rôle, en trois langues ; l'information des tuteurs (T-16) |
| Accès | art. 7 | art. 15 | chacun voit ses séances, présences, absences, devoirs, résultats, sessions (`listSessions`) | **un export de toutes ses données** ; la « logique » du calcul de l'emploi du temps (art. 7-c) est expliquée refus par refus (EP-4), pas en un document |
| Rectification | art. 8-a | art. 16 | l'administration corrige les fiches ; corrections de présence tracées (T-06) | une demande de correction par la personne elle-même |
| Effacement | art. 8-a | art. 17 | **anonymisation** d'un compte désactivé (`backend/services/desactivation/anonymisation.js`) ; purges par durée (registre) ; retrait d'un avis ou d'une fiche d'ancien (T-17) | l'anonymisation ne touche pas tout (registre, R-2) ; elle est manuelle ; la durée de 5 ans (Q-12) n'est pas codée |
| Opposition | art. 9 | art. 21 | interrupteurs de l'école (COU-04, COU-05) ; retrait du consentement (T-17) | pas de demande d'opposition dans le produit |
| Limitation | — | art. 18 | désactivation (données gardées, accès fermé) | pas de « gel » d'une donnée précise |
| Portabilité, export | — | art. 20 | aucun export d'une personne ni d'une école | **EP-12** (« export complet à tout moment », étape 5) |
| Décision automatisée | art. 7-c | art. 22 | le solveur place des séances ; aucune décision sur une personne n'est prise par lui seul | sans objet, sauf si une fonction décide un jour seule d'une note ou d'une admission |

Le code d'erreur `COMPTE_ANONYMISE` (`backend/services/documents/demandes.js:139`, `delivrance.js:189`) empêche de délivrer un document à un compte anonymisé.

## 6. Violation de données

**Ce que disent les textes.** La loi 09-08 impose des mesures de sécurité (art. 23, 24) mais **ne prévoit pas de notification** d'une violation (lecture du texte : à confirmer, § 1, point 11). Le RGPD : le responsable prévient l'autorité **dans les 72 heures** (art. 33-1) et les personnes si le risque est élevé (art. 34) ; le sous-traitant prévient le responsable « dans les meilleurs délais » (art. 33-2) ; chacun tient un registre des violations (art. 33-5).

**Ce qui est décidé** (chef, 11 déc.) : **l'exploitant prévient l'école dans les 24 heures** après la découverte, quel que soit le pays. Côté éditeur, seul le chef touche le serveur : c'est lui qui prévient.

```mermaid
sequenceDiagram
    participant X as Exploitant (sous-traitant)
    participant E as École (responsable)
    participant A as Autorité (CNDP ; autorité de l'UE)
    participant P as Personnes concernées
    X->>X: découvre la violation ; arrête la fuite ; garde les traces
    X->>E: prévient dans les 24 heures : quoi, quand, combien de personnes, ce qui est fait
    X->>X: inscrit la violation dans son registre
    E->>E: évalue le risque ; inscrit la violation dans son registre
    alt école dans l'UE
        E->>A: notification dans les 72 heures (RGPD, art. 33)
    else école au Maroc
        E->>A: selon l'avis du juriste (§ 1, point 11)
    end
    opt risque élevé
        E->>P: information des personnes (RGPD, art. 34)
    end
```

[SECURITY.md](../../SECURITY.md) traite d'autre chose : le **signalement d'une faille** par quelqu'un d'extérieur (accusé en 7 jours, correctif en 90 jours au plus). Une faille signalée qui a exposé des données devient une violation, et suit la procédure ci-dessus.

## 7. Analyse d'impact (AIPD)

**Quand.** Le RGPD l'exige pour un traitement « susceptible d'engendrer un risque élevé » (art. 35-1). Les lignes directrices européennes (groupe de l'article 29, WP 248) retiennent, parmi leurs critères, les **données sensibles** et les **personnes vulnérables**, dont les enfants ; deux critères réunis rendent l'AIPD probable. La loi 09-08 n'a pas d'AIPD, mais l'autorisation des données de santé (art. 12-1-a) demande de décrire les mesures de sécurité (art. 15-h).

**Pour quoi** (plan, question 12) :
- les **justificatifs d'absence** (T-07) : une donnée de santé est possible ;
- les **données d'élèves mineurs** du scolaire, quand il sera codé (T-21) ;
- le **module santé** (VSC-14), s'il est ouvert (éteint par défaut, `decisions.md`, ligne 199) ;
- à examiner : les surveillances du § 1, point 13.

**Son plan.** L'AIPD revient à l'école, responsable. Planner lui fournit un **modèle pré-rempli** (fonction à créer, § 10), en quatre parties, comme l'art. 35-7 :
1. **Description** : reprise du registre (finalité, données, personnes, destinataires, durée).
2. **Nécessité et proportionnalité** : base légale, minimisation, information, droits (§ 5).
3. **Risques** pour les personnes : accès illégitime, modification, disparition ; leur gravité et leur vraisemblance.
4. **Mesures** : la grille ASVS, l'isolation entre écoles, les purges, le chiffrement des sauvegardes ; le risque qui reste. S'il reste élevé, l'école consulte l'autorité avant de commencer (art. 36).

## 8. ASVS 5.0.0, niveau 2 : synthèse

253 exigences (niveaux 1 et 2). Détail, preuve et manque de chacune : [grille](../conformite/asvs-5.0-niveau-2.md). Méthode : lecture ciblée du code le 11 déc., pas un test d'intrusion ; **EXP-08** confirme chaque verdict ([EXP](modules/EXP-exploitation.md), ligne 56).

| Chapitre | Exigences | prouvé | couvert | en partie | absent | prévu | sans objet |
|---|---|---|---|---|---|---|---|
| V1 Encodage et assainissement | 27 | 0 | 17 | 1 | 0 | 0 | 9 |
| V2 Validation et logique métier | 11 | 0 | 7 | 4 | 0 | 0 | 0 |
| V3 Sécurité du site dans le navigateur | 19 | 5 | 12 | 2 | 0 | 0 | 0 |
| V4 API et services web | 10 | 0 | 3 | 5 | 0 | 0 | 2 |
| V5 Fichiers | 9 | 2 | 4 | 2 | 1 | 0 | 0 |
| V6 Authentification | 35 | 3 | 19 | 7 | 0 | 0 | 6 |
| V7 Sessions | 18 | 2 | 9 | 5 | 2 | 0 | 0 |
| V8 Autorisations | 7 | 0 | 2 | 4 | 0 | 1 | 0 |
| V9 Jetons autonomes | 7 | 0 | 7 | 0 | 0 | 0 | 0 |
| V10 OAuth et OIDC | 29 | 0 | 10 | 6 | 1 | 0 | 12 |
| V11 Cryptographie | 14 | 1 | 7 | 4 | 1 | 0 | 1 |
| V12 Communications sûres | 9 | 0 | 1 | 5 | 2 | 0 | 1 |
| V13 Configuration | 13 | 0 | 8 | 3 | 2 | 0 | 0 |
| V14 Protection des données | 9 | 0 | 0 | 9 | 0 | 0 | 0 |
| V15 Code et architecture sûrs | 13 | 1 | 3 | 8 | 1 | 0 | 0 |
| V16 Journaux et erreurs | 16 | 3 | 6 | 6 | 1 | 0 | 0 |
| V17 WebRTC | 7 | 0 | 0 | 0 | 0 | 0 | 7 |
| **Total** | **253** | **17** | **115** | **71** | **11** | **1** | **38** |

**Ce qui compte le plus avant les mineurs.**
- **V8, les autorisations** : les droits nommés d'ADM-01 ne sont branchés sur aucune route de `main` (lots b et c en PR) ; documents, stages, anciens et Bibliothèque n'ont aucun droit nommé ; #437 est bloquante (défauts de droits relevés par le coordinateur). Le test d'isolation sur chaque route (EP-12, EP-15, PLA-04) reste à faire.
- **V14, la protection des données** : aucune exigence n'est entière ; la cause principale : les durées décidées le 11 déc. (registre, § 3) ne sont pas encore codées.
- **Les onze « absent »** : antivirus des dépôts (`v5.0.0-5.4.3`, écarté pour BIB-06 le 28 nov., à ajouter avant la première donnée de mineur : C-2) ; nombre de sessions simultanées (`7.1.2`) et durée maximale d'une session (`7.3.2`) ; révocation des consentements OIDC (`10.7.3`) ; inventaire cryptographique (`11.1.2`) ; TLS entre services internes (`12.3.3`, `12.3.4`) ; filtrage des destinations sortantes (`13.2.5`) ; coffre à secrets (`13.3.1`) ; inventaire des composants (`15.1.2`) ; journaux hors du serveur (`16.4.3`, écarté le 30 oct., gardé pour le pilote : C-3).
- **Hors du dépôt** : TLS du relais et horloge du serveur (V12, `16.2.2`) : dans la fiche d'installation.

**Aucun défaut exploitable** n'a été trouvé en écrivant la grille. Les écarts relevés sont au niveau des contrôles.

## 9. Conditions légales déjà décidées

| Condition | Source | État au 11 déc. |
|---|---|---|
| Aucune donnée réelle de mineur avant le contrat de sous-traitance, le dossier CNDP de l'école et le test d'intrusion | [README du plan](README.md), fin du § 6 | **aucune des trois n'est faite** ; EXP-08 « à faire » |
| Questions juridiques gelées, sauf la loi 09-08 et Massar | Q-19 (`decisions.md`, ligne 158) | ce document traite la loi 09-08 |
| Une école qui l'exige est hébergée au Maroc, dans une instance dédiée | Q-23 (ligne 139) | possible : une installation par école (D-01) |
| La page Sécurité du site ne nomme pas la loi 09-08 tant que Q-23 n'est pas tranchée | ligne 243 | inchangé : ce document est interne au dépôt |
| Santé : module facultatif, éteint par défaut, ouvert après le dossier CNDP de l'école | ligne 199 | non codé (VSC-14) |
| L'IA ne reçoit jamais de donnée d'élève | ligne 201 ; `envois-sortants.md` | tenu : les idées de projet n'envoient ni nom ni identifiant (T-18) |
| Champs libres de l'école seulement après l'avis d'un juriste | 17 nov. (ligne 127) | non codés |
| COU-04 et COU-05 : l'école confirme base, information, durée et formalités CNDP avant d'allumer ; mineurs exclus sauf visa distinct du chef | 5 déc. (lignes 992 et 998) | interrupteurs dans `ConfigurationEtablissement` |
| Justificatifs : fichier lisible par l'étudiant et la scolarité seuls, effacé à 12 mois | plan VSC-03a, validé le 10 déc. | codé (T-07) ; son § 7 renvoie la condition légale au chef |
| Candidatures : « j'ai 18 ans, ou mon représentant légal… » | INS-01, 30 nov. (ligne 856) | plan seul |
| Conservation : année close gardée 5 ans, puis anonymisation | Q-12, 24 oct. (ligne 133) | **non codée** |

## 10. Fonctions à créer

Des propositions, sans numéro (plan, question 14) : le chef les inscrit ou non, le coordinateur les numérote.

| Fonction | Ce qu'elle comble | Taille |
|---|---|---|
| Contrat de sous-traitance type, avec le juriste | § 1, point 9 ; README, § 6 | S (document) |
| Mention d'information dans le produit, par rôle, en trois langues | § 5, information ; § 1, point 10 | M |
| Export « mes données » d'une personne | § 5, accès et portabilité ; EP-12 | M |
| Purges des durées fixées le 11 déc. (R-1 à R-13), et celle de Q-12 | registre, § 3 ; ASVS V14 | M |
| Modèle d'AIPD pré-rempli pour l'école | § 7 | M (document) |
| Procédure de violation et registre des violations de l'exploitant | § 6 | S (document) |
| Registre tenu à jour : un test compare `backend/models/` à la table du registre ; toute PR qui ajoute un modèle de données personnelles met à jour le registre | registre, § 4 | S |
| Sessions : durée maximale et règle des sessions simultanées | `v5.0.0-7.1.2`, `7.3.2` | S |
| Codes de secours avec une empreinte lente salée | `v5.0.0-6.5.2` | S |
| Antivirus des fichiers déposés par les élèves, avant la première donnée de mineur (C-2 ; revoir BIB-06) | `v5.0.0-5.4.3` | M |
| Inventaire cryptographique, politique des clés, inventaire des composants en CI | `v5.0.0-11.1.1`, `11.1.2`, `15.1.2` | S |
| Refus d'autorisation dans le journal de sécurité | `v5.0.0-16.3.2` | S |
| Aide à la saisie des textes libres (raison d'indisponibilité, motif de report), pour qu'on n'y écrive pas de santé | registre, T-04, T-05 | S |
| Retrait du code serveur non monté qui n'a pas de garde | `v5.0.0-15.2.3`, `15.3.3` | S |

Déjà prévus ailleurs, à ne pas recréer : les purges par école (audit d'isolation, I-7, lot ME-3b) ; les droits nommés et les portées (ADM-01, lots b et c) ; le test de chaque route (EP-15, PLA-04) ; l'export d'une école (EP-12, étape 5) ; le test d'intrusion (EXP-08).

## 11. Traitements de l'éditeur lui-même

Hors du registre, qui est celui du produit (plan, question 15). L'éditeur y est responsable :
- le **site public** : il ne charge rien d'un autre domaine et ne dépose aucun cookie (étude 14, M13) ; sa page de confidentialité (`vitrine/src/pages/[lang]/confidentialite.astro`) en rend compte ;
- le **questionnaire** de l'étude de terrain : aucune adresse demandée, réponses gardées 12 mois, messages 30 jours, question à la CNDP avant l'envoi général (décision du 3 déc., ligne 906) ;
- l'**instance de démonstration** du mobile (MOB-14) : données fictives seulement.

## 12. Écarts relevés, pour le coordinateur

1. **Un envoi sortant manque à `envois-sortants.md`** : le contrôle des mots de passe divulgués envoie, par défaut, un préfixe d'empreinte à un service tiers (`backend/utils/passwordHelper.js`). `SECURITY.md` dit qu'un envoi non listé est une faille : la page est à compléter (QUA-09).
2. **La politique de contenu de `/biblio/`** (`frontend/nginx.conf`, ligne 17) admet des polices Google, alors qu'`envois-sortants.md` (§ 2) dit que le site n'en charge aucune. Le code de la bibliothèque n'est pas relu : à vérifier.
3. **`decisions.md`, ligne 199** écrit VSC-08 pour la santé ; c'est VSC-14 depuis le 26 nov. (plan, question 13).
4. **Le numéro Q-12 sert deux fois** dans `decisions.md` (lignes 133 et 153).
5. **Purges sur la base par défaut seulement** (journal de sécurité, limiteurs, appel hors ligne, quiz par IA, fichiers de devoirs : `server.js`) : sans effet pour une école seule ; à reprendre avant une deuxième (I-7).

## 13. Décisions du chef

Le chef a retenu les cinq propositions le 11 déc., avec les durées R-1 à R-13 du [registre](../conformite/registre-traitements.md), § 3. Le coordinateur les reporte dans `decisions.md`.

| N° | Question | Décision (chef, 11 déc.) |
|---|---|---|
| C-1 | Qui relit ce document comme juriste, et quand ? | un juriste du droit marocain (loi 09-08, CNDP) **avant le pilote** ; le RGPD à la première école de l'UE |
| C-2 | L'antivirus, écarté pour BIB-06 le 28 nov., revient-il avant les mineurs ? | oui : avant la première donnée réelle de mineur, pour les dépôts des élèves |
| C-3 | Les journaux restent-ils sur le serveur (décision du 30 oct.) ? | oui pour le pilote ; à revoir avec le rapport d'EXP-08 |
| C-4 | Les durées R-1 à R-13 du registre | celles du registre, puis confirmées par l'école avec son juriste |
| C-5 | Le registre et la grille vieillissent : qui les tient ? | la règle de la fonction « registre tenu à jour » (§ 10), et une relecture de la grille à chaque test d'intrusion |
