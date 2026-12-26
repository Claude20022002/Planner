# MOB-25, lot C · Le catalogue des jeux du prof, sur ordinateur

| | |
|---|---|
| Plan | [mob-25-espace-du-prof.md](../../conception/application/mob-25-espace-du-prof.md), § 4.6, **validé par le chef le 26 déc. 2026**, sur `etude/mob-25-espace-du-prof` (`ef9d0f5ae`), écran 10 de la maquette |
| Agent | session « Recette R3 accessibilité et #579 » ; la recette R3 reprend la main dès que la coordination le dit |
| Branche | `feat/mob-25-c-catalogue-jeux`, depuis `ef9d0f5ae` |
| Dossier | `..\travaux-planner\mob-25-c-catalogue-jeux` |

## À faire

Le § 4.6 : jeu à la une de la semaine, « Reprendre », un rayon par domaine, recherche et filtre, fiche d'un jeu, message sous 900 px. Les images viennent de `shared/jeux/images/`, les textes de `shared/jeux/catalogue.js`. Les données viennent de l'accueil des jeux déjà servi : aucune route nouvelle.

**Pour le prof seulement.** `AccueilJeux.jsx` renvoie toujours l'étudiant vers `/quiz` : ne pas le changer. Les parties rejointes par code ou par QR restent comme elles sont.

## Fichiers que vous pouvez écrire

`frontend/src/pages/jeux/Jeux.jsx`, `frontend/src/components/jeux/CatalogueJeux.jsx` et les fichiers créés `JeuALaUne.jsx`, `RayonJeux.jsx`, `FicheJeu.jsx` ; les textes et les tests de ces écrans ; une ligne dans le fichier du module JEU ; votre fiche de session. Si une accroche du téléphone (`mobile/src/jeux/accroches.js`) doit servir au site, la demander d'abord : elle passerait dans `shared/`.

## Conditions

- Textes du § 4 du plan, français, anglais et arabe là où l'écran a déjà ces langues, passés au skill unslop (`C:\Users\clusa\.agents\skills\unslop\SKILL.md`).
- Accessibilité du § 8 du plan ; les sept suites de règles d'interface.
- Une commande lourde à la fois ; ni Docker, ni émulateur, ni les ports 5000 et 8200 : le chef essaie l'application.
- Fichiers de moins de 300 lignes ; pas de co-auteur ; pas de push ; `suivi.md` non modifié.
- Si le code contredit le plan : s'arrêter et écrire à la coordination de Cursor.
- À la fin : fiche de session, SHA et chiffres à la coordination de Cursor.

## Réponses de la coordination, 26 déc. (réversibles, internes au module)

1. **Accroches** : `shared/jeux/accroches.js` créé avec le même contenu ; `mobile/src/jeux/accroches.js` le réexporte. Ces deux fichiers entrent dans le périmètre.
2. **Reste de la page** : rien n'est retiré. Parties en cours, puis catalogue, puis le reste dessous.
3. **Taille** : `ModulesJeux.jsx`, `HistoriqueJeux.jsx` et `rayons.js` avec son test entrent dans le périmètre. L'extraction se fait dans un commit à part, sans changement de comportement.
4. **Sous 900 px** : le message remplace le catalogue seulement.

**« Mes quiz » reste** (chef, 26 déc.) : ce sont les petits quiz du prof pour sa classe, « notre propre Wooclap ». Ce n'est pas un doublon ; aucune question à poser.

## Relecture du 26 déc., 22 h (`1e1512f13`)

Lu en entier, accepté. PR #707 en brouillon. **Reste** : `catalogue.spec.cjs` et `games.spec.cjs` sur le poste, puis le regard sur les captures ; le catalogue n’a encore été vu dans aucun navigateur.
