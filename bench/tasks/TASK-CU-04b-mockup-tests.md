# TASK-CU-04b · Maquette de déplacement : corrections après relecture de CU-04

Branche `etude/mot-14-tableau`, dossier `..\mot-14-tableau`, base `51528e5a`. Écrire dans `dashboard/` et une fiche de session, rien d'autre. Les trois fichiers de `bench/` non commités restent intacts.

Relu par le coordinateur : 45 tests réussis, aucune erreur ni débordement dans Chromium (1280 et 390, clair et sombre), déplacement et Ctrl+Z au clavier réussis. À corriger :

1. **Q18** : la décision du chef permet **deux séances en plus du geste** (trois déplacées en tout) ; la consigne de CU-04 (« retirer toute proposition à 3 séances ») la contredisait, la décision l'emporte. Ajouter une proposition à deux en plus, quand elle existe sans case double ni épinglée déplacée. Toujours trois propositions au plus.
2. **Dialogue de forçage** : Tab en sort (vers le corps de page, puis l'en-tête), alors que `aria-modal` est vrai. Piéger Tab et Maj+Tab comme dans « Déplacer vers… » ; à la fermeture, rendre le focus au bouton d'origine.
3. `btn-theme` mesure 42 px de haut : 44 au moins.
4. **Téléphone** : l'aide parle de glisser alors que la modification est coupée. Phrase propre à la consultation, et pas de consigne de survol. Le bouton « Déplacer vers… » masqué ou désactivé comme aujourd'hui.
5. **Tests qui mordent.** Sur l'ancienne version, tout le fichier échoue à l'import : cela ne prouve rien test par test. Neuf mutants du coordinateur sur quatorze survivent : case double tolérée dans la proposition à deux séances (dire si équivalent) ; occupant épinglé déplacé ; proposition à deux séances disparue ; décompte des créneaux libres comptant l'emplacement actuel ; dépôt permis à 390 px ; épinglée déplaçable ; forçage offert partout ; proposition appliquée sans annulation possible ; icône d'impossible absente. Un test tue chacun, par le comportement (fonctions pures sorties de `deplacement.js` si besoin), pas par la lecture du texte source.
6. `dashboard/tests/deplacement.test.js` a 314 lignes : découper (300 au plus).
7. Captures : `playwright` est dans `frontend/node_modules` du dépôt principal ; si le lancement vous est refusé, dites-le, le coordinateur les refera.

Seuil entre téléphone et tablette (votre question 1) : **600 px** (chef, 4 décembre) ; consultation seule à 600 px ou moins, modification au-dessus, avec un test à 600 et à 601. Votre question 2 : proposition acceptée.

Terminé quand : `node --test dashboard/tests/*.test.js` passe ; rapport dans `..boites\cursor\sortie\` avec le mutant tué par chaque test. Jamais de push.
