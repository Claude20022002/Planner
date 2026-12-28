# Session du 27 déc. 2026 : feat/cou-02-ouvrir-devoirs

- **Fonction** : COU-02, mise en service des devoirs avec fichier.
- **Demande** : le chef, 27 déc. : ouvrir les devoirs dans la vraie application, dans une PR à part **qu'il fusionne lui-même**.
- **Base** : #716, puis #720 (plus de bouton « Créer ») et #721 (suivi des rendus), fusionnées dans cette branche. À fusionner après elles.

## Fait

- `shared/fonctions.js` : `DEVOIRS_FICHIER_ACTIFS` vaut `true`, pour le site et l'application.
- `backend/.env.example` et `.env.docker.example` : la variable du serveur, ce qu'elle ouvre et ce qu'elle demande.
- Deux tests supposaient les devoirs fermés : la page d'une classe attend maintenant la ligne « Devoirs », l'autre simule la fermeture.
- `docker-compose.yml` ne change pas : la variable passe par le fichier d'environnement du serveur.

## Vérifié

- 85 fichiers de tests du téléphone touchés par le drapeau : seuls ces trois-là changeaient ; corrigés, 54 tests verts.
- Essai local, drapeau et stockage allumés : le prof crée le devoir et son énoncé, l'étudiant ouvre l'énoncé et rend sa copie, le prof la voit.

## Non vérifié

- Le parcours du site `devoirs-fichier.spec.cjs` n'a pas tourné : il demande `PARCOURS_DEVOIRS_FICHIER=1` et Docker.
- Aucun écran vu sur un vrai téléphone. Aucun essai sur le serveur de production.

## Au déploiement (chef)

1. Vérifier que le stockage des fichiers répond et que la migration 0101 est passée.
2. Poser `DEVOIRS_FICHIER_ACTIFS=true` dans l'environnement du serveur, puis reconstruire le site.
3. Pour refermer : `false` au même endroit. Les devoirs restent en base.

## Prompt de reprise

```text
Tu reprends COU-02, ouverture des devoirs, sur feat/cou-02-ouvrir-devoirs, dossier ..\travaux-planner\cou-02-ouvrir-devoirs.
Lis AGENTS.md, docs/conception/espace-de-cours/cou-02-devoirs.md (§ 4.7) et cette fiche.
Fait : drapeau, modèles d'environnement, tests, documents. Reste : CI, puis fusion par le chef seul, après #712, #716, #720 et #721.
```
