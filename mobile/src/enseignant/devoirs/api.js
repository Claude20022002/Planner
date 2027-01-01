// Rôle : devoirs avec fichier de l'enseignant (MOB-16, lots 5a et 5b ; COU-02, COU-17, COU-19) : liste d'une classe, création, énoncé avec progression et Arrêter, détail ; lecture nettoyée des réponses de /api/devoirs.
import { apiPlanner, configurationSure } from '../../config';
import { ErreurApi, entetesAuthentifies, planner, renouvelerJetons } from '../../api/client';
import { lireFichierLocal } from '../../justificatifs/lecture';
import { NATURE_AUTRE, natureLue } from '../../../../shared/devoirs/natures.js';
import { pointsLus } from '../../../../shared/devoirs/pointsAVerifier.js';

export const TAILLE_MAX_ENONCE = 20 * 1024 * 1024;
export const CODE_FERMES = 'DEVOIRS_FICHIER_FERMES';

/** Le serveur a son interrupteur fermé (503, code DEVOIRS_FICHIER_FERMES). */
export const devoirsFermes = (erreur) => erreur?.statut === 503 && erreur?.code === CODE_FERMES;

/** Les points à vérifier ont leur propre interrupteur sur le serveur (COU-17). */
export const pointsFermes = (erreur) => erreur?.statut === 503 && erreur?.code === 'POINTS_A_VERIFIER_FERMES';

const identifiant = (v) => (Number.isInteger(Number(v)) && Number(v) > 0 ? Number(v) : null);
const texte = (v) => (typeof v === 'string' ? v.trim() : '');
const nombre = (v) => (v === null || v === undefined || v === '' || !Number.isFinite(Number(v)) ? null : Number(v));

/** Un devoir de la liste ou l'en-tête du détail, sans ce que le téléphone n'affiche pas. */
export const lireDevoir = (d) => {
  if (!d || typeof d !== 'object' || !identifiant(d.id)) return null;
  return {
    id: identifiant(d.id),
    titre: texte(d.titre),
    consignes: texte(d.consignes),
    date_limite: typeof d.date_limite === 'string' ? d.date_limite : null,
    id_cours: identifiant(d.id_cours),
    id_groupe: identifiant(d.id_groupe),
    ouvert: d.ouvert === true,
    rendus: Number.isInteger(d.rendus) && d.rendus >= 0 ? d.rendus : 0,
    retards: Number.isInteger(d.retards) && d.retards >= 0 ? d.retards : 0,
    moyenne: nombre(d.moyenne),
    regle_retard: ['delai', 'fermer'].includes(d.regle_retard) ? d.regle_retard : 'accepter',
    date_fermeture: typeof d.date_fermeture === 'string' ? d.date_fermeture : null,
    points_a_verifier: pointsLus(d.points_a_verifier),
    nature: natureLue(d.nature),
  };
};

/** Les devoirs donnés à ce groupe dans ce cours, échéance la plus proche d'abord. */
export const chargerDevoirsClasse = async (idCours, idGroupe) => {
  const reponse = await planner('/devoirs/fichiers');
  const liste = Array.isArray(reponse?.data) ? reponse.data : [];
  return liste
    .map(lireDevoir)
    .filter((d) => d && d.id_cours === Number(idCours) && d.id_groupe === Number(idGroupe))
    .sort((a, b) => String(b.date_limite).localeCompare(String(a.date_limite)));
};

/** Crée le devoir fichier pour ce groupe ; `dateLimite` et `fermeture` : dates réelles ; `points` : textes prêts à partir (COU-17) ; `nature` : le travail attendu (COU-19). Rend le devoir lu. */
export const creerDevoir = async ({ titre, consignes, idCours, idGroupe, dateLimite, regle = 'accepter', fermeture = null, points = [], nature = NATURE_AUTRE }) => {
  const cree = await planner('/devoirs', {
    method: 'POST',
    body: {
      type: 'fichier',
      titre,
      consignes: consignes || null,
      id_cours: Number(idCours),
      id_groupe: Number(idGroupe),
      date_limite: dateLimite.toISOString(),
      regle_retard: regle,
      ...(fermeture ? { date_fermeture: fermeture.toISOString() } : {}),
      ...(points.length ? { points_a_verifier: points } : {}),
      ...(nature !== NATURE_AUTRE ? { nature } : {}),
    },
  });
  return lireDevoir(cree?.devoir ?? cree) ?? { id: identifiant(cree?.id) };
};

const abandon = () => {
  const erreur = new Error('arrêté');
  erreur.name = 'AbortError';
  return erreur;
};

const envoyerBrut = ({ url, contenu, type, signal, surProgression }) =>
  new Promise((resoudre, rejeter) => {
    if (signal?.aborted) {
      rejeter(abandon());
      return;
    }
    const requete = new XMLHttpRequest();
    const arreter = () => requete.abort();
    requete.upload.addEventListener('progress', ({ loaded, total }) => {
      if (!signal?.aborted && total) surProgression?.(Math.min(100, Math.floor((100 * loaded) / total)));
    });
    requete.onload = () => {
      let donnees = null;
      try {
        donnees = requete.responseText ? JSON.parse(requete.responseText) : null;
      } catch {
        donnees = null;
      }
      resoudre({ statut: requete.status, donnees });
    };
    requete.onerror = requete.ontimeout = () => rejeter(new ErreurApi(0, 'Réseau indisponible', 'RESEAU'));
    requete.onabort = () => rejeter(abandon());
    requete.open('PUT', url);
    for (const [nom, valeur] of Object.entries({ ...entetesAuthentifies(), 'Content-Type': type })) requete.setRequestHeader(nom, valeur);
    signal?.addEventListener('abort', arreter);
    surProgression?.(0);
    requete.send(contenu);
  });

/** Joint (ou remplace) l'énoncé : PUT brut, 20 Mo au plus, progression et arrêt. */
export const joindreEnonce = async ({ id, uri, nom, type, octets, signal, surProgression }) => {
  if (!configurationSure()) throw new ErreurApi(0, 'Configuration non sécurisée', 'CONFIG_HTTP');
  if (octets > TAILLE_MAX_ENONCE) throw new ErreurApi(413, 'Fichier trop volumineux (20 Mo au plus)');
  const contenu = await lireFichierLocal(uri, octets);
  const url = `${apiPlanner()}/devoirs/${id}/enonce?nom=${encodeURIComponent(nom || 'enonce.pdf')}`;
  const envoi = { url, contenu, type: type || 'application/pdf', signal, surProgression };
  let { statut, donnees } = await envoyerBrut(envoi);
  if (statut === 401 && (await renouvelerJetons())) ({ statut, donnees } = await envoyerBrut(envoi));
  if (statut < 200 || statut >= 300) throw new ErreurApi(statut, donnees?.message, donnees?.code);
  surProgression?.(100);
  return donnees;
};

const lireFichier = (f) => (f && typeof f === 'object' ? { nom: texte(f.nom), type_mime: texte(f.type_mime), taille: nombre(f.taille) } : null);

const lireRendu = (r) => (r && typeof r === 'object' ? {
  note: nombre(r.note),
  commentaire: texte(r.commentaire),
  traite: r.traite === true || nombre(r.note) !== null,
  en_retard: r.en_retard === true,
  mode_rendu: r.mode_rendu === 'papier' ? 'papier' : r.mode_rendu === 'fichier' ? 'fichier' : null,
  rendu_le: typeof r.rendu_le === 'string' ? r.rendu_le : null,
} : null);

/** Lien signé de la copie d'un étudiant (lot 5b) : `{ url, nom, type_mime, taille }`. */
export const lienCopie = (id, idUser) => planner(`/devoirs/${id}/copies/${idUser}`);

/** Note sur 20 et commentaire ; `note` nulle : validée sans note (COU-18). Sans fichier déposé, le serveur enregistre un rendu papier (lot 5b). */
export const noterCopie = (id, idUser, { note, commentaire }) =>
  planner(`/devoirs/${id}/copies/${idUser}/note`, { method: 'PUT', body: { note, commentaire: commentaire || null } });

/** Valide sans note les copies de ces étudiants, si elles ne sont pas encore traitées ; rend combien l'ont été (COU-18). */
export const validerCopies = async (id, etudiants) => (await planner(`/devoirs/${id}/copies/valider`, { method: 'POST', body: { etudiants } })).valides;

/** Plus de temps pour toute la classe : `{ date_limite?, regle_retard?, date_fermeture? }`. Le serveur refuse d'en retirer. */
export const changerEcheance = (id, change) => planner(`/devoirs/${id}/echeance`, { method: 'PUT', body: change });

/** Points du dernier devoir de cet enseignant dans cette classe, pour préremplir (COU-17). */
export const chargerDerniersPoints = async (idCours, idGroupe) =>
  pointsLus((await planner(`/devoirs/points-a-verifier?id_cours=${Number(idCours)}&id_groupe=${Number(idGroupe)}`))?.points_a_verifier);

/** Corrige ou retire des points d'un devoir publié : la liste remplace l'ancienne, vide elle les retire tous. */
export const changerPoints = (id, points) => planner(`/devoirs/${id}/points-a-verifier`, { method: 'PUT', body: { points_a_verifier: points.length ? points : null } });

/** Accepte tous les formats de copie d'un devoir publié ; le serveur refuse tout autre changement de nature (COU-19). */
export const accepterTousFormats = (id) => planner(`/devoirs/${id}/nature`, { method: 'PUT', body: { nature: NATURE_AUTRE } });

/** Sa propre date limite pour un étudiant. */
export const accorderDelai = (id, idUser, instant) => planner(`/devoirs/${id}/delais/${idUser}`, { method: 'PUT', body: { jusqu_au: instant.toISOString() } });

/** Détail du devoir pour l'enseignant : en-tête, énoncé, une ligne par étudiant visé. */
export const chargerDevoir = async (id) => {
  const r = await planner(`/devoirs/${id}/fichier`);
  return {
    devoir: lireDevoir(r?.devoir),
    enonce: lireFichier(r?.enonce),
    copies: (Array.isArray(r?.copies) ? r.copies : [])
      .filter((c) => identifiant(c?.id_user))
      .map((c) => ({ id_user: identifiant(c.id_user), nom: texte(c.nom), prenom: texte(c.prenom), fichier: lireFichier(c.fichier), rendu: lireRendu(c.rendu), delai: typeof c.delai === 'string' ? c.delai : null })),
  };
};
