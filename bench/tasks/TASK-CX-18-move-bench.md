# TASK-CX-18 · PRÉPARÉE, NON LANCÉE (après « validé ») : banc de déplacements et vérification instantanée

**Ne pas commencer sans un message « feu vert CX-18 » du coordinateur.** Fiche : `docs/recherche/R3-reoptimisation.md` (branche `etude/mot-14-recherche`).

1. `bench/moves/` : générateur de séquences de 20 gestes sur S3 à S5 et privé 300, 800, 2 000 (trois façons : au hasard, vers un créneau préféré, vers une case prise), graines neuves, planning de départ du noyau.
2. Vérification locale : pour une séance, verdict de **chaque** position (vert, orange, rouge, règles en cause) par delta du noyau, sans recalcul complet ; mesure au 95ᵉ centile (H-inc0 < 100 ms).
3. Concordance avec `bench.verifier` sur 1 000 positions tirées (0 écart) ; test : le verdict est invariant quel que soit l'ordre des gestes précédents.
Aucune réparation ici (CX-19 ensuite). Fichiers permis : `bench/moves/`, `bench/kernel/`.
