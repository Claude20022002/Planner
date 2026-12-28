/**
 * Interrupteurs des fonctions, lus par le site et par l'application (un seul endroit à changer).
 *
 * Devoirs (plan assainissement, lot D-1) : l'école ne fait pour le moment que des jeux
 * pédagogiques. Les devoirs sont masqués, pas supprimés : écrans, routes et traductions restent
 * dans le code, pour qu'ils puissent revenir en passant l'interrupteur à true. Le serveur les
 * ferme de son côté par sa variable DEVOIRS_ACTIFS (lot D-2).
 */
export const DEVOIRS_ACTIFS = false;

/**
 * Devoirs avec rendu de fichier (COU-02), ouverts par décision du chef de projet, le 27 décembre 2026.
 * Le serveur a son propre drapeau, la variable DEVOIRS_FICHIER_ACTIFS : les deux s'ouvrent ensemble,
 * avec le stockage des fichiers (S3_*). Serveur fermé, les écrans disent que les devoirs sont
 * indisponibles. Passer à false pour masquer les écrans.
 */
export const DEVOIRS_FICHIER_ACTIFS = true;

/**
 * Règles de dépôt posées par l'enseignant sur un devoir (COU-17) : types de fichier, poids, points à vérifier.
 * Éteint : l'enseignant ne voit pas la ligne « Règles de dépôt ». Le serveur a son propre drapeau, la variable
 * REGLES_DEPOT_ACTIVES : les deux s'ouvrent ensemble, quand l'application qui affiche les règles est publiée.
 * Une règle déjà posée reste lue et appliquée, même éteint.
 */
export const REGLES_DEPOT_ACTIVES = false;

/**
 * Justificatifs d'absence (VSC-03a) : l'étudiant dépose, la scolarité décide. Éteint : aucune entrée de menu,
 * aucune page, aucun appel au serveur, qui a son propre drapeau (JUSTIFICATIFS_ACTIFS). Les deux s'ouvrent
 * ensemble, jamais l'un sans l'autre, avec l'accord écrit du chef et la liste de contrôle d'activation.
 */
export const JUSTIFICATIFS_ACTIFS = false;

/**
 * Contexte i18next des textes qui citent les devoirs : rend 'sansDevoirs' quand ils sont masqués,
 * undefined sinon. t('cle', { context: CONTEXTE_DEVOIRS }) lit alors 'cle_sansDevoirs' s'il existe,
 * et 'cle' sinon : seuls les textes qui parlent de devoirs ont besoin d'une variante.
 */
export const CONTEXTE_DEVOIRS = DEVOIRS_ACTIFS ? undefined : 'sansDevoirs';

/**
 * Partie de quiz ouverte depuis l'application (scan du QR projeté, onglet Activités). Décision du
 * chef de projet, le 11 octobre : tant que les quiz ne comptent pas dans la note, la partie s'ouvre
 * dans une vue navigateur, comme Wooclap, ce qui allège l'application. Le lecteur natif
 * (mobile/src/app/quiz.jsx) reste dans le code : il bloque les captures d'écran et signale les
 * sorties de l'application, utiles le jour où des devoirs notés (QCM) reviennent. Passer à true
 * pour le rallumer.
 */
export const QUIZ_DANS_L_APPLICATION = false;

/**
 * « Mes surveillances » de l'administration (examens qu'un membre du personnel surveille). Décision
 * du chef de projet, le 21 octobre : masqué pour le moment. La page reste (c'est aussi « Mes
 * examens » de l'étudiant), et l'administration désigne toujours les surveillants dans Examens.
 * Passer à true pour rendre l'entrée du menu.
 */
export const SURVEILLANCES_ACTIVES = false;

/**
 * Annonces écrites par les enseignants à leurs classes (COU-12, visa du chef le 5 décembre 2026).
 * L'entrée « Annonces » du menu enseignant est visible. Le serveur n'accepte l'envoi que si sa
 * variable ANNONCES_ENSEIGNANTS_ACTIVES vaut « true ». Les deux se règlent ensemble à la mise en
 * service, puis le site est reconstruit. Un responsable de filière voit le menu même si l'envoi
 * est fermé. Tout le monde lit les annonces reçues.
 */
export const ANNONCES_ENSEIGNANTS_ACTIVES = true;
