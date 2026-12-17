# Session du 16 au 17 décembre 2026 (soir et nuit) · Coordination

| | |
|---|---|
| Fait par | Coordinateur (Claude) |
| Branche | `doc/coordination-2026-12-14-soir` |
| Dossier de travail | `..\travaux-planner\coordination-2026-12-14-soir` |
| Derniers commits | `69b1f86a` (journal), `51ea3c39` (suivi) |

## Fait

- **Demandes du chef** : Whissy indisponible, donc sa mission passe aux agents ; on finit l'application étudiant, puis la version enseignant (Alexis la garde). bcrypt natif accepté. Essai MOB-01 sur l'Android du chef, le 17 déc. au matin ou l'après-midi. Vidéo du parcours tournée et montée dans la nuit.
- **Vidéo du parcours** : 13 prises, 87,1 s, deux formats, commitée sur `mkt/vid-parcours-application` (`2e307556`). Le premier rendu laissait lire le mot de passe de démonstration (Android montre chaque caractère tapé) : la saisie est coupée et toutes les copies sont effacées.
- **MOB-03** (agent de Cursor) : accepté côté code. **bcrypt natif** (agent de Cursor) : accepté ; image Docker construite, 203 ms contre 272 ms par comparaison au coût 12. **Plan du retour sur une séance** (Codex) : commité, 8 questions au chef.
- `feat/vsc-08-unites-site` : `origin/main` fusionnée (`0bf1ea13`), poussée par le chef ; #541 n'est plus en conflit.
- Poste de démonstration remis en état. Arrêtés : l'émulateur, le serveur, Metro et les conteneurs `planner_mobabc_*` (gardés). Sept dossiers de travail retirés après leurs jonctions ; la cible `mob-ab-c` est intacte (717 modules).
- Journal (`decisions.md`) et `suivi.md` à jour.

## Vérifié

- PR #539 à #543 : ouvertes et fusionnables (17 déc., 1 h 50).
- Vidéo : planches et contrôle image par image du champ du mot de passe ; durée 87,104 s pour les deux formats.
- bcrypt : empreintes `$2a$` et `$2b$` lues dans l'image Alpine.

## Reste à faire

1. **Le chef** : envoyer la vidéo ; répondre aux 8 questions du retour sur une séance ; dire s'il garde l'identité Campus Nova ou HESTIM dans la base de démonstration ; fusionner #540, puis #539, puis les autres PR prêtes.
2. **Essai MOB-01** avec le chef (Android) : construire l'APK de MOB-03 dans Docker, faire trois ouvertures à froid, puis mettre à jour la feuille d'essai (`feat/mob-01-essai-telephone`).
3. **Tuile Absences** qui disparaît une fois la feuille chargée : à confier à l'agent de Cursor (avec un test de régression).
4. Après la fusion de #541 : les notes par unité dans l'application (VSC-08), à l'agent de Cursor. Après #530 : le lot C de DOC-03.
5. Effacer le reste de `..\travaux-planner\demo-video-app`, tenu par un autre processus, une fois l'éditeur fermé.

## Pour le chef de projet

```powershell
git -C '..\travaux-planner\coordination-2026-12-14-soir' push origin doc/coordination-2026-12-14-soir
git -C '..\travaux-planner\vid-parcours-application' push origin mkt/vid-parcours-application
git -C '..\travaux-planner\mob-03-image-lancement' push -u origin fix/mob-03-image-lancement
git -C '..\travaux-planner\mob-retour-seance' push -u origin doc/mob-retour-seance
git -C '..\travaux-planner\bcrypt-natif' push -u origin refactor/exp-08-bcrypt-natif
```

Les PR : `fix/mob-03-image-lancement` vers `feat/mob-ab-c` ; `refactor/exp-08-bcrypt-natif` vers `main` ; `doc/mob-retour-seance` vers `feat/mob-ab-c`, à fusionner après les réponses aux 8 questions.

## Prompt de reprise

```text
Tu es le coordinateur de Planner (skills coordination et relecture-branche).
Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md (état au 17 déc., 1 h 45)
et cette fiche, sur doc/coordination-2026-12-14-soir. Priorités : (1) l'essai
MOB-01 avec le chef sur son Android, avec l'APK de MOB-03 construit dans Docker
(émulateur fermé, faute de mémoire) et trois ouvertures à froid ; (2) les réponses
du chef aux 8 questions du retour sur une séance ; (3) la tuile Absences qui
disparaît, à l'agent de Cursor par sa boîte ; (4) les notes par unité dans
l'application après la fusion de #541. Ne jamais filmer la frappe d'un mot de passe.
```
