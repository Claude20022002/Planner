---
name: protection-donnees
description: Relire ou concevoir, sur Planner, tout plan ou toute PR qui crée, lit, garde, envoie ou efface une donnée personnelle (loi 09-08 au Maroc ; RGPD pour une école de l'Union européenne). À utiliser avant de viser un plan ou de déclarer prête une branche qui ajoute un modèle, une migration ou une colonne qui désigne une personne, une route qui lit les données d'un autre compte, un envoi sortant, une ligne de journal, un export, une purge ou une anonymisation, un fichier déposé, un champ de texte libre, une nouvelle trace d'usage, ou qui touche des élèves mineurs ou une donnée de santé. Complète securite-droits (qui peut y toucher) et juridique. Ce n'est pas un avis juridique.
---

# Protection des données personnelles sur Planner

> **Ce skill n'est pas un avis juridique.** Il dit ce que l'équipe vérifie et où le prouver. Une question de droit ne se tranche pas ici : vous la posez au chef, qui la soumet au juriste (`docs/plan/conformite.md`, § 1 ; décision C-1 du 11 déc. : un juriste du droit marocain relit avant le pilote).

Planner garde des données d'étudiants, parfois de mineurs, parfois de santé, et son dépôt est **public**. Ce skill dit **où regarder** et **quoi prouver**. `securite-droits` répond à « qui peut y toucher ? » ; ce skill répond à « pourquoi la garder, combien de temps, où part-elle, comment s'efface-t-elle ? ». Il ne remplace ni le plan validé, ni le visa du chef pour le légal (AGENTS.md, « Qui décide »).

## 1. Le cadre, en renvois

Les règles et les chiffres vivent dans les documents de QUA-17. Ce skill les cite ; il ne les recopie pas. Lisez la section citée avant de conclure.

| Sujet | Où le lire |
|---|---|
| Les textes (loi 09-08, RGPD, ASVS 5.0.0) et les articles lus | `docs/plan/conformite.md`, tableau d'en-tête |
| Ce qu'un juriste doit vérifier avant la première donnée réelle de mineur | `conformite.md`, § 1 (quatorze points) |
| Qui est responsable (l'école), qui est sous-traitant (l'exploitant) | `conformite.md`, § 2 |
| Chaque traitement, sa finalité, sa base proposée, ses destinataires, sa durée | `docs/conformite/registre-traitements.md`, § 1 et 2 (T-01 à T-21) |
| Les durées décidées le 11 déc. (R-1 à R-13) | registre, § 3 |
| Quel modèle relève de quel traitement | registre, § 4 |
| Sous-traitants et transferts hors du pays de l'école | `conformite.md`, § 4 ; `docs/envois-sortants.md` |
| Droits des personnes : ce qui existe, ce qui manque | `conformite.md`, § 5 |
| Violation de données (l'exploitant prévient l'école dans les 24 heures) | `conformite.md`, § 6 |
| Analyse d'impact (AIPD) | `conformite.md`, § 7 |
| Exigences ASVS sur la protection des données | `docs/conformite/asvs-5.0-niveau-2.md`, chapitre V14 |
| Conditions légales déjà décidées | `conformite.md`, § 9 ; `docs/plan/README.md`, fin du § 6 |
| Ce que l'exploitant écrit hors du dépôt (pays, fournisseurs, déclaration CNDP) | `docs/conformite/fiche-installation-modele.md` |

Trois principes de la loi 09-08 tiennent toute la grille (art. 3-1) : une **finalité** déterminée (b), des données **non excessives** pour elle (c), une **durée** qui n'excède pas ce qu'elle demande (e). Le RGPD dit la même chose (art. 5-1-b, c et e) et demande d'y penser **dès la conception** (art. 25).

## 2. Grille de relecture

Pour chaque modèle, colonne, route, tâche planifiée ou envoi touché, répondez par une preuve : `fichier:ligne`, un test, ou une décision datée. « Sans objet » se justifie en une phrase.

1. **Registre.** À quel traitement (T-xx) la donnée appartient-elle ? Le modèle figure dans la table du registre (§ 4). S'il est nouveau, **la même PR** ajoute sa ligne, et un traitement nouveau si la finalité l'est (décision C-5 du 11 déc.). Preuve : le diff du registre. Le coordinateur met le registre dans le périmètre de la fiche de mission.
2. **Finalité et base légale.** La finalité tient en une phrase. Si elle est nouvelle, le plan propose une base au format du registre (lettre de l'art. 4 de la loi 09-08, puis de l'art. 6-1 du RGPD), marquée « à confirmer par l'école ». Réutiliser une donnée pour autre chose (statistiques, IA, communication) est une **finalité nouvelle** (art. 3-1-b). Le consentement n'est une base que s'il se retire sans perte pour la personne (modèle : T-17).
3. **Minimisation.** Chaque colonne nouvelle sert la finalité (art. 3-1-c). À refuser sans raison écrite : date de naissance complète quand l'âge ou l'année suffit, numéro d'identité nationale, adresse postale, photo, position, contacts ou empreinte du téléphone. Pas de **champ libre** nouveau sans besoin (les champs libres de l'école attendent l'avis d'un juriste, décision du 17 nov.) ; un champ libre qui existe dit à l'écran de ne pas y écrire de santé (`conformite.md`, § 10). Une réponse d'API ne renvoie que les champs dont l'écran a besoin.
4. **Durée et purge.** Le plan donne la durée, avec sa source (registre, § 3, ou décision datée). **Un plan sans durée n'est pas visé** : une question au chef suffit. La purge tourne **par école** (`backend/services/taches/periodiques.js`), jamais sur la seule base par défaut (registre, § 5 ; I-7). Un test prouve qu'une donnée plus vieille que la durée part et qu'une plus jeune reste (modèles : `backend/tests/utils/conservation.test.js`, `backend/tests/integration/devoirsFichierConservation.test.js`). Un fichier de MinIO part avec sa ligne.
5. **Mineurs et santé.**
   - Aucune donnée réelle de mineur avant le contrat de sous-traitance, le dossier CNDP de l'école et le test d'intrusion (README du plan, § 6). Les données d'essai sont fictives.
   - La santé est une **donnée sensible** (loi 09-08, art. 1-3 et 21 ; RGPD, art. 9) : autorisation de la CNDP demandée par l'école, mesures de l'art. 24. Le module santé (VSC-14) est éteint par défaut ; un justificatif d'absence suit T-07.
   - Une fonction qui vise des mineurs ou la santé demande un **visa distinct du chef** (règle de COU-04 et COU-05, 5 déc.).
   - Une **trace d'usage** nouvelle (première ouverture, sortie de l'onglet, appareil lié, position) : la personne en est informée, la trace est proportionnée ; c'est un point pour le juriste (`conformite.md`, § 1, point 13).
6. **Envois sortants.** Toute donnée qui quitte l'installation figure dans `docs/envois-sortants.md` et dans le résumé des envois au démarrage (`backend/services/envois/resumeEnvois.js` ; test `backend/tests/utils/resumeEnvois.test.js`), dans la même PR (EP-13). Rien ne part sans réglage, et la destination est explicite (QUA-10). **L'IA ne reçoit aucune donnée d'élève** (README du plan, § 5) : un test lit le corps envoyé et n'y trouve ni nom, ni identifiant, ni note, ni présence (modèle : idées de projet, T-18). Un fournisseur nouveau est un sous-traitant ultérieur, et un transfert s'il est hors du pays de l'école (`conformite.md`, § 4) : point pour le juriste.
7. **Droits des personnes** (`conformite.md`, § 5).
   - **Accès** : la personne voit ses données, ou le plan dit où elle les trouvera.
   - **Effacement** : l'anonymisation (`backend/services/desactivation/anonymisation.js`) efface ou détache la donnée nouvelle ; sinon le plan dit pourquoi elle reste (historique sans nom). Test : `backend/tests/integration/desactivation.test.js`.
   - **Export** : la donnée nouvelle est nommée dans le plan, pour l'export de la personne et celui de l'école quand EP-12 sera codé.
   - **Rectification et opposition** : qui corrige ; un interrupteur de l'école si la fonction est facultative.
   - Un compte anonymisé ne reçoit plus de document (`COMPTE_ANONYMISE`, `backend/services/documents/demandes.js`).
8. **Journaux.** Aucune donnée personnelle nouvelle dans un journal : codes, identifiants techniques et dates, jamais un nom, un motif, un contenu de fichier, un corps de courriel, un jeton ou un lien secret (`securite-droits`, § 2, point 7 ; QUA-12 pour les courriels). Cela vaut aussi pour la console (`console.log` d'un compte entier). En production, un 500 ne renvoie que « Erreur serveur » (`backend/middleware/errorHandler.js`). Tests : `backend/tests/integration/journalSecurite.test.js`, `backend/tests/architecture/journalSecuriteService.test.js`.
9. **AIPD.** Si la fonction touche la santé, des mineurs, une trace d'usage ou tous les élèves d'une école, le plan le dit et renvoie à `conformite.md`, § 7. L'AIPD revient à l'école ; le plan liste ce que la fonction change dans ses quatre parties : description, nécessité, risques, mesures.

## 3. Cas fréquents

- **Fichier déposé** : `securite-droits`, § 3, pour le stockage, le type et l'accès ; ici, la durée et la purge (point 4) et l'effacement à l'anonymisation (point 7). Antivirus sur les dépôts des élèves avant la première donnée réelle de mineur (C-2).
- **Export** (CSV, PDF, impression) : il ne contient que ce que la personne qui exporte a le droit de voir ; un CSV est protégé contre les formules (README du plan, § 5).
- **Notification et courriel** : le contenu est-il nécessaire hors de l'application ? Le push reste générique par défaut (`PUSH_CONTENU`, `envois-sortants.md`).
- **Données d'essai, captures, démonstration** : fictives, toujours (`scripts/college-fictif.mjs` ; instance de démonstration du mobile, MOB-14). Aucune capture d'écran avec une donnée réelle.
- **Une personne demande l'accès à ses données ou leur effacement** : un agent ne touche pas au serveur. La demande va au chef, qui la transmet à l'école, responsable du traitement.
- **Un incident** (donnée exposée, fuite possible) : rien dans le dépôt ni dans une PR ; le chef, en privé, tout de suite. La suite est au § 6 de `conformite.md`.

## 4. Ce qu'on rend

- Un **verdict** : « bloquant », « à corriger après fusion » ou « bon ».
- **Bloquant** : (a) un modèle de données personnelles absent du registre ; (b) un envoi sortant absent d'`envois-sortants.md` ; (c) une donnée personnelle nouvelle dans un journal ; (d) une donnée d'élève envoyée à l'IA ; (e) une donnée de santé ou de mineur sans le visa du chef ; (f) un plan qui ne dit pas la durée de conservation. Une purge décidée mais pas codée, que le plan renvoie à un lot nommé : « à corriger après fusion ».
- Chaque défaut : `fichier:ligne`, ce qui arrive à la personne concernée, le correctif en une ligne, et le **test** qui le prouvera.
- Les **points pour le juriste** : le numéro du § 1 de `conformite.md` qu'ils touchent, ou un point nouveau que le coordinateur y fait ajouter. Vous posez la question ; vous ne la tranchez pas.
- Ce qui a été vérifié et tient, pour ne pas le relire deux fois.
- Jamais dans le dépôt : une donnée réelle ; un défaut exploitable, qui va au chef en privé (décision du 11 déc.).
- Le dernier mot sur une donnée de santé, de mineur, un transfert ou une durée revient **au chef**.
