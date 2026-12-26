# Mission · Whissy · les fonctions de l'application, en parallèle

| | |
|---|---|
| État | **ouverte** le 2026-12-12 |
| Agent | **Whissy** et son agent |
| Modèle recommandé | un modèle moyen pour les lots 1 et 2 ; le plus capable pour le lot 3 (donnée anonyme d'étudiants) |
| Attribuée le | 2026-12-12, par le chef : les fonctions d'abord. **La version A (#471) s'arrête là où elle est, sans rien perdre** ; elle n'est pas abandonnée |
| Module et chantier | [MOB](../modules/MOB-application.md) · bloc D |
| Base | `feat/mob-ab-c` (la version C), PR vers `feat/mob-ab-c`, comme #460 à #466 |

## Dans l'ordre, une PR à la fois

### Lot 1 · MOB-03 : l'application se construit pour Android

Le 9 déc., la construction pour Android échouait : `drawable/splashscreen_logo` introuvable (constat et cause : `docs/recette/mob-03-ouverture.md`, branche `feat/mob-03-ouverture`). Expo Go ne le montre pas. **Tant que ce défaut est là, rien ne peut être installé chez un étudiant.**

1. Vérifier que le défaut existe encore sur `feat/mob-ab-c`.
2. Plan court dans l'issue : le logo Planner comme image de `expo-splash-screen`, sans dépendance nouvelle. Le coordinateur le valide.
3. Corriger, construire un APK, l'installer, mesurer l'ouverture à froid trois fois (EP-3 : moins de 2 s).
4. Un contrôle qui échoue si l'image manque de nouveau.

La clé de signature et un compte Expo ou Google ne vont **jamais** dans le dépôt : au besoin, demander au chef.

### Lot 2 · MOB-01 : l'essai sur un vrai téléphone

Dérouler la feuille d'essai (`docs/recette/mob-01-essai-telephone.md`, branche `feat/mob-01-essai-telephone`) avec l'APK du lot 1, sur un Android d'entrée de gamme. La mettre à jour d'abord : SDK 58, écrans de la version C, comptes en `@exemple.org`. Chaque défaut devient une ligne du journal, avec sa gravité.

### Lot 3 · Le retour sur une séance

Après un cours, l'étudiant donne une note de 1 à 5 et un mot, sans que son nom soit lié. Les tables existent (`RetoursSeance`, `RetoursSeanceParticipation`), aucune route ne s'en sert : **pas de migration**.

**Plan d'abord, au chef** (donnée d'étudiants). Il répond au moins à ceci : comment empêcher un second envoi sans relier la note à la personne ; à partir de combien de retours l'enseignant voit un résultat (proposition : cinq) ; qui d'autre le voit ; combien de temps c'est gardé ; la ligne du registre des traitements (T-06). Aucun code avant son visa.

## Périmètre d'écriture

- Lot 1 : `mobile/app.json` (écran de lancement seulement), l'image, son contrôle, `docs/recette/mob-03-ouverture.md`.
- Lot 2 : `docs/recette/mob-01-essai-telephone.md` et ses captures, sans donnée réelle.
- Lot 3 : sa conception dans `docs/conception/application/`, puis les fichiers nommés par le plan visé.
- Ne pas toucher : les écrans de `mobile/src/app/**` (session de la version C), `mobile/src/appel/**` et `mobile/src/enseignant/**` (Alexis), `suivi.md`, `decisions.md`.

## Prompt à donner à l'agent

```text
Tu travailles sur Planner avec Whissy. Réponds et écris en français.
La version A (#471) s'arrête là où elle est : pousse ce qui ne l'est pas, note où tu en es dans sa fiche de session, et n'y touche plus pour le moment. Ta mission : les fonctions de l'application.

git fetch, puis lis : AGENTS.md, docs/plan/suivi.md (l'état en tête), docs/plan/missions/mob-whissy-fonctions.md (ta mission, elle fait foi) et docs/plan/code-moderne.md.
Si ces fiches ne sont pas encore sur main : git show origin/doc/coordination-2026-12-12-equipe-mobile:<chemin>.

Suis les trois lots dans l'ordre, une PR à la fois, vers feat/mob-ab-c. Commence par vérifier si la construction Android échoue encore.
Pas de code avant un plan validé. N'écris que dans le périmètre.
Avant chaque PR : tests verts sur ton poste, relecture par un sous-agent qui n'a pas écrit le code (skill relecture-branche), fiche de session.
Tu pousses tes branches et ouvres tes PR. Tu ne fusionnes aucune PR, tu ne pousses jamais sur main, jamais de --force. Aucune ligne de co-auteur ni « généré par ».
```

## Suivi

| Date | Relecture ou événement | Verdict |
|---|---|---|
| 2026-12-12 | fiche écrite | ouverte |
| 2026-12-16, 23 h 28 | Whissy indisponible (chef) : lot 1 à l'agent de Cursor (plan visé, `9fc810d3`), construction et mesure au coordinateur ; lot 3 (plan) à Codex ; lot 2 avec le chef | reprise par les agents |
| 2026-12-17, 8 h 04 | lot 3 : plan visé par le chef (8 h 03, huit propositions retenues, `2ccfa651`) ; lot serveur à Codex, fonction fermée (`feat/mob-retour-seance-serveur`) | en cours |
