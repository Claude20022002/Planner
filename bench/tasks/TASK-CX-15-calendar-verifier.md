# TASK-CX-15 · Calendrier (contrat v1.3) : vérificateur et générateur

Confiée à Codex par le coordinateur le 3 décembre 2026. Plan **validé par le chef**. Branche `etude/mot-14-calendrier-banc`, dossier `..\travaux-planner\mot-14-calendrier-banc` (créé par le coordinateur au moment de l'envoi).

1. **Vérificateur** (`bench/verifier/`) : contrat § 3.7 seul, **semaine par semaine**, sans regrouper en segments (c'est ce que fera le moteur : les deux écritures doivent différer). Sans `calendrier`, rapport identique au bit près. Entrées invalides : code 2.
2. **Générateur** (`bench/generator/`) : option `calendar` (défaut : aucune, empreintes inchangées sur dix instances) ; familles `staggered` (groupes décalés, masques par feuille, séances communes par union), `holidays` (jours fermés), `volumes` (heures tenues **ou** manquantes avec la preuve du manque),
   `calendar_only` (faisable **seulement** grâce à des masques disjoints ; preuve par comptage que la même instance sans calendrier est infaisable). Témoin planté vérifié.
3. **Adaptateurs, noyau, prototype** (`bench/adapters/`, `bench/kernel/export.py`) : **refus clair** si `calendrier` est présent, testé.
4. **Tests** : les quatre relations du § 3.7 ; oracle écrit dans le test (parcours naïf de toutes les réunions datées) contre le vérificateur sur 200 instances tirées, 0 écart règle par règle ; un mutant par ligne du tableau du § 3.7, tué.

Fichiers permis : ceux cités, leurs tests. Interdits : contrat et schémas (une erreur du contrat se signale dans le rapport, **elle ne se corrige pas**), `bench/kernel/java`, `proto/`, `solver/`, `backend/`, `docs/`, instances ITC-2007 paires, graines 301 à 303.

Acceptation : `..\bench-venv\Scripts\python -m pytest -q bench/verifier bench/generator bench/adapters bench/kernel --basetemp .local\pt`. Bundle et rapport dans `sortie\`. Ne range que CE message ; aucune ligne de co-auteur.
