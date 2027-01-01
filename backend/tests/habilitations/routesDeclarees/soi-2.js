/**
 * Liste blanche du test routes.declarees (ADM-01, plan adm-01-routes-declarees.md, § 4.2).
 * Routes en session dont le contrôle de l'objet est dans le contrôleur ou le service
 * (question 2), seconde partie.
 * Une entrée par route ; le commentaire renvoie à la ligne de l'annexe (adm-01-routes.md, R…) ou de
 * son avenant (adm-01-avenant-routes-absentes.md, A…) qui décrit le contrôle d'aujourd'hui.
 */

export const SOI_2 = [
    {
        categorie: "soi",
        raison: "contrôle dans le service : sa séance (enseignant, intervenant), la vie scolaire, le responsable pédagogique dans sa portée, l'étudiant pour lui-même",
        routes: [
            "POST /api/presences/scanner", // R253
            "GET /api/presences/miennes", // R254
            "GET /api/presences/absences", // MOB-31
            "POST /api/presences/seances/:id/ouvrir", // R255
            "GET /api/presences/seances/:id/code", // R256
            "GET /api/presences/seances/:id", // R257
            "PUT /api/presences/seances/:id/etudiants/:idUser", // R258
            "POST /api/presences/seances/:id/fermer", // R259
            "GET /api/presences/seances/:id/apres-coup", // R260
            "POST /api/presences/seances/:id/apres-coup", // R261
            "POST /api/presences/seances/:id/verification", // R262
            "PUT /api/presences/seances/:id/verification/:idUser", // R263
            "GET /api/presences/signalements", // R264
            "GET /api/presences/etudiants/:idUser/telephone", // R265
            "DELETE /api/presences/etudiants/:idUser/telephone", // R266
            "POST /api/presences/telephone/demande", // R267
            "GET /api/presences/telephone/demande", // R268
            "GET /api/presences/demandes-telephone", // R269
            "POST /api/presences/demandes-telephone/:id/accepter", // R270
            "POST /api/presences/demandes-telephone/:id/refuser", // R271
        ],
    },
    {
        categorie: "soi",
        raison: "devoirs à fichier : option active, puis contrôle dans le service (enseignant qui gère, étudiant de la classe pour sa copie) ; POST /api/devoirs a deux déclarations, celle-ci exige devoirs.ecrire dans la route pour le type « fichier », sinon passe à celle de devoirRoutes",
        routes: [
            "GET /api/devoirs/fichiers", // A016
            "POST /api/devoirs", // R87
            "GET /api/devoirs/:id/fichier", // A017
            "PUT /api/devoirs/:id/enonce", // A018
            "GET /api/devoirs/:id/enonce", // A019
            "PUT /api/devoirs/:id/copie", // A020
            "GET /api/devoirs/:id/copie", // A021
            "GET /api/devoirs/:id/copies/:idUser", // A022
            "PUT /api/devoirs/:id/copies/:idUser/note", // A023
            "POST /api/devoirs/:id/copies/valider", // COU-18, même contrôle que A023 (validerCopies)
        ],
    },
    {
        categorie: "soi",
        raison: "contrôle dans le service : les devoirs de ses classes (enseignant), lecture du responsable pédagogique dans sa portée",
        routes: [
            "GET /api/devoirs", // R86
            "GET /api/devoirs/:id", // R88
        ],
    },
    {
        categorie: "soi",
        raison: "contrôle dans le service : ouverture d'un support par un lecteur de la classe (A037), relevé des lecteurs par l'enseignant affecté (A038), CV d'un enseignant du cours pour l'étudiant qui a espace_cours.lire (lireCvDuCours)",
        routes: [
            "POST /api/supports-cours/:id/ouvrir", // A037
            "GET /api/supports-cours/:id/lecteurs", // A038
            "GET /api/etudiant/cours/:idCours/enseignants/:idUser/cv",
        ],
    },
    {
        categorie: "soi",
        raison: "contrôle dans le service : membres de la classe (classeQuestions), modération par le responsable pédagogique (groupesAModerer)",
        routes: [
            "GET /api/questions-classe/classes/:idCours/:idGroupe", // A024
            "GET /api/questions-classe/classes/:idCours/:idGroupe/fils", // A025
            "POST /api/questions-classe/classes/:idCours/:idGroupe/fils", // A026
            "GET /api/questions-classe/classes/:idCours/:idGroupe/demande", // A027
            "GET /api/questions-classe/classes/:idCours/:idGroupe/fils/:idQuestion", // A028
            "DELETE /api/questions-classe/classes/:idCours/:idGroupe/fils/:idQuestion", // A029
            "POST /api/questions-classe/classes/:idCours/:idGroupe/fils/:idQuestion/reponse", // A030
            "DELETE /api/questions-classe/classes/:idCours/:idGroupe/fils/:idQuestion/reponse", // A031
            "GET /api/questions-classe/classes/:idCours/:idGroupe/fils/:idQuestion/demande", // A032
            "POST /api/questions-classe/classes/:idCours/:idGroupe/fils/:idQuestion/signalements", // A033
            "GET /api/questions-classe/moderation", // A034
            "GET /api/questions-classe/classes/:idCours/:idGroupe/fils/:idQuestion/signalements/:idSignalement", // A035
            "PATCH /api/questions-classe/classes/:idCours/:idGroupe/fils/:idQuestion/signalements/:idSignalement", // A036
        ],
    },
    {
        categorie: "soi",
        raison: "contrôle dans le service : l'enseignant affecté et le responsable pédagogique, l'étudiant de la classe pour répondre",
        routes: [
            "GET /api/classes/:idCours/:idGroupe/sondages", // R323
            "POST /api/classes/:idCours/:idGroupe/sondages", // R324
            "POST /api/sondages/:id/reponse", // R325
            "POST /api/sondages/:id/cloture", // R326
            "PUT /api/sondages/:id/papier", // R327
            "DELETE /api/sondages/:id", // R328
        ],
    },
    {
        categorie: "soi",
        raison: "contrôle dans le service : l'étudiant attendu à la séance en cours pour son propre signal, l'enseignant de cette séance pour le nombre",
        routes: [
            "GET /api/classes/:idCours/:idGroupe/perdu", // A176
            "PUT /api/classes/:idCours/:idGroupe/perdu", // A177
            "DELETE /api/classes/:idCours/:idGroupe/perdu", // A178
        ],
    },
    {
        categorie: "soi",
        raison: "contrôle dans le service : avis publiés de l'école, auteur pour sa photo et son retrait",
        routes: [
            "GET /api/avis-stage", // A086
            "POST /api/avis-stage", // A087
            "GET /api/avis-stage/:id", // A088
            "PUT /api/avis-stage/:id/photo", // A089
            "GET /api/avis-stage/:id/photo", // A090
            "POST /api/avis-stage/:id/retrait", // A091
        ],
    },
    {
        categorie: "soi",
        raison: "contrôle dans le service : idées publiées de l'école, auteur et quota du compte",
        routes: [
            "GET /api/idees-projet", // A092
            "POST /api/idees-projet", // A093
            "POST /api/idees-projet/ia", // A094
            "GET /api/idees-projet/credits", // A095
            "POST /api/idees-projet/:id/retrait", // A096
        ],
    },
    {
        categorie: "soi",
        raison: "annuaire des anciens de l'école, et la fiche du compte lui-même (/moi)",
        routes: [
            "GET /api/anciens", // A097
            "GET /api/anciens/moi", // A098
            "PUT /api/anciens/moi", // A099
            "DELETE /api/anciens/moi", // A100
        ],
    },
    {
        categorie: "soi",
        raison: "contrôle dans le service : l'étudiant titulaire du stage, le référent actif désigné, la scolarité",
        routes: [
            "GET /api/conventions-stage/:id/mon-stage", // A164
            "PATCH /api/conventions-stage/:id/remises/:type/echeance", // A165
            "PUT /api/conventions-stage/:id/remises/:type/fichier", // A166
            "GET /api/conventions-stage/:id/remises/:type/fichier", // A167
            "PUT /api/conventions-stage/:id/remises/:type/papier", // A168
            "GET /api/conventions-stage/:id/messages", // A169
            "POST /api/conventions-stage/:id/messages", // A170
        ],
    },
    {
        categorie: "soi",
        raison: "contrôle dans le service : l'étudiant pour sa convention, le référent, le responsable de la filière, l'administration pour signer",
        routes: [
            "GET /api/conventions-stage", // A071
            "POST /api/conventions-stage", // A072
            "GET /api/conventions-stage/:id", // A073
            "PUT /api/conventions-stage/:id", // A074
            "POST /api/conventions-stage/:id/depot", // A075
            "POST /api/conventions-stage/:id/signature", // A076
            "POST /api/conventions-stage/:id/refus", // A077
            "DELETE /api/conventions-stage/:id", // A078
        ],
    },
    {
        categorie: "soi",
        raison: "contrôle dans le service (accesConvention, choisirReferent) : la scolarité, le référent et le responsable de la filière, l'étudiant titulaire",
        routes: [
            "GET /api/conventions-stage/:id/suivi", // A079
            "POST /api/conventions-stage/:id/presences", // A080
            "DELETE /api/conventions-stage/:id/presences/:idPresence", // A081
            "POST /api/conventions-stage/:id/jalons/:type", // A082
            "POST /api/conventions-stage/:id/referent", // A083
            "POST /api/conventions-stage/:id/lien-suivi", // A084
            "DELETE /api/conventions-stage/:id/lien-suivi", // A085
        ],
    },
    {
        categorie: "soi",
        raison: "contrôle dans le service : l'administration par le rôle de compatibilité (exigerAdmin), le titulaire pour ses documents",
        routes: [
            "GET /api/documents/modeles", // A040
            "POST /api/documents/modeles", // A041
            "PUT /api/documents/modeles/:id", // A042
            "GET /api/documents", // A043
            "POST /api/documents", // A044
            "GET /api/documents/:id", // A045
            "POST /api/documents/:id/revocation", // A046
            "POST /api/documents/:id/archive", // A047
            "GET /api/documents/:id/archive", // A048
        ],
    },
    {
        categorie: "soi",
        raison: "contrôle dans le service (annexe, tableau DOC-03) : l'étudiant pour ses demandes, documents.demandes.delivrer pour la file, notes.releve.delivrer pour un bulletin",
        routes: [
            "GET /api/demandes-documents/modeles",
            "GET /api/demandes-documents/catalogue/enseignant",
            "GET /api/demandes-documents",
            "POST /api/demandes-documents",
            "GET /api/demandes-documents/:id",
            "POST /api/demandes-documents/:id/retirer",
            "POST /api/demandes-documents/:id/prendre",
            "POST /api/demandes-documents/:id/bloquer",
            "POST /api/demandes-documents/:id/debloquer",
            "POST /api/demandes-documents/:id/refuser",
            "POST /api/demandes-documents/:id/delivrer",
            "POST /api/demandes-documents/:id/reprendre",
            "GET /api/demandes-documents/:id/fichier",
        ],
    },
    {
        categorie: "soi",
        raison: "aDroit dans la route : l'étudiant déposant pour son fichier, justificatifs.traiter pour la scolarité",
        routes: [
            "GET /api/justificatifs/:id/fichier", // A111
        ],
    },
    {
        categorie: "soi",
        raison: "liens de la bibliothèque visibles par tout compte connecté de l'école (A003)",
        routes: [
            "GET /api/bibliotheque/liens", // A003
        ],
    },
    {
        categorie: "soi",
        raison: "droit bibliotheque.liens.ecrire exigé par garderGestion (enveloppe de exigerDroit qui journalise les refus)",
        routes: [
            "GET /api/bibliotheque/gestion/liens", // A004
            "POST /api/bibliotheque/gestion/liens", // A005
            "PATCH /api/bibliotheque/gestion/liens/:uid", // A006
        ],
    },
    {
        categorie: "soi",
        raison: "option bibliothèque active, puis contrôle dans le service : visibilité du document, auteur, modération par le responsable pédagogique",
        routes: [
            "GET /api/bibliotheque/documents", // A007
            "GET /api/bibliotheque/mes-depots", // A008
            "GET /api/bibliotheque/moderation", // A009
            "GET /api/bibliotheque/documents/:uid", // A010
            "GET /api/bibliotheque/documents/:uid/telechargement", // A011
            "POST /api/bibliotheque/documents", // A012
            "DELETE /api/bibliotheque/documents/:uid", // A013
            "POST /api/bibliotheque/documents/:uid/moderation", // A014
            "PUT /api/bibliotheque/documents/:uid/note", // A015
        ],
    },
];
