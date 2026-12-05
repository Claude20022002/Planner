# Session du 2026-11-30 · MOB-08 · `feat/mob-08-appel-hors-ligne`

| | |
|---|---|
| Fait par | Codex |
| Chantier | MOB, recette serveur et web |
| Dossier de travail | `..\travaux-planner\mob-08-appel-hors-ligne` |
| Commit | Le commit qui contient cette fiche, parent `b4e08462` |

## Objectif et plan

Compléter les preuves demandées par la relecture du 30 novembre sur le pointage QR, le co-enseignement et le réseau lent. [Conception MOB-08, § 1, § 3 et § 8](../conception/application/mob-08-appel-hors-ligne.md)

## Fait

- Un étudiant pointe par QR entre la préparation de l’enseignant et la réception de son lot. Le serveur refuse le lot avec `409 APPEL_MODIFIE`, garde la présence QR et laisse l’appel ouvert sans appliquer de choix.
- Un co-enseignant prépare et envoie un lot lorsque son service est accepté. Lorsque le service passe à « refusé », les deux routes rendent `403 DROIT_RETIRE` et l’envoi ne crée aucune présence.
- Le parcours Chrome enregistre pour chaque requête mesurée les octets envoyés et reçus, en incluant les en-têtes, et le temps écoulé jusqu’à la fin de la réponse. Le profil optionnel `PARCOURS_APPEL_SLOW_3G=1` règle Chrome à 400 kbit/s par sens et 400 ms de latence.

## Vérifié

- MySQL 8.0.46 sur une base de test dédiée. Les 2 nouveaux tests HTTP passent en 40,9 s. ESLint ciblé, syntaxe JavaScript et neutralité conformes.
- Contre-épreuve QR sur MySQL 8.0.46. En retirant seulement `await avancerRevision(seance.id_affectation, transaction);` juste avant `return { seance: resume(seance), deja: false };` dans `backend/services/presences/scanAppel.js`, le test « un pointage QR » échoue à la ligne 64 avec `Expected: 409`, `Received: 200`. La ligne de production a été rétablie et son empreinte vérifiée.
- Chrome avec le build Vite, 2 passages réussis, en 9,6 s sans bridage et 25,4 s sous Slow 3G. Chaque passage utilise un contexte Chrome neuf et une séance distincte avec le même enseignant et le même étudiant fictifs. La préparation est le premier appel à cette route. L’envoi est la relance HTTP qui récupère le reçu après la coupure. Les deux routes ont été introduites par MOB-08. Le point de comparaison est le même parcours sans bridage.

| Requête HTTP | Sans bridage (envoyés / reçus) | Slow 3G (envoyés / reçus) | Durée sans bridage | Durée Slow 3G | Écart |
|---|---:|---:|---:|---:|---:|
| Préparation | 1 772 / 1 930 octets | 1 772 / 1 930 octets | 430 ms | 481 ms | +51 ms |
| Envoi du lot, à la relance | 2 399 / 1 181 octets | 2 400 / 1 181 octets | 167 ms | 478 ms | +311 ms |

Les chiffres incluent le corps et les en-têtes de chaque requête et de sa réponse, tels que les rapporte Playwright. Les deux JSON de recette sont dans `..\mob-08-livraison\mesures-chrome-mob08-*-2026-11-30.json`.

## État laissé et reprise

- MOB-08 → complément de recette prêt à importer et à relire. Le coordinateur rejoue les deux nouveaux tests et la contre-épreuve QR sous MySQL 8.4. Le lot natif dépend de MOB-02.
- Le bundle `..\mob-08-livraison\mob-08-tests-2026-11-30.bundle` contient un seul commit après `b4e08462`. Les métadonnées Git auxiliaires permettent de commiter malgré les droits en lecture seule des métadonnées du dossier de travail.

### Import local par le coordinateur

Depuis le dossier MOB-08, avec la branche à `b4e08462` et l’index vierge de changements, vérifier le bundle, importer la branche et comparer les fichiers du dossier à `FETCH_HEAD` comme dans la fiche de livraison. Si tout concorde, avancer la branche et l’index avec `git reset --mixed FETCH_HEAD`. [Fiche de livraison](2026-11-30-feat-mob-08-appel-hors-ligne.md#import-local-par-le-coordinateur)

```powershell
$bundle = '..\mob-08-livraison\mob-08-tests-2026-11-30.bundle'
git bundle verify $bundle
git fetch $bundle refs/heads/feat/mob-08-appel-hors-ligne
```

### Commandes pour le chef

Après import et relecture, lancer `git push -u origin feat/mob-08-appel-hors-ligne` depuis le dossier MOB-08, puis ouvrir la PR vers `main` sur GitHub.

### Prompt de reprise

```text
Tu reprends MOB-08, branche feat/mob-08-appel-hors-ligne, dans
..\travaux-planner\mob-08-appel-hors-ligne. Lis AGENTS.md, le plan,
le suivi, la conception MOB-08 et cette fiche.
Vérifie et importe le bundle depuis b4e08462. Rejoue les deux nouveaux tests
sur MySQL 8.4, puis la contre-épreuve QR en rétablissant la ligne ensuite.
Pour rejouer les mesures Chrome, lancer le parcours appelHorsLigne.spec.cjs
sur des données neuves, une fois sans bridage et une fois avec
PARCOURS_APPEL_SLOW_3G=1. Lire le JSON « mesures-appel » du rapport.
Transmets le résultat de la relecture au chef, seul autorisé à publier.
Le lot natif dépend de MOB-02. Le prochain lancement Codex traite BIB-06.
```
