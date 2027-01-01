/**
 * Lot de dépôt de supports (COU-21) : envoi fichier par fichier, pause, reprise, brouillon.
 * Sans React, pour les tests `node --test`. L'écran injecte le dépôt et le masquage.
 */

export const TAILLE_MAX = 20 * 1024 * 1024;
export const DELAI_ARRET_MS = 10_000;

export const ETATS = {
  ATTENTE: 'attente',
  ENVOI: 'envoi',
  PUBLIE: 'publie',
  BROUILLON: 'brouillon',
  REFUSE: 'refuse',
  A_VERIFIER: 'a_verifier',
};

const erreurArret = () => {
  const erreur = new Error('arrete');
  erreur.name = 'AbortError';
  return erreur;
};

/** Lignes du lot, dans l'ordre du choix. */
export const creerLignes = (fichiers) =>
  [...fichiers].map((fichier, i) => ({
    cle: `${i}-${fichier.name}-${fichier.size}-${fichier.lastModified ?? 0}`,
    nom: fichier.name,
    taille: fichier.size,
    fichier,
    etat: ETATS.ATTENTE,
    progression: 0,
    raison: null,
    idSupport: null,
    idSection: null,
  }));

export const creerLot = ({ fichiers, brouillon = false, idSection = null, idCours, idGroupe, titreSection }) => ({
  lignes: creerLignes(fichiers),
  brouillon: Boolean(brouillon),
  idSection: idSection ?? null,
  idCours,
  idGroupe,
  titreSection: titreSection ?? null,
  etat: 'pret',
  pause: null,
  messagePause: null,
  debut: null,
});

/** Cible du prochain fichier : la section connue, sinon la route de classe. */
export const cibleDepot = (lot) =>
  lot.idSection ? { idSection: lot.idSection } : { idCours: lot.idCours, idGroupe: lot.idGroupe };

export const tropGros = (fichier) => Number(fichier?.size) > TAILLE_MAX;

const CODES_DEPOT_EN_COURS = new Set(['DEPOTS_EN_COURS', 'DEPOT_DEJA_EN_COURS']);

/**
 * Classe une erreur d'envoi. Un refus de fichier laisse passer les suivants.
 * 503, 408, quota et dépôts en cours : rien n'est écrit, le fichier reste en attente.
 * 500, 502, 504, réseau, arrêt ou réponse perdue : le fichier passe à vérifier.
 */
export const classerErreur = (erreur) => {
  const statut = Number(erreur?.status ?? erreur?.statut);
  const code = erreur?.code;
  if (erreur?.name === 'AbortError' || erreur?.arrete) return { type: 'arret' };
  if (statut === 429 && CODES_DEPOT_EN_COURS.has(code)) return { type: 'occupe', raison: erreur.message };
  if (statut === 429) return { type: 'quota', raison: erreur.message };
  if (statut === 408 || code === 'DELAI_LECTURE_DEPOT') return { type: 'delai', raison: erreur.message };
  if (statut === 503) return { type: 'stockage', raison: erreur.message };
  if (statut >= 500) return { type: 'serveur', raison: erreur.message };
  if (erreur?.reseau || erreur?.perdu || !statut) return { type: 'perdu', raison: erreur?.message };
  return { type: 'refuse', raison: erreur.message };
};

const PAUSE_SANS_ECRITURE = new Set(['quota', 'occupe', 'stockage', 'delai']);

export const fichiersAReprendre = (lot) => (lot?.lignes ?? []).filter((l) => l.etat === ETATS.ATTENTE);

/** Un lot en pause garde des fichiers : un nouveau choix les remplacerait, il attend la reprise ou l'abandon. */
export const lotEnSuspens = (lot) => lot?.etat === 'envoi' || (lot?.etat === 'pause' && fichiersAReprendre(lot).length > 0);

/** Abandonne les fichiers qui attendent ; ce qui est arrivé, refusé ou à vérifier reste au bilan. */
export const abandonnerRestants = (lot) => ({
  ...lot, etat: 'termine', pause: null, messagePause: null, lignes: lot.lignes.filter((l) => l.etat !== ETATS.ATTENTE),
});

export const bilanDe = (lot) => {
  const lignes = lot?.lignes ?? [];
  return {
    publies: lignes.filter((l) => l.etat === ETATS.PUBLIE),
    brouillons: lignes.filter((l) => l.etat === ETATS.BROUILLON),
    refuses: lignes.filter((l) => l.etat === ETATS.REFUSE),
    aVerifier: lignes.filter((l) => l.etat === ETATS.A_VERIFIER),
    restants: lignes.filter((l) => l.etat === ETATS.ATTENTE || l.etat === ETATS.ENVOI),
  };
};

export const montrerArreter = (lot, maintenant = Date.now()) =>
  lot?.etat === 'envoi' && lot.debut != null && maintenant - lot.debut >= DELAI_ARRET_MS;

/**
 * Un brouillon demandé doit rester invisible. Un serveur plus ancien rend `visible: true` :
 * le client masque alors le support. L'échec du masquage laisse le fichier « à vérifier ».
 */
export const assurerBrouillon = async (support, { brouillon, masquer }) => {
  if (!brouillon) return { support, masque: true, ancienServeur: false };
  if (support?.visible === false) return { support, masque: true, ancienServeur: false };
  try {
    const masque = await masquer(support.id_support);
    return { support: { ...support, ...masque, visible: false }, masque: true, ancienServeur: true };
  } catch (erreur) {
    return { support, masque: false, ancienServeur: true, erreurMasque: erreur };
  }
};

const copier = (lot) => ({ ...lot, lignes: lot.lignes.map((l) => ({ ...l })) });

/**
 * Envoie les fichiers encore en attente, un par un. `outils.deposer(ligne, options)` rend le support.
 * `outils.masquer(id)` pose `visible: false`. `outils.enLigne()` dit si le réseau est là.
 */
export const executerLot = async (lot, outils) => {
  const { deposer, masquer, signal, onMaj, enLigne = () => true, maintenant = () => Date.now() } = outils;
  lot.etat = 'envoi';
  lot.pause = null;
  lot.messagePause = null;
  lot.debut = maintenant();
  onMaj?.(copier(lot));

  for (const ligne of lot.lignes) {
    if (ligne.etat !== ETATS.ATTENTE) continue;
    if (signal?.aborted) {
      lot.pause = 'arret';
      break;
    }
    if (!enLigne()) {
      lot.pause = 'reseau';
      break;
    }
    if (tropGros(ligne.fichier)) {
      ligne.etat = ETATS.REFUSE;
      ligne.raison = 'tropGros';
      onMaj?.(copier(lot));
      continue;
    }

    ligne.etat = ETATS.ENVOI;
    ligne.progression = 0;
    onMaj?.(copier(lot));

    try {
      const support = await deposer(ligne, {
        cible: cibleDepot(lot),
        brouillon: lot.brouillon,
        signal,
        onProgression: (p) => {
          ligne.progression = p;
          onMaj?.(copier(lot));
        },
      });
      if (support?.id_section) lot.idSection = support.id_section;
      const suite = await assurerBrouillon(support, { brouillon: lot.brouillon, masquer });
      ligne.idSupport = support?.id_support ?? null;
      ligne.idSection = lot.idSection;
      ligne.progression = 100;
      if (lot.brouillon && !suite.masque) {
        ligne.etat = ETATS.A_VERIFIER;
        ligne.raison = 'masqueEchoue';
      } else {
        ligne.etat = lot.brouillon ? ETATS.BROUILLON : ETATS.PUBLIE;
        if (suite.ancienServeur) ligne.ancienServeur = true;
      }
    } catch (erreur) {
      const classe = classerErreur(erreur);
      if (classe.type === 'refuse') {
        ligne.etat = ETATS.REFUSE;
        ligne.raison = classe.raison;
        ligne.progression = 0;
      } else if (PAUSE_SANS_ECRITURE.has(classe.type)) {
        ligne.etat = ETATS.ATTENTE;
        ligne.progression = 0;
        lot.pause = classe.type;
        lot.messagePause = classe.raison;
        onMaj?.(copier(lot));
        break;
      } else {
        ligne.etat = ETATS.A_VERIFIER;
        ligne.raison = classe.raison ?? (classe.type === 'arret' ? 'arret' : 'perdu');
        lot.pause = classe.type === 'arret' ? 'arret' : classe.type === 'serveur' ? 'serveur' : 'reseau';
        onMaj?.(copier(lot));
        break;
      }
    }
    onMaj?.(copier(lot));
  }

  const reste = lot.lignes.some((l) => l.etat === ETATS.ATTENTE);
  if (lot.pause) lot.etat = 'pause';
  else if (reste) lot.etat = 'pause';
  else lot.etat = 'termine';
  onMaj?.(copier(lot));
  return lot;
};

export const preparerReprise = (lot) => {
  lot.pause = null;
  lot.messagePause = null;
  lot.etat = 'pret';
  return lot;
};

export { erreurArret };
