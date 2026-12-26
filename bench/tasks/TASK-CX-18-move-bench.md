# TASK-CX-18 · LANCÉE le 3 décembre (feu vert du chef) : banc de déplacements et vérification instantanée

Après CX-17b. Branche `etude/mot-14-deplacements`, dossier `..\mot-14-deplacements`, base `etude/mot-14-banc-solveur`. Fiche de recherche : `..\mot-14-recherche\docs\recherche\R3-reoptimisation.md` (§ 2, § 4, § 5) ; lire aussi Q3 et Q8 dans `QUESTIONS.md`, même dossier.

1. `bench/moves/` : générateur de séquences de 20 gestes sur S3 à S5 et privé 300, 800, 2 000 (trois façons : au hasard, vers un créneau préféré, vers une case prise), graines de calibration **1 à 99** seulement, planning de départ du noyau.
2. Vérification locale : pour une séance, verdict de **chaque** position (vert, orange, rouge, règles en cause) par delta du noyau, sans recalcul complet ; mesure au 95ᵉ centile dans un processus **déjà chaud** (H-inc0 < 100 ms ; rendre aussi la première mesure à froid).
3. Enregistrement `move_record` en JSONL, propre à `bench/moves/` (graine, instance, geste, séance, position, verdict, règles, latence en ms). `bench/schemas/` et le contrat ne changent pas : le coordinateur y portera le format après la recette.
4. Concordance avec `bench.verifier` sur 1 000 positions tirées (0 écart) ; test : le verdict est invariant quel que soit l'ordre des gestes précédents.

Sans calendrier : ne rien reprendre de CX-16 ni de CX-17, qui ne sont pas fusionnées. Dans `bench/kernel/`, **ajouter** des fichiers, ne pas modifier ceux que CX-17 modifie (`Calendrier`, `Controle`, `Donnees`, `EtatCalendrier`, `OccupationCalendrier`, `__init__.py`, `calendrier.py`) ; si c'est nécessaire, s'arrêter et le demander.
Aucune réparation ici (CX-19 ensuite) ; aucun calcul sur le serveur ; ITC-2007 pairs et graines 301 à 303 scellées ; graines 401 à 403 réservées à `reconfirm`. Fichiers permis : `bench/moves/`, `bench/kernel/` (ajouts). Mutants et tests dans la livraison, rapport et bundle dans `sortie\`, sans push.
