# Mission · IAG-02 · compléter la conception de l'assistant de planification (consignes du chef du 9 déc.)

| | |
|---|---|
| État | **remplacée** le 2026-12-12, jamais lancée : le travail passe à RLufwa ([iag-02-edt-09-planification-assistee](iag-02-edt-09-planification-assistee.md)) ; le contenu ci-dessous reste la consigne du lot 1 |
| Agent | **Codex** sans éditeur (chef, 9 déc. : « IAG-02 avance en parallèle chez Codex ») |
| Modèle recommandé | le plus fort de Codex, effort élevé : données personnelles envoyées à un fournisseur, droits, et une règle du plan qui s'inverse (réajustement automatique) |
| Attribuée le | 2026-12-09, par le coordinateur ; accord du chef : oui, le 9 déc. au soir (réponses du chef sur IAG-02, `decisions.md`) |
| Module et chantier | [IAG](../modules/IAG-ia.md) · bloc C (la planification et son studio), ouvert le 7 déc. ; conception seule, le mobile reste la priorité de l'équipe |
| Fonction | IAG-02 : l'assistant de planification en langage naturel · taille L (conception seule dans cette mission) |
| Branche | `etude/iag-02-reajustement-cache`, depuis `origin/etude/edt-09-corrections-relecture-7-dec` (`6d44cd86`, tête de #467), parce que #467 modifie déjà `iag-02-assistant-planification.md` (questions 20 et 28) |
| Dossier de travail | `..\travaux-planner\iag-02-reajustement-cache` (créé par le coordinateur) |
| Plan de conception | [iag-02-assistant-planification.md](../../conception/ia/iag-02-assistant-planification.md), fusionné le 8 déc. comme document (#382), **non visé** · visa : **le chef seul** (sécurité, données personnelles, fournisseur) |

## Ce qu'il faut faire

Compléter le plan d'IAG-02 d'après les consignes et les réponses du chef du 9 déc. **Conception seule : aucun code.** Quand un point n'est pas clair, **poser la question** au lieu de supposer : le coordinateur la porte au chef, et la réponse revient dans la boîte.

Les points à reprendre, dans le plan existant :

1. **Réajustement automatique** (réponse 3 du chef). L'IA réajuste d'elle-même, puis **signale les modifications** ; le planificateur peut **les ajuster, les confirmer ou les annuler**. Cela remplace « cartes à confirmer, jamais appliquées seules » (§ 4, grille des cartes, RI-07 et RI-54, et partout où la règle revient). Le plan dit :
   - où vit le réajustement avant confirmation : dans le **lot du studio, non publié** (décisions A et B d'EDT-09, vision § 3.3) ; rien n'est publié ni notifié avant le geste du planificateur ;
   - comment on annule : tout le réajustement d'un coup, et une modification seule ;
   - comment les modifications sont signalées à l'écran (liste, avant et après, annonce `role="status"`), selon la grille du § 9 des règles d'interface ;
   - ce qui n'est jamais réajusté seul (séances déjà faites, appel commencé, séances épinglées, tout ce qui sort des droits et de la portée du compte).
2. **Cache des emplois du temps** (réponse 2 du chef). L'assistant lit tous les emplois du temps utiles avec un cache, et **ne relit que ce qui a changé**. Le plan dit :
   - ce qui est mis en cache, où (serveur de Planner, jamais le fournisseur au-delà de l'appel), combien de temps, et ce qui l'invalide ;
   - ce qui part chez le fournisseur à chaque tour, champ par champ (mettre à jour « Données envoyées au modèle, et ce qui n'en sort jamais ») ; la minimisation possible (identifiants à la place des noms, par exemple) ;
   - la **mention au contrat d'utilisation** : l'école est informée que les emplois du temps sont lus par l'assistant et envoyés au fournisseur d'IA. Le plan en propose la phrase, sans avis juridique ; le texte final revient au chef.
3. **Les consignes du studio** (chef, 9 déc. au soir) :
   - saisir une séance au curseur et la déplacer ; l'IA réajuste le reste en respectant les contraintes ;
   - dialogue en langage naturel avec les membres de la planification, et l'IA **propose aussi** des ajustements d'elle-même ;
   - elle tient les contraintes au maximum ; quand c'est impossible, elle **dit ce qu'elle attend du planificateur** (par exemple, demander d'autres disponibilités à un enseignant) ;
   - tout se pilote aussi **au clavier**, avec des raccourcis (lesquels, et comment on les découvre) ;
   - **clé d'API, fournisseur à choisir** : le plan pose la question au chef avec une proposition (le client d'IA existant, QJE-07).
4. **Mettre en cohérence** le reste du plan avec ces trois points : composants, tests (§ 8), étapes (§ 9), risques (§ 10), questions (§ 3). Les nouvelles questions se numérotent à la suite des questions existantes, chacune avec sa proposition.

## Critère de « terminé »

1. Les points 1 à 4 ci-dessus sont dans le plan, avec les références de code vérifiées sur la branche (fichier et ligne).
2. Plus aucune phrase du plan ne dit qu'une proposition « n'est jamais appliquée seule », sauf pour ce qui est exclu au point 1.
3. Les questions au chef sont dans le § 3 **et** dans le rapport de Codex (`sortie\`), numérotées, chacune avec sa proposition.
4. Une fiche de session `docs/sessions/2026-12-10-etude-iag-02-reajustement-cache.md` (ou la date du jour), avec son prompt de reprise.
5. Tout est commité ; rien n'est poussé.

## Périmètre d'écriture

L'agent peut modifier :

- `docs/conception/ia/iag-02-assistant-planification.md`
- `docs/plan/modules/IAG-ia.md` (la ligne d'IAG-02)
- sa fiche de session dans `docs/sessions/`

L'agent ne touche pas :

- les documents d'EDT-09 (`docs/conception/emploi-du-temps/*`) : ils sont dans #467, qui attend le visa du chef. Si IAG-02 demande un changement dans EDT-09 ou dans la vision du studio, il l'écrit comme une question ou une note « à reporter dans EDT-09 » ;
- `docs/plan/suivi.md`, `docs/plan/decisions.md` (le coordinateur les tient) ;
- le code (`backend/`, `frontend/`, `mobile/`) : conception seule ;
- tout le reste : s'il doit en sortir, il s'arrête et le demande.

**Aucune source de nOS dans le dépôt** : le studio s'en inspire, mais ni phrase, ni image, ni mise en page reconnaissable (règle du 6 déc.). Cette mission n'en a pas besoin.

## Ce qui est déjà décidé

- **Orientations du chef du 9 déc.** (`decisions.md`) : (b) une interface simple par rôle, l'assistant vit dans l'application de la planification ; (c) IAG-02 est la priorité de l'IA, pour les planificateurs ; (e) aucune ligne de co-auteur ni « généré par » dans les commits.
- **Ordre du travail** (chef, 9 déc.) : le mobile d'abord ; IAG-02 avance en parallèle chez Codex.
- **Studio et assistant, consignes du chef** (9 déc. au soir) : voir « Ce qu'il faut faire », point 3.
- **IAG-02, réponses du chef** (9 déc. au soir) : (1) Codex conçoit avant de développer, pose ses questions, aucun code avant le visa ; (2) le cache qui relit tous les emplois du temps est permis et mentionné au contrat d'utilisation ; (3) réajustement automatique, puis modifications signalées, à ajuster, confirmer ou annuler.
- **EDT-09, décisions A et B** (chef, 7 déc.) : hors du studio, rien ne change ; une séance créée depuis l'écran actuel sur un mois publié est publiée aussitôt. Les changements du studio vivent dans un lot non publié jusqu'à « Publier et envoyer ».
- **Ordre 1, 2, 9, 3** des étapes d'EDT-09 et IAG-02 (#467, questions 20 et 28 d'IAG-02).
- Les relectures du coordinateur des 5 et 6 déc. restent acquises (grille du § 9, appel au modèle hors de toute transaction, droits nommés et portée d'ADM-01).

## Questions en attente

| N° | Question | Proposition | À qui |
|---|---|---|---|
| 1 | Codex conçoit, ou code les premières étapes ? | **tranché** (chef, 9 déc.) : conception d'abord | chef |
| 2 | Ordre dans la file de Codex le 10 déc. | **tranché** (coordinateur) : le plan court de QUA-15 d'abord (date butoir du 5 janv.), puis cette mission au lancement suivant | coordinateur |
| 3 | Si #467 change encore avant sa fusion | Codex fusionne la nouvelle tête de #467 dans sa branche (`git merge`), sans réécrire | coordinateur |

## Prompt à donner à l'agent

```text
Tu travailles sur Planner. Ta mission : IAG-02 (compléter la conception de l'assistant de planification), module IAG.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
puis ta fiche de mission docs/plan/missions/iag-02-reajustement-cache.md,
et la fin de docs/plan/decisions.md (9 déc. : orientations du chef, ordre du travail, consignes du studio, réponses sur IAG-02).
Branche : etude/iag-02-reajustement-cache, dans le dossier ..\travaux-planner\iag-02-reajustement-cache.
Tu n'écris que dans le périmètre de la fiche. S'il faut en sortir, arrête-toi et demande.
Plan existant à compléter : docs/conception/ia/iag-02-assistant-planification.md (non visé ; visa du chef seul).
Conception seule, aucun code. Quand un point n'est pas clair, pose la question, avec ta proposition.
Règles : questions avant toute supposition ; fiche de session en fin de session, suivi.md non modifié ;
tout est commité ; jamais de git push ; aucune ligne de co-auteur ni « généré par » dans les commits.
Quand tu as fini, dis-le dans ton rapport : le coordinateur relit ta branche, puis porte le plan au chef.
```

## Suivi

| Date | Relecture ou événement | Verdict |
|---|---|---|
| 2026-12-09 | fiche écrite ; dossier `iag-02-reajustement-cache` créé depuis `6d44cd86` ; message déposé sans lancement | remise |
