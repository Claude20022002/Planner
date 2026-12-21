// Rôle : cycle de vie d'un appel hors ligne (MOB-08) : préparer en ligne, cocher sur le téléphone,
// sceller, envoyer, puis conclure ; les noms sont effacés dès le reçu. Le coffre garde l'instantané
// et l'ancrage client du verrou d'horloge ; le serveur juge les droits, les heures et l'état de la
// séance. Rien n'est envoyé deux fois : le lot scellé garde son identifiant et son contenu jusqu'à la
// réponse, et le serveur restitue le reçu d'un lot déjà appliqué.
import { appelHorsLigneDisponible, deverrouillerAppelHorsLigne, envoyerAppelHorsLigne, preparerAppelHorsLigne } from './api';
import { appareilHorsLigne } from './appareil';
import * as coffre from './coffre';
import { creerHorloge, mesurerSaisie, maintenantMonotone, ruptureMonotone } from './horloge';
import { uuidV4 } from './identifiants';
import { choixAnterieurs, choixComplet, decisionApresEnvoi, lotDe, manquants, preparationExpiree } from './regles';

// L'ancrage client est gardé dans la ligne : sans lui, l'écart depuis le verrou vaudrait zéro à chaque mesure
const horlogeDe = (ligne) =>
  creerHorloge(ligne, ligne.ancre_mur ?? undefined, ligne.ancre_monotone ?? undefined, Boolean(ligne.repere_rompu));

const lotProvisoire = (lot) =>
  Boolean(lot?.provisoire || lot?.fin?.provisoire || (lot?.choix ?? []).some((c) => c?.provisoire));

/** Le serveur a-t-il configuré le secret dédié ? Sinon le parcours en ligne et la feuille M-1 restent. */
export const disponible = async () => Boolean((await appelHorsLigneDisponible())?.disponible);

/** Après un redémarrage, un brouillon dont la monotone est repartie est marqué rompu au coffre. */
const signalerRupture = async (compte, ligne) => {
  if (!ligne || ligne.etat !== 'brouillon' || ligne.repere_rompu || !ruptureMonotone(horlogeDe(ligne))) return ligne;
  try {
    await coffre.marquerRompu?.(compte, ligne.id);
  } catch {
    // le drapeau sera de nouveau posé à la première coche
  }
  return { ...ligne, repere_rompu: true };
};

/** Préparations d'un compte, échues purgées. Lève COFFRE_NON_CHIFFRE si SQLCipher n'est pas compilé. */
export const preparations = async (compte) => {
  await coffre.purgerExpirees();
  return Promise.all((await coffre.lireToutes(compte)).map((ligne) => signalerRupture(compte, ligne)));
};

/** Lit une préparation ; une préparation échue perd ses noms et son lot dès la lecture. */
export const preparation = async (compte, id) => {
  const ligne = await coffre.lire(compte, id);
  if (!ligne) return ligne;
  if (!preparationExpiree(ligne.expire_le)) return signalerRupture(compte, ligne);
  if (!ligne.attendus.length && !Object.keys(ligne.choisis).length && !ligne.lot) return ligne;
  await coffre.conclure(
    compte, id, ligne.etat,
    { code: ligne.code, recu_le: ligne.recu_le, termine_declare_le: ligne.termine_declare_le, provenance: ligne.provenance },
    true
  );
  return { ...ligne, attendus: [], choisis: {}, lot: null, fin: null };
};

/**
 * Prépare une séance : le serveur relit les droits et rend l'instantané minimal (en-tête, attendus,
 * statuts officiels) et le repère signé. Aucune ouverture d'appel, aucun QR.
 */
export const preparer = async (compte, id) => {
  const appareil = await appareilHorsLigne();
  const reponse = await preparerAppelHorsLigne(id, { compte: String(compte), appareil });
  const maintenant = Date.now();
  const ancre_monotone = maintenantMonotone();
  const ligne = {
    compte: String(compte),
    id: String(id),
    appareil,
    repere: reponse.repere,
    serveur_le: Number(reponse.serveur_le),
    repere_le: Number(reponse.repere_le),
    expire_le: Number(reponse.expire_le),
    session_expire_le: Number(reponse.session_expire_le),
    ancre_mur: maintenant,
    ancre_monotone,
    repere_rompu: false,
    jour: String(reponse.seance?.date ?? '').slice(0, 10),
    fuseau: reponse.fuseau ?? null,
    seance: reponse.seance ?? null,
    attendus: (reponse.attendus ?? []).map(({ id_user, prenom, nom, statut }) => ({ id_user, prenom, nom, statut })),
    choisis: {},
    etat: 'brouillon',
    lot: null,
    fin: null,
    code: null,
    recu_le: null,
    termine_declare_le: null,
    provenance: null,
    cree_le: maintenant,
    modifie_le: maintenant,
  };
  await coffre.ecrire(ligne);
  return ligne;
};

/**
 * Reprise en ligne : le serveur redonne le verrou d'horloge (et relit les droits) sans redonner de
 * préparation après l'échéance. Hors réseau, l'horloge enregistrée reprend.
 */
export const rafraichir = async (compte, id) => {
  const ligne = await coffre.lire(compte, id);
  if (!ligne) return null;
  try {
    const verrou = await deverrouillerAppelHorsLigne(id, { compte: String(compte), appareil: ligne.appareil, repere: ligne.repere });
    await coffre.majHorloge(compte, id, verrou, { ancre_mur: Date.now(), ancre_monotone: maintenantMonotone() });
    return verrou;
  } catch (erreur) {
    if (erreur?.code === 'DROIT_RETIRE' || erreur?.code === 'REPERE_INDISPONIBLE') {
      await coffre.conclure(compte, id, 'refuse', { code: erreur.code }, true);
    }
    return null;
  }
};

/** Coche un étudiant : l'écriture locale est confirmée avant que l'écran ne la montre. */
export const choisir = async (compte, id, idUser, statut) => {
  const ligne = await coffre.lire(compte, id);
  if (!ligne) return { refus: 'INTROUVABLE' };
  if (ligne.etat !== 'brouillon') return { refus: 'SCELLE' };
  const mesure = mesurerSaisie(horlogeDe(ligne), ligne.jour);
  if (!mesure) return { refus: 'HEURE_INCOHERENTE' };
  const choisis = { ...ligne.choisis, [idUser]: { statut, ...mesure } };
  if (mesure.provisoire) await coffre.majChoix(compte, id, choisis, true);
  else await coffre.majChoix(compte, id, choisis);
  return { choisis };
};

/**
 * Termine la saisie : tout le monde a un choix, l'heure de fin est couverte, le lot est scellé avec
 * son identifiant. Ce qui manque est rendu, jamais complété d'office.
 */
export const terminer = async (compte, id) => {
  const ligne = await coffre.lire(compte, id);
  if (!ligne) return { refus: 'INTROUVABLE' };
  if (ligne.etat !== 'brouillon') return { refus: 'SCELLE' };
  if (!choixComplet(ligne.attendus, ligne.choisis)) {
    return { manquants: manquants(ligne.attendus, ligne.choisis).map((e) => e.id_user) };
  }
  const fin = mesurerSaisie(horlogeDe(ligne), ligne.jour);
  if (!fin || !choixAnterieurs(ligne.choisis, fin)) return { refus: 'HEURE_INCOHERENTE' };
  const lot = lotDe(ligne.attendus, ligne.choisis, uuidV4(), fin);
  await coffre.sceller(compte, id, lot);
  return { lot };
};

/** Envoie un lot scellé. Un refus métier laisse une trace, une panne réseau laisse « en attente ». */
export const envoyer = async (ligne) => {
  if (ligne?.etat !== 'attente' || !ligne.lot) return null;
  let reçu;
  try {
    // Un lot mesuré après redémarrage passe d'abord par la relecture des droits et du repère.
    if (lotProvisoire(ligne.lot)) {
      await deverrouillerAppelHorsLigne(ligne.id, { compte: ligne.compte, appareil: ligne.appareil, repere: ligne.repere });
    }
    reçu = await envoyerAppelHorsLigne(ligne.id, {
      compte: ligne.compte,
      appareil: ligne.appareil,
      repere: ligne.repere,
      ...ligne.lot,
    });
  } catch (erreur) {
    const issue = decisionApresEnvoi(erreur);
    await coffre.conclure(ligne.compte, ligne.id, issue.etat, { code: issue.code }, issue.purger, true);
    return { etat: issue.etat, code: issue.code };
  }
  // Reçu stable : les noms n'ont plus à rester sur le téléphone.
  await coffre.conclure(
    ligne.compte, ligne.id, 'envoye',
    { recu_le: reçu.recu_le, termine_declare_le: reçu.termine_declare_le, provenance: reçu.provenance },
    true, true
  );
  return { etat: 'envoye', ...reçu };
};

/** Relance tout ce qui attend, puis purge les préparations échues. */
export const synchroniser = async (compte) => {
  const resultats = [];
  for (const ligne of await coffre.lireToutes(compte)) {
    if (ligne.etat !== 'attente') continue;
    const resultat = await envoyer(ligne).catch(() => null);
    if (resultat) resultats.push({ id: ligne.id, ...resultat });
  }
  await coffre.purgerExpirees();
  return resultats;
};

/** Abandon d'un brouillon : plus rien de nominatif ne reste pour cette séance. */
export const abandonner = (compte, id) => coffre.supprimer(compte, id);

/** Déconnexion volontaire avec abandon : tout le compte est purgé du téléphone. */
export const quitter = (compte) => coffre.purgerCompte(compte);
