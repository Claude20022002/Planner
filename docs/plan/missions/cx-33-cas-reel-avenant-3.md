# Mission · CX-33 · cas réel du semestre 1, avenant 3 (effectifs, disponibilités, régularité, examens)

| | |
|---|---|
| État | variantes prêtes (`995e832f`) ; mesure programmée sur le serveur, à la suite d'E6c |
| Agent | Codex (par sa boîte) |
| Modèle recommandé | le plus fort de Codex : données réelles, hors du dépôt |
| Attribuée le | 2026-12-20, par le coordinateur ; accord du chef du 20 déc. (17 h 05 : « pour les disponibilités je te laisse libre choix, ainsi que pour les autres ; vois si on peut en trouver dans le jeu ITC ») |
| Module | [MOT](../modules/MOT-moteur.md) · MOT-14, cas réel (plan `docs/conception/moteur-planification/mot-14-cas-reel.md`, avenants 1 et 2 visés le 18 déc.) |
| Fonction | lever les réserves du rapport du cas réel, puis remesurer · taille M |
| Branche | `etude/mot-14-cas-reel` (code du banc) ; données et rapports hors du dépôt, `travaux-planner\donnees-terrain\cas-reel-s1\` |
| Plan | avenant 3, ci-dessous · validé par le coordinateur sur le libre choix du chef |

## Avenant 3 (choix du coordinateur)

1. **Effectifs** : les trois classes du fichier de l'école (18 déc.) sont déjà prises (14, 38, 38). La 4ᵉ classe (1ʳᵉ année prépa intégrée, l'autre filière) n'y figure pas : effectif **14**, comme l'autre 1ʳᵉ année, groupes A et B de 7, au lieu de 16. Mesure refaite aussi avec 16 pour montrer l'effet. La vraie valeur remplacera 14 dès que l'école la donne.
2. **Disponibilités des enseignants** : trois jeux. (a) déduites du réel (actuel) ; (b) **réalistes d'après ITC-2007** : la part de périodes interdites par cours dans les instances **impaires** (développement, déjà sur le serveur ; les paires restent à E6c) donne une part médiane, appliquée à chaque enseignant par un tirage à graine fixe parmi ses demi-journées, sans jamais rendre une séance du réel impossible à elle seule ; (c) **serrées** : la part au 90ᵉ centile. Le jeu (a) reste la référence.
3. **Régularité** d'une semaine à l'autre : **mesurée seulement** (part des séances d'un même cours qui gardent le même jour et la même heure), pour les deux moteurs et pour le planning de l'école ; aucune règle nouvelle dans le moteur.
4. **Examens dans plusieurs salles** : une leçon d'ombre d'un examen est **la même surveillance** que son examen. Le vérificateur du cas réel ne compte plus de conflit d'enseignant entre un examen et ses ombres. C'est une règle déclarée du cas réel, sur la branche du cas réel seulement : le vérificateur d'E6 et d'E6c ne change pas.
5. **Trous de la 1ʳᵉ année** : répartition par jour, puis un essai avec la pénalité des trous doublée, pour voir si l'écart avec l'école se ferme.
6. **Mesure** : comme CX-31 (noyau et Timefold par le service, 60 s par semaine, 3 répétitions), sur le poste du chef ou le serveur après E6c ; rapport interne et `rapport-ecole.md` mis à jour, hors du dépôt.

## Périmètre d'écriture

Les outils du cas réel (hors du dépôt), le vérificateur et le comparateur sur `etude/mot-14-cas-reel` pour le point 4 seulement, leurs tests (données fictives), sa fiche de session.

## Suivi

| Date | Relecture ou événement | Verdict |
|---|---|---|
| 2026-12-20 | fiche écrite ; en file après CX-32 | — |
| 2026-12-20, 17 h 45 | rapport et bundle de Codex (`b949da7`, `dd12bd9`) | — |
| 2026-12-20, 18 h 21 | relecture du coordinateur : bundle intègre (SHA-256 conforme), avance rapide sur le poste ; suite complète du banc 897 tests et 1 916 sous-tests réussis ; `bench/verifier/__init__.py` reçoit un crochet `conflits_enseignants` sans effet par défaut (E6 et E6c inchangés), et la règle des surveillances compte les conflits comme `h02` d'origine (paires, fautes héritées) sauf ombre et principale au même créneau ; `verifier-sensible` sans constat, aucun co-auteur, données de l'école hors du dépôt. Calibration ITC calculée par le coordinateur (11 impaires, 814 cours) : médiane 0,20, 90ᵉ centile 0,48, recoupées par un calcul indépendant ; transmise à Codex avec la graine 0 | **acceptée** |
| 2026-12-20, 18 h 26 | rapport de calibration de Codex (`995e832f`, fiche seule) : 90 paires validées ; fermetures 256 (réel), 64 (réaliste), 160 (serrée), aucun enseignant plafonné ; aucune séance sur 560 privée de tout créneau | conforme |
| 2026-12-20, 18 h 32 | le coordinateur envoie au serveur le code (bundle, sans publier la branche), les deux scripts de mesure et la campagne codée (contrôlée sans aucune chaîne de la table de correspondance, qui reste sur le poste ; empreintes recoupées) ; vérification à blanc des cinq variantes sur le cœur 0 ; script d'attente lancé (processus 1319649) | **programmée** |
