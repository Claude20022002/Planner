# QUA-17d · Skills juridiques : `protection-donnees` et `juridique` — conception

<!-- Rôle : plan court de QUA-17d. Deux skills pour Claude Code qui disent quoi prouver quand un plan ou une PR
     touche une donnée personnelle (protection-donnees) ou un sujet légal (juridique). Documentation seule. -->

| | |
|---|---|
| Module | [QUA](../../plan/modules/QUA-qualite-docs.md) · documentation seule, en parallèle des blocs D et B (décision du chef du 11 déc.) |
| Mission | [qua-16-17-prd-conformite.md](../../plan/missions/qua-16-17-prd-conformite.md), « Ce qui est déjà décidé », premier point |
| Branche | `doc/qua-17d-skills-juridiques`, depuis `origin/doc/qua-17-conformite` à `22d0e23c` (QUA-17 relue « prête », pas encore fusionnée) |
| Rédigé par | Claude Code (Opus 5.5 : Fable 5.2 n'était pas disponible dans cette session), le 2026-12-11 |
| **Validé** | **par Claude20022002 le 2026-12-11** (outil de questions) : questions 1 à 14 telles que proposées ; 6, 7 et 9 confirmées à part |

## 1. Objet et critère de « terminé »

Deux skills, rangés dans `.claude/skills/`, de la même forme que [securite-droits](../../../.claude/skills/securite-droits/SKILL.md) : une description qui dit **quand** s'en servir, le cadre en quelques lignes, une **grille** dont chaque point se prouve par `fichier:ligne` ou par un test, et ce qu'on rend. Ils **renvoient** à [conformite.md](../../plan/conformite.md) et à [docs/conformite/](../../conformite/) sans les recopier. Chacun dit en tête qu'il **n'est pas un avis juridique**.

| Fichier | Terminé quand |
|---|---|
| `.claude/skills/protection-donnees/SKILL.md` | il couvre la loi 09-08 et le RGPD ; sa description le déclenche pour tout plan ou toute PR qui **crée, lit, garde, envoie ou efface** une donnée personnelle ; sa grille a les neuf points de la décision du 11 déc. (registre, base légale, minimisation, durée et purge, mineurs et santé, envois sortants, droits des personnes, journaux, AIPD), chacun avec où regarder et quoi prouver |
| `.claude/skills/juridique/SKILL.md` | il couvre les pages légales, les CGU et CGV, le contrat de sous-traitance, les licences des dépendances et des médias (voix, images, polices), la prospection commerciale et la propriété intellectuelle ; pour chacun : ce qui est décidé (avec sa source), ce qu'un agent peut faire, ce qui remonte au chef ou au juriste |
| `.claude/skills/SOURCES.md` | une section « Skills juridiques, écrits pour Planner (11 déc. 2026) », une ligne par skill : source, ce qui a été lu, rien de copié |
| `docs/plan/modules/QUA-qualite-docs.md` | une ligne QUA-17d dans la table des fonctions |
| `docs/sessions/2026-12-11-doc-qua-17d-skills-juridiques.md` | la fiche de session, avec son prompt de reprise |

On vérifie à la relecture : chaque article cité est ouvert à sa source ; chaque chemin cité existe sur la branche ; aucun passage de `conformite.md` ou du registre n'est recopié (un renvoi à la place) ; chaque fichier reste sous 300 lignes ; `node scripts/verifier-neutre.mjs` et `node scripts/verifier-ton.mjs` passent.

## 2. Ce qui existe

**La forme à suivre.** [securite-droits](../../../.claude/skills/securite-droits/SKILL.md) (64 lignes) : en-tête `name` et `description` ; § 1 le modèle ; § 2 la grille numérotée « répondre par une preuve (fichier:ligne, ou test) » ; § 3 et 4 des cas particuliers ; § 5 ce qu'on rend (verdict « bloquant », « à corriger après fusion » ou « bon », défauts avec fichier:ligne et test de régression, dernier mot au chef).

**Ce à quoi `protection-donnees` renverra** (branche `doc/qua-17-conformite`) :
- [conformite.md](../../plan/conformite.md) : § 1, les quatorze points du juriste ; § 2, les rôles ; § 4, les sous-traitants et transferts ; § 5, les droits des personnes ; § 6, la violation de données (24 heures) ; § 7, l'AIPD ; § 9, les conditions légales décidées ; § 10, les fonctions à créer.
- [registre-traitements.md](../../conformite/registre-traitements.md) : T-01 à T-21, les durées R-1 à R-13 (§ 3), la table modèle → traitement (§ 4) que C-5 demande de tenir à jour.
- [asvs-5.0-niveau-2.md](../../conformite/asvs-5.0-niveau-2.md), chapitre V14 (protection des données) ; [fiche-installation-modele.md](../../conformite/fiche-installation-modele.md) pour ce qui reste hors du dépôt.
- [envois-sortants.md](../../envois-sortants.md) (EP-13) et `backend/services/envois/resumeEnvois.js`.
- Le code des purges et de l'effacement : `backend/services/desactivation/anonymisation.js`, `backend/services/absences/conservation.js`, `backend/services/devoirs/conservation.js`, `backend/services/journalSecurite.js`, et leurs tests (`conservation.test.js`, `devoirsFichierConservation.test.js`).

**Ce que `juridique` reprendra, avec sa source** (décisions sur la branche `doc/coordination-2026-12-11-matin`) :
- Pages légales : [VIT-12](../vitrine/vit-12-pages-legales.md) (mentions légales et confidentialité du **site** seulement, chaque phrase validée par le chef) ; la page Sécurité ne nomme pas la loi 09-08 tant que Q-23 n'est pas tranchée (`decisions.md`, ligne 243).
- CGU, CGV, contrat de sous-traitance : **VEN-05 gelé** (« juriste », [VEN](../../plan/modules/VEN-vente-modules.md), ligne 24) ; condition légale du [README du plan](../../plan/README.md), fin du § 6 ; Q-19 (questions juridiques gelées, sauf la loi 09-08 et Massar).
- Licence du dépôt : [LICENSE](../../../LICENSE) (« tous droits réservés », lecture seule) ; composants tiers sous leur licence (`shared/icones/LICENSE-lucide`, `mobile/assets/pdfjs/LICENSE`, `frontend/src/components/applications/icones/LICENSE`).
- Médias : règles des images de banque (QJE-15 et QJE-18, `decisions.md`, ligne 785) ; Icons8 suspendu, aucun fichier avant leur réponse écrite (ligne 839) ; crédits des images générées (`shared/jeux/images/credits.md`) ; voix, musique, ElevenLabs : « licence vérifiée avant usage » ([MKT](../../plan/modules/MKT-marketing.md), ligne 9) ; police Inter servie par le paquet `@fontsource` (`frontend/src/main.jsx:4-7`, `vitrine/src/components/socle/Gabarit.astro:6`), aucune police d'un autre domaine (`envois-sortants.md`, § 2).
- Prospection : questionnaire de l'éditeur (3 déc., ligne 906 : aucune adresse demandée, 12 mois et 30 jours, question à la CNDP avant l'envoi général) ; marketing (MKT).
- Propriété intellectuelle : « une idée, jamais un écran » (règle du 6 déc., reprise dans `SOURCES.md`) ; nom « Planner » dans les magasins sauf conflit de marque (Q-18, ligne 157) ; Timefold sous Apache 2.0 (ligne 950).

## 3. Questions et réponses

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Quand `protection-donnees` se déclenche-t-il ? | Sa description le nomme pour : un modèle ou une migration qui ajoute une colonne de donnée personnelle ; une route qui lit les données d'un autre compte ; un envoi sortant ; une ligne de journal ; un export ; une purge ou une anonymisation ; un fichier déposé ; un champ de texte libre. Aussi pour **tout plan** de ce genre, avant le visa | retenue (11 déc.) | oui |
| 2 | Comment `protection-donnees` et `securite-droits` se partagent-ils le travail ? | `securite-droits` dit **qui** peut toucher la donnée ; `protection-donnees` dit **pourquoi** on la garde, **combien de temps**, **où elle part** et **comment elle s'efface**. Les points communs (journaux, fichiers déposés, envois du mobile) renvoient à `securite-droits` au lieu d'être répétés | retenue (11 déc.) | non |
| 3 | Qu'est-ce qui est **bloquant** pour `protection-donnees` ? | (a) un modèle de données personnelles absent du registre (C-5) ; (b) un envoi sortant absent d'`envois-sortants.md` (EP-13) ; (c) une donnée personnelle nouvelle dans un journal ; (d) une donnée d'élève envoyée à l'IA ; (e) une donnée de santé ou de mineur sans le visa du chef ; (f) un plan qui ne dit pas la durée de conservation (une question au chef suffit). Une purge décidée mais pas codée, si le plan la renvoie à un lot nommé : « à corriger après fusion » | retenue (11 déc.) | oui |
| 4 | Qui met à jour le registre quand une fonction ajoute une donnée personnelle ? | La **PR de la fonction**, dans la même PR, comme pour `envois-sortants.md` (C-5). Le skill le dit ; le coordinateur ajoute `docs/conformite/registre-traitements.md` au périmètre de la fiche de mission concernée | retenue (11 déc.) | oui |
| 5 | Le skill donne-t-il un quatrième résultat, à côté du verdict ? | Oui : la liste des **points pour le juriste** (renvoi au § 1 de `conformite.md`, ou point nouveau). Un agent ne tranche jamais une question de droit : il la pose | retenue (11 déc.) | non |
| 6 | Jusqu'où va `juridique` sur les CGU, les CGV et le contrat de sous-traitance, alors que VEN-05 est gelé et Q-19 gèle le juridique ? | Il ne dégèle rien. Il dit ce qui est décidé et ce qui manque ; il **interdit à un agent d'écrire un texte qui engage** (CGU, CGV, contrat, clause) sans demande du chef ; sur demande, l'agent prépare une **trame à faire relire par le juriste**, marquée comme telle | retenue (11 déc.) | oui |
| 7 | Quelles licences de dépendance un agent accepte-t-il seul ? | Acceptées, licence notée dans la PR : MIT, BSD, ISC, Apache 2.0, CC0, 0BSD, Unlicense ; MPL 2.0 et OFL (polices) si le fichier n'est pas modifié. **Au chef** : GPL, LGPL, AGPL (le dépôt est « tous droits réservés » et Planner est hébergé pour d'autres), SSPL, BUSL, « Commons Clause », toute clause « non commercial », licence absente ou illisible. Une dépendance majeure reste au chef de toute façon (AGENTS.md) | retenue (11 déc.) | oui |
| 8 | Les règles des médias | Reprendre telles quelles celles des images de banque (ligne 785) et d'Icons8 (ligne 839). Ajouter : **voix de synthèse** et musique, licence commerciale du fournisseur notée avant usage, aucune voix qui imite une personne réelle ; **image générée**, ni personne réelle, ni marque, ni logo, ni texte, inscrite dans un fichier de crédits ; **police**, servie par l'installation, licence notée (Inter : OFL) ; un média sans licence lisible n'entre pas dans le dépôt | retenue (11 déc.) | oui |
| 9 | Quelle règle pour la prospection commerciale (courriels, SMS, messages aux écoles) ? | La plus stricte en attendant le juriste : **aucun envoi automatisé à une personne physique sans son accord préalable** (loi 09-08, art. 10 ; directive 2002/58, art. 13) ; chaque message dit qui l'envoie et comment ne plus rien recevoir ; les listes de contacts restent **hors du dépôt** ; la règle du questionnaire (3 déc.) s'applique à toute enquête. Ce qui vaut pour une adresse professionnelle d'école (plus souple en France) est un point pour le juriste | retenue (11 déc.) | oui |
| 10 | Quels textes `juridique` cite-t-il ? | Ceux qui fondent une règle du skill, lus à la source pendant l'écriture : loi 09-08 (art. 10) ; RGPD ; directive 2002/58 (art. 13) ; pour la France, première cible de l'UE : la loi pour la confiance dans l'économie numérique (art. 6-III, mentions légales) et le code des postes et des communications électroniques (art. L34-5, prospection) ; pour le Maroc : la loi 2-00 (droit d'auteur) et la loi 17-97 (marques). Un texte non relu à sa source est marqué « à vérifier », sans article | retenue (11 déc.) | non |
| 11 | La propriété du code écrit par d'autres personnes que le chef (amis, autres développeurs) | Ce n'est pas au skill de trancher : il en fait un **point pour le juriste** (cession des droits à l'éditeur nommé dans `LICENSE`), et rappelle que rien n'est copié d'un autre dépôt sans licence compatible | retenue (11 déc.) | non |
| 12 | Lit-on des skills publics avant d'écrire, comme pour `coordination` ? | Non : les sources sont les textes de loi et les documents du dépôt. `SOURCES.md` le dit | retenue (11 déc.) | non |
| 13 | Longueur | 200 lignes au plus par skill, en français, au ton du projet (phrases courtes, « vous ») | retenue (11 déc.) | non |
| 14 | Faut-il renvoyer vers les nouveaux skills depuis `relecture-branche` et `securite-droits` ? | Oui, une ligne dans chacun ; mais ces fichiers sont hors de mon périmètre : je le propose au coordinateur dans la fiche de session, sans les toucher | retenue (11 déc.) | non |

## 4. Solution

Deux fichiers de consignes, sans code. Chaque grille dit **où regarder** (un chemin du dépôt) et **quoi prouver** (une ligne de code, un test, une décision datée). Les règles et les chiffres restent dans `conformite.md` et le registre ; le skill les cite par section.

```mermaid
flowchart TD
    P[Plan ou PR] --> D{Touche une donnée personnelle ?}
    D -- oui --> PD[protection-donnees : registre, base, minimisation, durée, mineurs et santé, envois, droits, journaux, AIPD]
    D -- non --> J
    PD --> SD{Touche aussi les droits d'accès ?}
    SD -- oui --> SEC[securite-droits]
    PD --> J{Touche une page légale, un contrat, une licence, un média, une prospection, la PI ?}
    J -- oui --> JU[juridique]
    PD --> V[Verdict, défauts avec preuve, points pour le juriste]
    JU --> V
    SEC --> V
    V --> C[Chef : dernier mot sur le légal et la sécurité]
```

**Plan de `protection-donnees`** : avertissement ; § 1 le cadre (responsable et sous-traitant, conditions avant les mineurs : renvois) ; § 2 la grille en neuf points ; § 3 les cas fréquents (fichier déposé, texte libre, nouvel envoi, nouvelle surveillance) ; § 4 ce qu'on rend.

**Plan de `juridique`** : avertissement ; § 1 ce qui est gelé et qui décide ; § 2 pages légales ; § 3 CGU, CGV, contrat de sous-traitance ; § 4 licences des dépendances ; § 5 licences des médias ; § 6 prospection ; § 7 propriété intellectuelle ; § 8 ce qu'on rend.

## 5. Fichiers créés ou modifiés

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `docs/conception/qualite/qua-17d-skills-juridiques.md` | créé | ce plan | — |
| `.claude/skills/protection-donnees/SKILL.md` | créé | skill données personnelles | 200 lignes au plus |
| `.claude/skills/juridique/SKILL.md` | créé | skill juridique | 200 lignes au plus |
| `.claude/skills/SOURCES.md` | modifié | une section, deux lignes | + 10 lignes |
| `docs/plan/modules/QUA-qualite-docs.md` | modifié | ligne QUA-17d | + 1 ligne |
| `docs/sessions/2026-12-11-doc-qua-17d-skills-juridiques.md` | créé | fiche de session | — |

## 6. Données et migration

Sans objet : aucun code, aucune table, aucune migration.

## 7. Sécurité, isolation et exigences produit

Aucun canal d'isolation touché. Les skills rappellent EP-12 (export), EP-13 (envois sortants) et la condition légale du § 6 du README. Le dépôt est public : aucun exemple ne contient de donnée réelle, de nom d'école cliente, d'adresse ni de secret.

## 7 bis. Ce que disent les études

Sans objet : un skill est une consigne pour les agents, pas une fonction du produit. Le public servi est l'équipe ; rien ne suppose un pays, au-delà des deux textes retenus par le chef (loi 09-08, RGPD).

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| A, B, C | sans objet : aucun écran, aucun usage par un élève ou une école | — |

## 8. Tests

Pas de test automatique. Contrôles à la main, écrits dans la fiche de session : chaque chemin cité existe (`git ls-files`) ; chaque article est ouvert à sa source ; `verifier-neutre` et `verifier-ton` passent ; nombre de lignes.

## 9. Étapes de livraison

1. Ce plan, commité seul ; visa du chef (légal).
2. `protection-donnees`, un commit.
3. `juridique`, un commit.
4. `SOURCES.md` et la ligne du module, un commit.
5. Fiche de session, un commit ; le coordinateur relit la branche.

## 10. Risques et retour arrière

- **Un skill pris pour un avis juridique** : l'avertissement en tête, et la règle « un agent pose la question, il ne la tranche pas ».
- **Un skill qui vieillit** : il renvoie aux sections de `conformite.md` et du registre au lieu de recopier leurs chiffres ; C-5 dit qui les tient.
- **Retour arrière** : supprimer les deux dossiers ; rien d'autre n'en dépend.

## 11. Hors périmètre

- Modifier `conformite.md`, le registre, `envois-sortants.md`, `relecture-branche`, `securite-droits`, `decisions.md` ou `suivi.md`.
- Écrire des CGU, des CGV, un contrat ou une page légale.
- Un script qui contrôle les licences ou le registre (fonctions proposées au § 10 de `conformite.md`).
