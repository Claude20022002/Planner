# TASK-CX-20b · Compléter les épreuves de CX-20 (tests seulement)

Recette de CX-20 par le coordinateur (`f80b324c`) : 164 tests relancés ; épreuve à part de 224 fenêtres (sept stratégies, S1 à S3, tensions moyenne et serrée, deux campus, 12 000 puis 60 000 coups) : **0 gelée déplacée, 0 planning refusé**. Le code n'est pas en cause, les épreuves le sont : huit mutants du coordinateur sur onze survivent à `test_fenetres.py` et `test_noyau.py`.

| Mutant | Fichier | Attendu |
|---|---|---|
| épinglée choisie comme libre (`true && (selection …)` dans `Fenetre`) | `Fenetre.java` | **tué** : E1 dit qu'une épinglée n'est jamais libre ; aucun test ne sélectionne une épinglée |
| reprise partielle (une libre n'est pas retirée avant la pose) | `TemoinFenetre.reprendre` | **tué** : la série de 500 coups ne traverse aucune reprise (cycle d'au moins 5 000 coups, 250 par séance) |
| reprise sans la salle | `TemoinFenetre.reprendre` | **tué** |
| témoin qui garde le pire (`candidat <= cout`) | `TemoinFenetre.conserver` | **tué** |
| témoin jamais conservé | `Recuit.essayer` | **tué** |
| `execution.conserver()` retiré dans une fenêtre | `Recuit.essayer` | **tué** : le meilleur global n'est jamais relu par les tests |
| `meilleurMoyen` toujours global | `Recuit` | **tué** : avec `OSCILLE` ou une fenêtre au moyen différent du meilleur global |
| garde `toucheGelee` retirée | `Recuit.essayer` | probablement équivalent (défense redondante) : le dire, ou le tuer |

À faire :
1. Un test de reprise avec fenêtre **non vide**, un budget qui traverse au moins deux reprises (S1 suffit), les sept stratégies, `--check` régulier : séances gelées en place, état repris égal au meilleur de la fenêtre (créneaux **et** salles).
2. Un test où la meilleure solution globale est mise à jour par une fenêtre et relue depuis `Execution`.
3. Un test qui sélectionne une épinglée : elle ne bouge pas et `Fenetre.libre` dit faux.
4. Les mutants du tableau ajoutés à `test_mutations_fenetres.py`, chacun tué par un de ces tests ; le dernier justifié s'il est équivalent.

Rien d'autre : aucun code du noyau, sauf défaut trouvé (le dire avant de corriger). Base `f80b324c`. Fichiers permis : `bench/kernel/test_fenetres.py`, `bench/kernel/test_mutations_fenetres.py`, et `EssaiFenetre.java` pour lire les témoins. 300 lignes au plus. Un commit, bundle `2026-12-03-cx-20b-fenetres.bundle` et rapport dans `sortie\`, sans push ni co-auteur.
