# Bilan de la nuit du 24 décembre 2026

Rôle : bilan du coordinateur de nuit pour le chef de projet. Il dit ce qui est fait, poussé et vert, propose l'ordre des fusions et pose les questions qui reviennent au chef, chacune avec une proposition. Il couvre la nuit de 0 h 40 à 7 h. Les décisions du coordinateur sont dans `decisions.md` (lignes de 1 h 23, 1 h 45 et 5 h 27).

## 1. En tête : sécurité

- **Faille n° 1 de la nuit : gravité haute, avis privé.** Le relevé de l'équipe 6 et le texte de l'avis en brouillon sont dans `boites\securite\`, hors du dépôt. Elle pose trois questions au chef, écrites dans ce relevé : son plan court, l'ouverture de l'avis et un plan à part. Rien d'autre n'est écrit ici.
- **QUA-19, lots 3 et 5** (`fix/qua-19-lots-3-5`, poussée à `a7417542`) : l'équipe 6 l'a relue et la juge prête pour l'intégration dans #642, sans constat critique ni haut. **Condition avant la mise en service du lot 3** : lire sur le serveur la configuration des relais (`TRUST_PROXY_HOPS`, Traefik, Caddy). Le détail est dans `boites\securite\`. L'équipe 6 propose de faire cette lecture sur votre accord.
- **#615** : CodeQL est rouge, avec 15 alertes. L'équipe 6 les a toutes classées en faux positifs : un limiteur global que CodeQL ne voit pas, un corps de requête garanti `Buffer`, et une route du CV contrôlée par le service. CodeQL n'est pas un contrôle requis par la règle de `main`.

## 2. Ce qui est prêt (relu, poussé, CI verte)

| PR ou branche | Objet | État |
|---|---|---|
| #600, #601, #611, #606, #624 | PR mobiles (MOB-21, MOB-22) | vertes |
| #625 | MOB-23 lot 7a, écrans | relue ; un seul contrôle, car la PR est empilée ; une fusion simple de `main` suffit |
| #637 | MOB-16 1b, accessibilité de la carte de séance (M1 à M3) | verte, 12 sur 12 |
| #615 puis #616 | MOB-22, fiche de l'enseignant | #615 verte sauf CodeQL (§ 1) ; #616 après le squash de #615 |
| #633 | UIX-03, audits axe-core des pages 4 à 10 et corrections | verte, 12 sur 12 ; les parcours passent aussi en local, 11 sur 11 |
| #636 | EDT-11, attente de la génération | verte |
| #634 | EDT-09 E9, écran de l'issue de publication | verte ; se fusionne à tout moment |
| #645 puis #644 | correctif de la recherche des comptes, puis sa fiche de mission | vertes ; sécurité relue par l'équipe 6 |
| #618 | MOT-14 P1, visa des six précisions | verte, 13 sur 13 |
| #630 | koa (sécurité, Dependabot) | verte |

**Branches poussées sans PR** (PR à ouvrir par le chef) :

- `feat/edt-09-e3a-lots` (`6e8827b6`) et `feat/edt-09-e3b-ecrans` (`318c9797`) : studio, étape E3. Le texte de chaque PR est dans `docs/sessions/2026-12-24-feat-edt-09-e3a-lots-pr.md` et dans `…-e3b-ecrans-pr.md`.
- `fix/parcours-desactivation-nettoyage` (`03351efe`) : la version de `main` du parcours échoue 2 fois sur 6, la branche passe 6 sur 6 (`--repeat-each=2 --retries=0`).
- `feat/mob-16-1a-fil` (`64c9df84`), `fix/qua-19-lots-3-5` (`a7417542`, à intégrer dans #642).
- Documents et études : `etude/iag-modeles-ouverts`, `doc/exp-08-plan-intrusion`, `feat/adm-01d-navigation`, `doc/uix-14-inventaire-roles`.
- Études du solveur, jamais fusionnées : `etude/mot-14-p3-mesure` (`7299801b`) et `etude/mot-14-p1-mesure` (`a9e79ea0`, outil CX-35).

## 3. Ce que la nuit a trouvé et corrigé

- **Studio (E3b)** : les parcours réels de l'équipe 4, contre le vrai serveur, ont trouvé trois défauts. Chacun est corrigé avec un test qui échoue sans le correctif :
  - le clic qui suit un glisser rechoisissait la séance ;
  - Échap ne répondait plus après un glisser ;
  - un double clic sur « Appliquer » envoyait le lot deux fois.
- **UIX-03** : les nouveaux audits ont trouvé une liste mal formée et des contrastes trop faibles :
  - la date des Notifications ;
  - le texte des puces d'état du thème sombre, qui passe de blanc à foncé. **Cela change l'aspect des puces d'alerte et d'erreur du thème sombre sur tout le site.**

  Le coordinateur a refusé de rendre le « texte désactivé » plus lisible dans tout le thème. C'est la description des états vides qui a été corrigée à la place.
- **QUA-19** : un calcul dont le lancement était refusé n'était pas arrêté (point L5-1 de la relecture). C'est corrigé et testé.

## 4. Ordre de fusion proposé

Toujours un squash, avec `--admin` une fois la CI verte. Il se fait une PR à la fois, et chaque PR empilée est mise à jour après le squash de celle du dessous.

1. **Indépendantes, dans n'importe quel ordre** : #630, #634, #636, #645 puis #644, #633.
   - Au squash de #633, retirer du message les deux lignes `Co-Authored-By` de l'ancien commit `b7636255`.
2. **Mobile** (ordre simulé par l'équipe 1, sans rien pousser) : #600, #601, #611, #606, #624, #625, #637, #615, #616.
   - Un seul conflit de code est attendu, dans `anonymisation.js`, entre #615 et #624. La règle : un seul verrou, les imports réunis, les lignes du DOC puis celles du CV. Pour `MOB-application.md`, garder les deux côtés.
   - **Attention** : `git rerere` a enregistré cette résolution dans le `.git` du dépôt principal. Git la rejouera d'office : la relire.
   - #625 : une fusion simple de `main`, sans `-s ours`.
   - #616, après le squash S de #615 :
     1. fusionner la tête de #615 ;
     2. fusionner `S^` ;
     3. vérifier que seuls les 45 fichiers propres à #616 diffèrent de S ;
     4. faire `git merge -s ours S` ;
     5. fusionner `origin/main`.

     Jamais `-s ours origin/main`.
3. **Studio** : #599, puis #608, puis E3a, puis E3b (PR à ouvrir). Entre chaque squash : `git diff <squash> <tête du dessous>` vide, puis `merge -s ours <squash>`, puis `merge origin/main`.
4. **Sécurité** : #642, une fois les lots 3 et 5 intégrés.
5. **Dependabot** : #627 à #629 (outil vidéo), vertes. #621 (actions, versions majeures), à fusionner quand vous pourrez regarder la publication suivante sur GHCR.

## 5. Questions au chef

| N° | Question | Proposition |
|---|---|---|
| 1 | Faille n° 1 : les trois questions de son relevé (`boites\securite\`) | celles de l'équipe 6 |
| 2 | Lire la configuration des relais sur le serveur avant la mise en service du lot 3 de QUA-19 ? | oui, par l'équipe 6, en lecture seule |
| 3 | Seuil du quota de lecture : une école derrière une seule adresse tient environ 4 classes en quiz en même temps | garder 10 000 et écrire dans la fiche d'installation comment le relever |
| 4 | Portée du studio pour deux rôles sans portée (relevé E3a, S-2, dans `boites\securite\`) | studio fermé en lecture à ces rôles (403), comme à l'enseignant |
| 5 | Fermer les 15 alertes CodeQL de #615 comme faux positifs, et exclure `js/missing-rate-limiting` de la configuration | oui, avec la raison dans la grille ASVS |
| 6 | Studio, E3b : le délai du verdict pendant le geste n'a pas pu être mesuré sur le build cette nuit (connexion à `vite preview`). Au serveur de développement, le 95ᵉ centile est de 3 581 ms, pour un budget de 400 ms | mesurer en E4, après avoir réglé la connexion de `vite preview` |
| 7 | MOT-14 P3 (#622) : verdict de développement **non favorable** (médiane 0,977 pour 0,95 ; le reste tient) | garder #622 en brouillon sans la fusionner, garder les branches, noter « mesurée, non retenue » dans le module (avis de l'équipe 3 et du coordinateur) |
| 8 | Solveur : débit de P2, puis M0, puis la mesure de P1 (outil CX-35 prêt, environ 2 h 10 plus l'épreuve de charge) | lancer P2 puis M0 à votre convenance ; la mesure de P1 après la relecture de l'outil par l'équipe du solveur |
| 9 | Thème sombre : puces d'état à texte foncé (§ 3) | garder, c'est la seule façon d'atteindre 4,5:1 sur ces couleurs |
| 10 | MOB-16 : depuis M1, l'effet d'appui ne réduit plus que le contenu de la carte, et non son cadre | garder, et revoir à l'essai sur un téléphone |
| 11 | #599 : la fermer comme contenue dans #608 ? | non, garder les quatre PR de la pile |
| 12 | Questions déjà posées dans les branches : ADM-01 lot d (Q1 à Q12 et 3 d'inventaire) ; EXP-08 (Q1 à Q7) ; étude des modèles ouverts (10 questions, § 12) ; UIX, rubrique « Corrections d'appel » | voir chaque plan |

## 6. Reste à faire et pièges

- **PR anciennes rouges**, non touchées cette nuit : #631 et #632 (documents seuls), puis #609, #603, #448, #447 et #53. Une mise à jour depuis `main` devrait suffire pour #631 et #632.
- **Poste** : un conteneur `hestim-solveur-parcours` resté actif après un arrêt fait dépasser 90 s au démarrage suivant des parcours. Le retirer avant de relancer.
- Le dossier `travaux-planner\fix-uix-champs-44` reste à supprimer : il est désinscrit, mais son `node_modules` était verrouillé par un processus.
- Les relevés de l'équipe 6 étaient écrits dans `boites\securite\` sans être annoncés. Le prochain coordinateur doit lire ce dossier à chaque relevé.

## 7. Commandes, une PR à la fois

```powershell
gh pr merge 630 --squash --admin
gh pr merge 634 --squash --admin
gh pr merge 636 --squash --admin
```

Ensuite, pour chaque PR de l'ordre du § 4, il faut attendre que la CI de la PR mise à jour soit verte avant de fusionner. Les PR à ouvrir (E3a, E3b, désactivation, fil de MOB-16) prennent le texte de leur fiche.
