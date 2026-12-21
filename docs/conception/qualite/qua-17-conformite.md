# QUA-17 · Plan de conformité (loi 09-08, RGPD, OWASP ASVS niveau 2) — conception

| | |
|---|---|
| Module | [QUA](../../plan/modules/QUA-qualite-docs.md) · documentation seule, en parallèle des blocs D et B (décision du chef du 11 déc.) |
| Mission | [qua-16-17-prd-conformite.md](../../plan/missions/qua-16-17-prd-conformite.md) |
| Branche | `doc/qua-17-conformite`, depuis `origin/main` à `79e1be90` (11 déc., 3 h 15 UTC, fusion de #478) |
| Rédigé par | Claude Code (Opus 5.5 : Fable 5.2 n'était pas disponible dans cette session), le 2026-12-11 |
| **Validé** | **par Claude20022002 le 2026-12-11** (outil de questions) : questions 1 à 18 telles que proposées ; 7 et 11 confirmées à part (défaut exploitable au chef en privé ; 24 heures) |

## 1. Objet et critère de « terminé »

Un plan de conformité, sans code. Pour chaque obligation, il dit **sa source** (article de la loi 09-08 ou du RGPD, exigence d'ASVS), **ce qui la couvre** dans Planner (fichier, test, décision datée) et **ce qui manque**. Il n'est **pas un avis juridique** : il prépare le travail d'un juriste, il ne le remplace pas.

| Document | Terminé quand |
|---|---|
| `docs/plan/conformite.md` | en tête, l'avertissement et **la liste de ce qu'un juriste doit vérifier avant la première donnée réelle de mineur** ; puis les rôles (responsable, sous-traitant), les formalités, les sous-traitants et transferts, les droits des personnes, la violation de données, l'AIPD, la synthèse ASVS par chapitre, les conditions légales déjà décidées, les fonctions à créer et les questions |
| `docs/conformite/registre-traitements.md` | chaque traitement de données personnelles a sa ligne : finalité, base légale proposée, catégories de personnes (mineurs compris), données, destinataires, durée de conservation (décidée et datée, ou « non fixée » avec une question), modèles et migrations qui le portent ; chaque modèle de `backend/models/` est rattaché à un traitement ou marqué « sans donnée personnelle » |
| `docs/conformite/asvs-5.0-niveau-2.md` | chacune des **253 exigences** des niveaux 1 et 2 d'ASVS 5.0.0 a une ligne : identifiant, résumé, verdict, preuve, manque |
| `docs/conformite/fiche-installation-modele.md` | si la question 2 est retenue : le modèle vide de ce qu'un exploitant remplit **hors du dépôt** pour une installation |

On vérifie à la relecture : dix affirmations tirées au hasard par document, leur source ouverte ; et trois contrôles par script (§ 8).

## 2. Ce qui existe

Lu sur `origin/main` à `79e1be90`.

**Le référentiel et les conditions déjà décidées.**
- Référentiel (chef, 11 déc., [decisions.md](../../plan/decisions.md), ligne 1101) : loi 09-08 et CNDP ; RGPD pour les écoles en France et dans l'UE ; ASVS niveau 2, vérifiée à la relecture et par EXP-08 ; ISO 27001 plus tard.
- **Condition légale** ([README du plan](../../plan/README.md), fin du § 6) : aucune donnée réelle de mineur avant le contrat de sous-traitance, le dossier CNDP de l'école et le test d'intrusion (EXP-08, [EXP](../../plan/modules/EXP-exploitation.md), ligne 56).
- Q-19 : les questions juridiques sont gelées, **sauf la loi 09-08** (`decisions.md`, ligne 158). Q-23 : une école qui l'exige est hébergée au Maroc (ligne 139) ; la page Sécurité du site ne nomme pas la loi tant que Q-23 n'est pas tranchée (ligne 243).
- Santé : module facultatif, éteint par défaut, ouvert après le dossier CNDP de l'école (ligne 199). IA : jamais de donnée d'élève (ligne 201, et [envois-sortants.md](../../envois-sortants.md)).
- Champs libres de l'école seulement après l'avis d'un juriste (17 nov., ligne 127).

**Les durées de conservation déjà fixées** (décision ou code) :

| Donnée | Durée | Source |
|---|---|---|
| Première ouverture d'un support (COU-05) | 90 jours | décision du 5 déc. (ligne 992) ; `backend/services/cours/lecturesSupports.js:10` |
| Questions en classe (COU-04) | 90 jours après la fin de l'année ; signalements clos 30 jours | décision du 5 déc. (ligne 998) ; `backend/services/cours/questions/purge.js` |
| Fichier d'un justificatif d'absence (VSC-03a) | 12 mois | plan VSC-03a, question 3 ; `backend/services/absences/conservation.js:9` |
| Copies de devoirs (COU-02) | 2 ans après la date limite | Q18 de COU-02 ; `backend/services/devoirs/conservation.js:8` |
| Reçus de l'appel hors ligne (MOB-08) | 12 mois | `backend/services/presences/horsLigne.js:154` |
| Journal de sécurité | 365 jours par défaut, 30 au moins | `backend/services/journalSecurite.js:105-110` |
| Sauvegardes d'avant déploiement ; archives verrouillées | 14 jours ; 30 jours | `decisions.md`, ligne 264 ; audit d'isolation, I-11 |
| Réponses du questionnaire de l'éditeur ; messages | 12 mois ; 30 jours | décision du 3 déc. (ligne 906) |

Les purges tournent par école dans `backend/services/taches/periodiques.js` (lignes 76 à 97).

**Les mécanismes déjà dans le code.**
- Anonymisation d'un compte désactivé (« loi 09-08 : fin de la durée de conservation, ou demande ») : `backend/services/desactivation/anonymisation.js` ; elle efface aussi les copies, les justificatifs et les questions. Un compte anonymisé ne reçoit plus de document : `COMPTE_ANONYMISE` (`backend/services/documents/demandes.js:139`, `delivrance.js:189`).
- Journal de sécurité sans donnée personnelle nouvelle : `backend/services/journalSecurite.js` et skill `securite-droits`, § 2, point 7.
- **Aucun export des données d'une personne ni d'une école** trouvé par recherche (`mes-donnees`, `portabilit`, `exportComplet`) : EP-12 le prévoit à l'étape 5. À confirmer pendant l'écriture.

**Les sources techniques.**
- `backend/models/` : 94 fichiers ; `backend/migrations/` : 90 migrations, la dernière `0115-justificatifs-absence.js`.
- [envois-sortants.md](../../envois-sortants.md) (QUA-09, relu le 16 nov.) : IA, push par Expo vers Google et Apple, courriel, sauvegardes chiffrées (rclone, prévues pour Backblaze B2), battement de surveillance ; § 5 : StudyLib et le quiz **non relus**.
- `deploy/` : `Caddyfile`, `vps/` (sauvegardes, `docker-compose.vps.yml`, `mysql.cnf`).
- [SECURITY.md](../../../SECURITY.md) (QUA-08) : signalement privé, 7 jours pour l'accusé, 90 jours pour le correctif.
- Skill [securite-droits](../../../.claude/skills/securite-droits/SKILL.md) : grille de relecture des droits, fichiers déposés, mobile.
- [Audit d'isolation](../plateforme/18-audit-isolation.md) (29 oct.) : canaux I-1 à I-16. Il date d'avant ME-3a et ME-3b : chaque canal est à relire contre `main`.
- Tests : 195 fichiers `*.test.js` dans `backend/`.
- Site public : pages `confidentialite`, `securite` et `mentions-legales` (`vitrine/src/pages/`).

**L'état des droits** (constats de QUA-16, `docs/plan/prd-par-role.md` sur `doc/qua-16-prd-app-flow`) : aucune route n'appelle encore `exigerDroit` (lots b et c d'ADM-01 en PR) ; documents, stages, anciens et Bibliothèque n'ont aucun droit nommé ; #437 a trois défauts de sécurité relevés par le coordinateur.

**Les textes de référence**, lus à la source :
- **Loi 09-08**, texte officiel publié au Bulletin officiel n° 5714 du 5 mars 2009, copie de la CNDP (`cndp.ma`, `Loi-09-08-Fr.pdf`, lu le 11 déc.). Articles déjà repérés : 1 (définitions, dont « données sensibles » : santé), 3 (qualité des données, durée de conservation au 1-e), 4 (consentement et ses cinq exceptions a à e), 5 (information), 7 à 9 (accès, rectification, opposition), 12 (déclaration ou autorisation préalable ; autorisation pour les données sensibles, 1-a), 21 (données sensibles), 23 (sécurité ; choix du sous-traitant, 2), 24 (mesures pour les données de santé, a à h), 25 (le sous-traitant n'agit que sur instruction), 26 (secret professionnel), 43 et 44 (transfert vers un État étranger). **Le texte ne prévoit ni notification des violations, ni règle propre aux mineurs** : à confirmer par le juriste.
- **RGPD**, règlement (UE) 2016/679, texte d'EUR-Lex : articles 4, 5, 6, 8, 9, 12 à 22, 25, 28, 30, 32 à 35, 44 à 49 ; considérant 38 (enfants).
- **ASVS 5.0.0**, version stable publiée le **30 mai 2025** ([asvs.owasp.org](https://asvs.owasp.org/), lu le 11 déc.), licence CC BY-SA 4.0. Le fichier CSV officiel (`v5.0.0`, empreinte SHA-256 `98c8fe91…cdcf680`) compte 345 exigences en 17 chapitres ; le niveau 2 comprend celles des niveaux 1 et 2 : **253**. Identifiant à citer : `v5.0.0-<chapitre>.<section>.<exigence>`.

| Chapitre | Niv. 1 + 2 | Chapitre | Niv. 1 + 2 |
|---|---|---|---|
| V1 Encodage et assainissement | 27 | V10 OAuth et OIDC | 29 |
| V2 Validation et logique métier | 11 | V11 Cryptographie | 14 |
| V3 Sécurité du site dans le navigateur | 19 | V12 Communications sûres | 9 |
| V4 API et services web | 10 | V13 Configuration | 13 |
| V5 Fichiers | 9 | V14 Protection des données | 9 |
| V6 Authentification | 35 | V15 Code et architecture sûrs | 13 |
| V7 Sessions | 18 | V16 Journaux et erreurs | 16 |
| V8 Autorisations | 7 | V17 WebRTC | 7 |
| V9 Jetons autonomes | 7 | **Total** | **253** |

**Ce qui gêne.** Trois choses. Le dépôt est public : un document qui dit « absent » pour un contrôle de sécurité est une carte des faiblesses (question 7). Ce qui est propre à une installation (pays de l'hébergeur, région des sauvegardes, contrat signé) ne peut pas y être écrit (question 2). Et les droits d'ADM-01 ne sont pas encore branchés : la grille V8 décrira surtout du « prévu ».

## 3. Questions et réponses

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Qui est responsable du traitement, qui est sous-traitant ? | **L'école est responsable** (09-08, art. 1 ; RGPD, art. 4-7). **L'exploitant de l'installation est sous-traitant** (09-08, art. 23-2 et 25 ; RGPD, art. 28). Le document décrit deux cas : installation exploitée par l'éditeur ; installation exploitée par l'école elle-même (D-01). La qualification finale est la première ligne de la liste du juriste | proposition retenue (11 déc.) | tout |
| 2 | Où écrire ce qui est propre à une installation (pays de l'hébergeur, région des sauvegardes, fournisseurs d'IA et de courriel choisis, contrat signé, numéro de déclaration CNDP) ? | Le dépôt garde **les règles et un modèle vide**, `docs/conformite/fiche-installation-modele.md` ; l'exploitant le remplit **hors du dépôt**, une fiche par installation. Les fournisseurs que le **code** nomme (Expo, Google, Apple, Backblaze B2, `api.anthropic.com`) sont cités, d'après `envois-sortants.md` | proposition retenue (11 déc.) | registre, transferts |
| 3 | Un seul fichier, ou des annexes ? | `docs/plan/conformite.md` (400 lignes au plus) et trois annexes sous `docs/conformite/` : le registre, la grille ASVS, le modèle de fiche d'installation. La grille, à une ligne par exigence, fera environ 300 lignes | proposition retenue (11 déc.) | tout |
| 4 | La grille ASVS : à quel grain, et dans quelle langue ? | **Une ligne par exigence** (253), pour qu'EXP-08 s'en serve. Identifiant `v5.0.0-x.y.z`, **résumé en français** de 15 mots au plus, lien vers le texte officiel ; pas de copie du texte anglais (licence CC BY-SA 4.0 : attribution en tête). Une synthèse par chapitre dans `conformite.md` | proposition retenue (11 déc.) | grille |
| 5 | Quels verdicts ? | Six : **prouvé** (code et test cités) ; **couvert** (code lu, sans test) ; **en partie** ; **absent** ; **prévu** (PR ou plan validé, avec son numéro) ; **sans objet** (une phrase qui le justifie). Seul `main` couvre : une PR ouverte est « prévu » | proposition retenue (11 déc.) | grille, registre |
| 6 | Les chapitres V10 (OAuth, OIDC) et V17 (WebRTC) ? | **V17 sans objet** : aucun WebRTC dans `backend/`, `frontend/src/`, `mobile/src/` (recherche du 11 déc.). **V10 évalué** pour la partie « fournisseur OIDC » (`backend/services/oidc/`, qui sert le quiz) ; la partie « client » est sans objet. Si le quiz reste éteint pour le pilote (D-04), la synthèse le dit | proposition retenue (11 déc.) | grille |
| 7 | Un défaut trouvé en écrivant, dans un dépôt public ? | La grille dit « absent » **au niveau du contrôle**, sans scénario d'attaque, sans route ni paramètre. Un défaut exploitable sur `main` vous est signalé **en privé**, dans ce fil (et par le signalement privé de GitHub si vous le voulez, `SECURITY.md`), et n'entre dans le dépôt qu'après son correctif. Les défauts de #437 sont cités par le numéro de la PR seul | proposition retenue (11 déc.) | grille |
| 8 | Le registre : à quel grain ? Et la base légale, qui la choisit ? | **Un traitement par finalité** (inscription, emploi du temps, appel, justificatifs, devoirs, notes, documents, stages, IA, notifications, sécurité des comptes…), environ 20 à 30 ; une table de correspondance « modèle → traitement » en annexe couvre les 94 fichiers. La base légale est une **proposition** parmi les exceptions de l'art. 4 (a à e) et de l'art. 6 du RGPD, marquée « à confirmer par l'école et son juriste » | proposition retenue (11 déc.) | registre |
| 9 | Une durée de conservation qui n'a pas été décidée ? | Écrite **« non fixée »**, jamais inventée. Chacune devient une question numérotée du document, avec une proposition. Les durées du § 2 sont reprises avec leur source | proposition retenue (11 déc.) | registre |
| 10 | Les mineurs, alors que le pilote est le supérieur ? | Tout traitement qui touche des étudiants est marqué **« mineurs possibles »** : un étudiant de 17 ans existe (la case d'INS-01 : « j'ai 18 ans, ou mon représentant légal… », décision du 30 nov.). Le scolaire (VSC, familles) est inscrit au registre, marqué « pas encore codé » quand c'est le cas | proposition retenue (11 déc.) | registre, juriste |
| 11 | La violation de données : qui prévient qui, en combien de temps ? | La loi 09-08 ne prévoit pas de notification (lecture du texte, à confirmer par le juriste et contre les délibérations de la CNDP). RGPD : le responsable prévient l'autorité **en 72 heures** (art. 33-1) et les personnes si le risque est élevé (art. 34) ; le sous-traitant prévient le responsable « dans les meilleurs délais » (art. 33-2). Proposition : **l'exploitant prévient l'école dans les 24 heures** après la découverte, quel que soit le pays ; côté éditeur, vous seul (seul à toucher le serveur) ; chacun tient son registre des violations (art. 33-5) | proposition retenue (11 déc.) | § violation |
| 12 | Faut-il une AIPD ? Et qui la fait ? | **Oui** pour les justificatifs d'absence (une donnée de santé est possible : 09-08, art. 1-3, 12-1-a, 21, 24 ; RGPD, art. 9 et 35) et pour les données d'élèves mineurs du scolaire (personnes vulnérables, critères du CEPD). Le document donne **le plan** de l'AIPD (étapes, contenu, qui fait quoi) ; l'AIPD elle-même revient à l'école, responsable. Un **modèle pré-rempli** fourni par Planner est une fonction à créer | proposition retenue (11 déc.) | § AIPD |
| 13 | La santé : VSC-08 ou VSC-14 ? `decisions.md` (ligne 199) écrit VSC-08, mais VSC-08 est devenu « évaluations, crédits et jurys » et l'infirmerie a pris VSC-14 le 26 nov. ([README du plan](../../plan/README.md), § 2) | **VSC-14** pour la santé. VSC-08 (notes) est traité comme une donnée d'élève, non sensible au sens de l'art. 1-3. L'écart est signalé au coordinateur, qui tient `decisions.md` | proposition retenue (11 déc.) | § AIPD |
| 14 | Les fonctions à créer : avec un numéro ? | **Sans numéro** : « à créer », avec un nom, une taille et la ligne de la grille ou du registre qu'elle comble. Vous les inscrivez ou non ; le coordinateur numérote | proposition retenue (11 déc.) | § fonctions |
| 15 | Les traitements de l'éditeur lui-même (site vitrine, questionnaire du 3 déc., instance de démonstration MOB-14) ? | Hors du registre, qui est celui du **produit** (l'école responsable). Une section courte les liste, avec un renvoi à la page `confidentialite` du site ; l'éditeur y est responsable | proposition retenue (11 déc.) | registre |
| 16 | StudyLib et le quiz, dont le code est dans d'autres dépôts ? | Inscrits au registre d'après ce que Planner leur passe et ce que `docker-compose` montre, marqués **« code non relu »** (comme `envois-sortants.md`, § 5). La grille ASVS ne porte que sur ce dépôt | proposition retenue (11 déc.) | registre, grille |
| 17 | Le lien dans le tableau du README du plan et la ligne du fichier du module, que la branche de QUA-16 touche aussi ? | Rien sur ces deux fichiers avant la fusion de QUA-16. Après, je fusionne `origin/main` dans cette branche (sans réécriture), puis j'ajoute le lien et je mets à jour la ligne QUA-17 | proposition retenue (11 déc.) | — |
| 18 | Quand `main` change pendant l'écriture ? Et la livraison ? | Écrit contre `79e1be90`, inscrit en tête ; remis à jour une fois sur le `main` du moment avant la relecture, avec le nouveau SHA. **Un commit par document**, dans l'ordre : registre, grille, modèle de fiche, puis `conformite.md` qui les résume ; je vous préviens à chaque document. Une seule PR, relue par le coordinateur | proposition retenue (11 déc.) | — |

## 4. Solution

**Méthode du registre** (question 8).
1. Lister les 94 fichiers de `backend/models/`. Pour chacun : contient-il une donnée qui désigne une personne (directement ou par un identifiant) ? Lesquelles ? Une donnée sensible (santé, art. 1-3) ? La migration qui a créé la table (`backend/migrations/`) donne la date et la fonction.
2. Regrouper les modèles par **finalité**, d'après la fonction qui les a créés (fichier du module, plan de conception).
3. Pour chaque traitement : personnes concernées (étudiant, mineur possible, enseignant, vacataire, personnel, candidat, famille), destinataires (rôles d'ADM-01, `adm-01-roles-habilitations.md`, § 4.2 ; envois de `envois-sortants.md`), durée (§ 2 ou « non fixée »), base proposée, ce qui efface (purge, anonymisation) et sa preuve (fichier, test).
4. Contrôle par script : chaque modèle apparaît une fois dans la table de correspondance.

**Méthode de la grille ASVS** (questions 4 à 7).
1. Partir du CSV officiel de la `v5.0.0` (253 lignes de niveau 1 et 2), empreinte notée en tête de l'annexe.
2. Pour chaque exigence : chercher le contrôle dans le code (`backend/middleware/`, `services/`, `config/`, `deploy/`, `frontend/`, `mobile/src/`), puis le test qui le prouve ; relire le skill `securite-droits` et l'audit d'isolation canal par canal pour V4, V8 et V14.
3. Verdict, preuve (fichier:ligne, test), manque en une phrase, fonction qui le comblera (existante, ou « à créer »).
4. Contrôle par script : chaque identifiant de niveau 1 et 2 apparaît une fois dans la grille, aucun de niveau 3.

```mermaid
flowchart LR
    subgraph Sources
        T[Textes officiels<br/>loi 09-08, RGPD, ASVS 5.0.0]
        C[Code sur main<br/>models, migrations, middleware,<br/>services, deploy, tests]
        D[Décisions datées<br/>README § 6, decisions.md,<br/>plans visés]
        E[envois-sortants.md,<br/>SECURITY.md, securite-droits,<br/>audit d'isolation]
    end
    C --> R[Annexe : registre<br/>des traitements]
    D --> R
    E --> R
    T --> G[Annexe : grille<br/>ASVS niveau 2]
    C --> G
    E --> G
    R --> F[Annexe : modèle de<br/>fiche d'installation]
    R --> P[conformite.md]
    G --> P
    T --> P
    P --> J[Liste du juriste, en tête]
    P --> N[Fonctions à créer<br/>et questions au chef]
    G -.-> X[EXP-08 s'appuie<br/>sur la grille]
```

**Structure de `docs/plan/conformite.md`.**
1. Avertissement : ce document n'est pas un avis juridique ; SHA de `main`, date, textes lus et leur date.
2. **Ce qu'un juriste doit vérifier avant la première donnée réelle de mineur**, en liste numérotée. Au moins : la qualification responsable et sous-traitant, pour chaque mode d'hébergement ; le texte en vigueur (loi 09-08, décret 2-09-165, délibérations de la CNDP sur l'enseignement ; vérifier qu'aucune réforme n'a été adoptée depuis 2009) ; les formalités de l'école par traitement (art. 12), l'autorisation pour la santé (art. 12-1-a, 21) ; les transferts hors du Maroc (art. 43 et 44 : hébergeur, sauvegardes, Expo, Google, Apple, IA, courriel) ; qui consent et qui exerce les droits d'un mineur ; les bases légales proposées ; les durées face aux archives scolaires obligatoires ; les clauses du contrat de sous-traitance (09-08, art. 23-2 et 25 ; RGPD, art. 28-3) ; le texte de l'information des personnes (art. 5 ; RGPD, art. 13 et 14) ; l'obligation de notifier une violation au Maroc ; l'AIPD ; l'application du RGPD à une école hors de l'UE qui reçoit des étudiants de l'UE (art. 3).
3. Les rôles : école, exploitant, éditeur, fournisseurs (question 1).
4. Les formalités : CNDP (art. 12, 15) et RGPD (art. 30) ; renvoi au registre.
5. Sous-traitants et transferts : un tableau par envoi de `envois-sortants.md` et par service de `deploy/` : données, pays possible, base du transfert à vérifier, ce qui l'éteint.
6. Droits des personnes : information, accès, rectification, opposition, effacement et anonymisation, export (EP-12), limitation ; pour chacun, l'article, ce qui existe (fichier), ce qui manque.
7. Violation de données : la procédure (question 11), en diagramme de séquence.
8. AIPD : quand, pour quoi, son plan (question 12).
9. ASVS niveau 2 : synthèse par chapitre (nombre par verdict), renvoi à la grille.
10. Conditions légales déjà décidées et leur état (README, § 6 ; Q-19 ; Q-23 ; santé ; IA).
11. Fonctions à créer (question 14).
12. Écarts relevés (pour le coordinateur) ; questions nouvelles, numérotées, chacune avec sa proposition.

## 5. Fichiers créés ou modifiés

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `docs/conception/qualite/qua-17-conformite.md` | créé | ce plan | 200 lignes |
| `docs/conformite/registre-traitements.md` | créé | registre et table « modèle → traitement » | 250 lignes |
| `docs/conformite/asvs-5.0-niveau-2.md` | créé | grille de 253 exigences | 300 lignes |
| `docs/conformite/fiche-installation-modele.md` | créé (question 2) | modèle vide, rempli hors du dépôt | 60 lignes |
| `docs/plan/conformite.md` | créé | le plan de conformité | 400 lignes au plus |
| `docs/plan/README.md` (tableau des documents) | modifié, après la fusion de QUA-16 | un lien | 1 ligne |
| `docs/plan/modules/QUA-qualite-docs.md` (ligne QUA-17) | modifié, après la fusion de QUA-16 | état | 1 ligne |
| `docs/sessions/2026-12-11-doc-qua-17-conformite.md` | créé | fiche de session | — |

Rien d'autre : ni code, ni `suivi.md`, ni `decisions.md`, ni `envois-sortants.md`, ni `SECURITY.md`. Une correction de l'un d'eux devient une question.

## 6. Données et migration

Aucune. Pas de numéro de migration.

## 7. Sécurité, isolation et exigences produit

- **Dépôt public** : aucune donnée réelle, aucun nom d'école cliente, aucune adresse IP, aucun domaine réel, aucune région ni aucun compte réel d'un fournisseur (question 2). Les exemples sont fictifs.
- **Carte des faiblesses** : question 7. La grille reste au niveau du contrôle.
- EP-12 (export, isolation), EP-13 (envois sortants), EP-14 (contrôles toujours actifs), EP-15 (routes sans connexion) entrent dans la grille comme preuves ou manques.
- Canaux d'isolation I-1 à I-16 : relus contre `main` pour V8 et V14.

## 7 bis. Ce que disent les études

Public servi d'abord : **le supérieur** (pilote, décision du 7 déc.) ; le registre reste neutre (mineurs et scolaire inscrits, question 10).

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| M3 | contrôles éteints par défaut ([14](../../etude-marche/14-reprendre-et-depasser.md), § 3) | appliquée | EP-14 est une preuve ou un manque de la grille (V8, V13) |
| M4 | route ouverte sans connexion | appliquée | EP-15 ; V4 et V8 de la grille |
| M5 | fuite des fiches d'élèves entre comptes | appliquée | EP-12, audit d'isolation ; V8 |
| M6 | données envoyées à l'éditeur en cachette | appliquée | `envois-sortants.md` est la source des transferts |
| M13 | traceurs avant tout consentement | appliquée | le registre le note pour le site et l'application ; V3 |
| § 4, points 2 et 3 | « aucune donnée chez l'éditeur sans le dire », « isolation testée » | appliquée | ces deux promesses deviennent des lignes vérifiées du plan de conformité |

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| A. Élève sans téléphone ni ordinateur | sans objet : document interne, sans écran | — |
| B. Connexion lente ou coupée | sans objet : fichiers Markdown du dépôt | — |
| C. Ce qu'a l'école | sans objet ; les documents s'impriment tels quels | — |

## 8. Tests

Pas de code, donc pas de test du produit. Trois contrôles par script, gardés hors du dépôt et décrits dans la fiche de session :
1. chaque chemin de fichier cité existe sur le SHA de `main` inscrit en tête ;
2. chaque fichier de `backend/models/` apparaît une fois dans la table de correspondance du registre ;
3. chaque exigence de niveau 1 et 2 du CSV officiel de la `v5.0.0` apparaît une fois dans la grille, et aucune de niveau 3.

Plus une recherche, à la main, de tout nom d'école, adresse IP ou domaine réel dans les fichiers de la branche (`scripts/verifier-neutre.mjs` ne lit pas `docs/`).

## 9. Étapes de livraison

1. Ce plan, commité seul ; validation du chef.
2. Le registre des traitements (annexe), commité ; le chef est prévenu.
3. La grille ASVS (annexe), commitée ; le chef est prévenu. Tout défaut exploitable trouvé : au chef, en privé (question 7).
4. Le modèle de fiche d'installation (annexe), commité.
5. `docs/plan/conformite.md`, commité.
6. Remise à jour sur le `main` du moment ; après la fusion de QUA-16 : lien du README et ligne du module (question 17).
7. Fiche de session, commitée ; commandes au chef ; relecture du coordinateur.

## 10. Risques et retour arrière

- **Lu comme un avis juridique** : l'avertissement est en tête, et chaque base légale est une proposition.
- **Carte des faiblesses publique** : question 7.
- **Erreur de lecture d'un texte** : chaque article est cité avec son numéro et le lien vers le texte officiel, pour que le juriste vérifie vite.
- **Vieillissement** : le registre et la grille datent d'un SHA. Une fonction à créer proposera de les tenir à jour, comme `envois-sortants.md` (toute PR qui ajoute un modèle de données personnelles met à jour le registre).
- **Taille** (L) : si la grille dépasse 400 lignes, elle se coupe en deux fichiers par groupe de chapitres, sans autre changement.
- Retour arrière : documents seuls, un `git revert` suffit.

## 11. Hors périmètre

- L'avis juridique lui-même, le contrat de sous-traitance, le dossier CNDP de l'école, l'AIPD réelle d'une école.
- ISO 27001 (plus tard, si un client l'exige).
- Le test d'intrusion (EXP-08), qui s'appuiera sur la grille.
- Le code de StudyLib et du quiz.
- Toute correction de code : un manque devient une fonction à créer.
