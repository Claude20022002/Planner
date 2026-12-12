# Mission · QUA-16 et QUA-17 · PRD par rôle, app flow, design brief, feuille de route et plan de conformité

| | |
|---|---|
| État | **close** le 2026-12-11 : QUA-16 (#482), QUA-17 (#485) et QUA-17d (#486, clôture #491) fusionnées |
| Agent | Claude (VS Code), session neuve |
| Modèle recommandé | le plus capable disponible (Claude Fable 5.2, sinon Opus 5.5) : la tâche est large, et QUA-17 touche la sécurité et le légal |
| Attribuée le | 2026-12-11, par le coordinateur ; accord du chef : oui, le 2026-12-11 (outil de questions, vers 1 h 10) |
| Module et chantier | [QUA](../modules/QUA-qualite-docs.md) · documentation seule, en parallèle des blocs D et B (décision du chef du 11 déc.) |
| Fonctions | **QUA-16** : le produit décrit rôle par rôle (a : PRD par rôle ; b : app flow ; c : design brief court et feuille de route remise à jour) · taille L · **QUA-17** : plan de conformité (loi 09-08, RGPD, OWASP ASVS niveau 2) · taille L |
| Branches | `doc/qua-16-prd-app-flow`, puis `doc/qua-17-conformite`, chacune depuis `origin/main` |
| Dossiers de travail | `..\travaux-planner\qua-16-prd-app-flow`, puis `..\travaux-planner\qua-17-conformite` |
| Plan de conception | à écrire, un plan court par fonction (`docs/conception/qualite/qua-16-prd-app-flow.md`, `docs/conception/qualite/qua-17-conformite.md`) · validé par **le chef** (choix de produit, sécurité et légal) |

## Critère de « terminé »

**QUA-16**
- `docs/plan/prd-par-role.md` : pour **chacun des douze rôles** d'ADM-01 (avenant du 6 déc.), ce qu'il peut faire sur le site et sur l'application. Pour chaque fonction : son identifiant (`EDT-06`, `DOC-03`…), le droit nommé qui la garde, la plateforme (site, mobile, les deux), et son état réel (fait sur `main`, PR ouverte, à faire, reporté). Puis les fonctions sans rôle, et les rôles sans fonction.
- `docs/plan/app-flow.md` : les écrans et leurs enchaînements, rôle par rôle, du site (`frontend/src/App.jsx`, `routes/`, `components/layouts/navigation.jsx`) et de l'application (`mobile/src/app/`, routes d'expo-router), en diagrammes mermaid ; l'entrée (connexion, premier mot de passe, choix de l'école), les liens des alertes, les états vides, d'erreur et hors ligne. L'application est décrite **telle qu'elle est sur `main`** ; la version C (#457) est signalée à part, sans la recopier.
- `docs/plan/design-brief.md` : deux pages au plus, qui renvoient aux sources (`regles-interface.md`, UIX-10, `shared/charte/`, EP-2 à EP-19) sans les recopier : pour qui, le ton, ce qui est interdit, comment vérifier.
- `docs/plan/feuille-de-route.md` remise à jour : les blocs A à E (7 déc.), l'ordre D puis B (10 déc.), C en pause, A plus tard ; ce qui reste pour le pilote, bloc par bloc, d'après `suivi.md` et les modules.
- Chaque affirmation renvoie à sa source (fichier et ligne, ou décision datée). Aucune fonction ni aucun choix de produit inventés : ce qui manque devient une **question numérotée, avec sa proposition**.

**QUA-17**
- `docs/plan/conformite.md`, avec, pour chaque obligation : sa source (article de la loi 09-08 ou du RGPD, exigence d'ASVS), ce qui la couvre dans Planner (fichier, test, décision), et ce qui manque.
  - **Registre des traitements** : chaque traitement de données personnelles (d'après `backend/models/` et les migrations), sa finalité, sa base légale, les catégories de personnes (dont les mineurs), les destinataires et sa **durée de conservation**. Reprendre les durées déjà décidées (exemples : 90 jours pour COU-05, 12 mois pour les justificatifs de VSC-03a).
  - **Sous-traitants et transferts hors du Maroc ou de l'UE**, d'après `docs/envois-sortants.md` (QUA-09) et `deploy/` : sauvegardes, IA, courriel, supervision.
  - **Droits des personnes** : accès, rectification, export (EP-12), effacement et anonymisation (`COMPTE_ANONYMISE`), opposition.
  - **Violation de données** : qui prévient qui, et en combien de temps (72 h du RGPD ; ce que demande la CNDP).
  - **AIPD** des données d'élèves et de santé (justificatifs, VSC-08) : faut-il une AIPD, et son plan.
  - **ASVS niveau 2** : la version en vigueur, à vérifier à la source officielle de l'OWASP. Chaque chapitre est couvert, en partie, absent ou sans objet, avec les preuves (skill `securite-droits`, audit d'isolation, tests). EXP-08 (test d'intrusion) s'appuie sur cette grille.
  - Les **conditions légales déjà décidées** (README, § 6 : contrat de sous-traitance, dossier CNDP de l'école, EXP-08 avant toute donnée réelle de mineur ; Q-19 ; Q-23 sur la page Sécurité), et les **fonctions à créer** pour combler les manques. Ce sont des propositions, que le chef inscrit ou non.
- Le document dit clairement qu'il **n'est pas un avis juridique** : la liste de ce qu'un juriste doit vérifier avant la première donnée réelle de mineur est en tête.

## Périmètre d'écriture

L'agent peut modifier :

- `docs/plan/prd-par-role.md`, `docs/plan/app-flow.md`, `docs/plan/design-brief.md`, `docs/plan/feuille-de-route.md` (QUA-16) ;
- `docs/plan/conformite.md`, et des annexes sous `docs/conformite/` si le registre est trop long (QUA-17) ;
- `.claude/skills/protection-donnees/SKILL.md`, `.claude/skills/juridique/SKILL.md` et leur ligne dans `.claude/skills/SOURCES.md` (QUA-17d, décision du chef du 11 déc.) ;
- `docs/conception/qualite/qua-16-prd-app-flow.md` et `docs/conception/qualite/qua-17-conformite.md` (les plans) ;
- dans `docs/plan/README.md`, **le seul tableau des documents** (en tête), pour y ajouter un lien par document neuf ;
- `docs/plan/modules/QUA-qualite-docs.md` (lignes QUA-16 et QUA-17) et ses fiches de session.

L'agent ne touche pas :

- le code (`backend/`, `frontend/`, `mobile/`, `vitrine/`, `shared/`, `solver/`, `deploy/`) : il le lit seulement ;
- `docs/plan/suivi.md` et `docs/plan/decisions.md` (tenus par le coordinateur) ;
- `docs/conception/administration/adm-01-*.md`, `regles-interface.md`, `docs/envois-sortants.md`, `SECURITY.md` : il les cite, il ne les change pas ; une correction devient une question ;
- tout le reste : s'il doit en sortir, il s'arrête et le demande.

## Ce qui est déjà décidé

- **QUA-17d, skills juridiques** (chef, 11 déc., vers 10 h 40) : après les documents de QUA-17, deux skills sur la branche `doc/qua-17d-skills-juridiques` (depuis `origin/main` une fois QUA-17 fusionnée, sinon depuis `doc/qua-17-conformite`) : **`protection-donnees`** (loi 09-08 et RGPD ; quand l'appliquer : tout plan ou toute PR qui crée, lit, garde, envoie ou efface une donnée personnelle ; grille : registre, base légale, minimisation, durée, mineurs et santé, envois sortants, droits des personnes, journaux, AIPD) et **`juridique`** (pages légales, CGU et CGV, contrat de sous-traitance, licences des dépendances et des médias, prospection commerciale, propriété intellectuelle). Même forme que `securite-droits` (description qui dit quand s'en servir, grille à prouver par fichier:ligne). Ils **renvoient** à `conformite.md` et `docs/conformite/` sans les recopier, et disent qu'ils ne sont pas un avis juridique. Plan court au chef avant d'écrire.

- Référentiel (chef, 11 déc.) : **loi 09-08** et CNDP ; **RGPD** pour les écoles en France et dans l'UE ; **OWASP ASVS niveau 2** ; ISO 27001 plus tard, seulement si un client l'exige.
- Les cinq documents s'écrivent maintenant, en parallèle du mobile et d'ADM-01 ; documentation seule.
- Les douze rôles et leurs droits : ADM-01, plan validé le 6 déc. avec son avenant.
- Le dépôt est **public** : aucune donnée réelle, aucun nom d'école cliente, aucune adresse IP, aucun secret (décision du 7 nov.). Les exemples sont fictifs.
- Les règles d'écriture du projet : phrases courtes, en français, sans jargon inutile, chaque affirmation sourcée.

## Questions en attente

| N° | Question | Proposition | À qui |
|---|---|---|---|
| — | (l'agent les pose dans ses plans) | | chef |

## Prompt à donner à l'agent

```text
Tu travailles sur Planner. Ta mission : QUA-16 (PRD par rôle, app flow, design brief, feuille de route) puis QUA-17 (plan de conformité : loi 09-08, RGPD, OWASP ASVS niveau 2), module QUA.
Modèle : le plus capable que tu as (Fable 5.2, sinon Opus 5.5) ; dis-le au chef si ce n'est pas le cas.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md (sur origin/main), puis ta fiche :
docs/plan/missions/qua-16-17-prd-conformite.md (sur origin/main, ou sur la branche doc/coordination-2026-12-11 si elle n'est pas encore fusionnée).
QUA-16 d'abord :
  git fetch origin
  git worktree add -b doc/qua-16-prd-app-flow "..\travaux-planner\qua-16-prd-app-flow" origin/main
Écris le plan court docs/conception/qualite/qua-16-prd-app-flow.md (modèle docs/plan/modeles/conception.md) : la structure de chaque document, les sources lues, la méthode pour l'état réel de chaque fonction, et tes questions numérotées, chacune avec sa proposition. Commite-le seul, puis demande sa validation au chef. Aucun document final avant son « validé ».
Ensuite QUA-17, de la même façon, sur doc/qua-17-conformite, dans ..\travaux-planner\qua-17-conformite.
Tu n'écris que dans le périmètre de la fiche ; le code se lit, il ne se modifie pas. Pour l'ASVS, lis la version en vigueur à la source officielle de l'OWASP ; pour la loi 09-08 et le RGPD, cite les articles. Dis clairement que le plan de conformité n'est pas un avis juridique.
Règles : questions avant toute supposition ; aucune donnée réelle (dépôt public) ; git add fichier par fichier ; aucune mention de Claude ni d'IA dans les commits ; fiche de session à jour, suivi.md non modifié ; jamais de git push.
Quand un document est fini, dis-le au chef : le coordinateur relit ta branche avant la PR.
```

## Suivi

| Date | Relecture ou événement | Verdict |
|---|---|---|
| 2026-12-11 | mission écrite, accord du chef | ouverte |
| 2026-12-11 | QUA-16 (#482, `8aafa2da`), QUA-17 (#485, `5331dd22`), QUA-17d (#486, `1bd460dc` ; clôture #491, `7c644550`) fusionnées le 11 déc., chacune en un seul commit, CI verte | close |
