// Rôle : annonces d'une classe (MOB-23, lot 1) : liste des envois au groupe, écriture, plafond des 20 courriels.
import { apiPlanner, configurationSure } from '../config';
import { ErreurApi, entetesAuthentifies, planner, renouvelerJetons } from '../api/client';
import { lireFichierLocal } from '../justificatifs/lecture';
import { aujourdhui } from '../../../shared/dates.js';

export const PLAFOND_COURRIELS = 20;

const TEXTES = {
  fr: 'Vous avez déjà envoyé 20 annonces avec e-mail aujourd’hui. Envoyez celle-ci sans e-mail, ou réessayez demain.',
  en: 'You have already sent 20 announcements with email today. Send this one without email, or try again tomorrow.',
};

export const phrasePlafond = (langue = 'fr') => TEXTES[String(langue).startsWith('en') ? 'en' : 'fr'];

/** Toutes les annonces envoyées par l'enseignant : le plafond des courriels les compte toutes. */
export const chargerAnnoncesClasse = async () => {
  const reponse = await planner('/annonces/envoyees');
  return Array.isArray(reponse?.data) ? reponse.data : Array.isArray(reponse) ? reponse : [];
};

/** Celles de ce groupe. Le serveur écrit la cible « Groupe TD1 » (lecture.js) : le nom entier, pour ne pas prendre « Groupe TD10 ». */
export const annoncesDuGroupe = (annonces, nomGroupe) =>
  (nomGroupe ? (annonces ?? []).filter((a) => a.cible === `Groupe ${nomGroupe}`) : (annonces ?? []));

/** Courriels déjà partis aujourd'hui, d'après les annonces envoyées (jour de l'école). */
export const courrielsDuJour = (annonces, jour = aujourdhui()) =>
  (annonces ?? []).filter((a) => a.envoyer_email && String(a.date ?? '').slice(0, 10) === jour).length;

export const ecrireAnnonceClasse = ({ idGroupe, titre, corps, envoyerEmail }) =>
  planner('/annonces', {
    method: 'POST',
    body: {
      titre,
      corps,
      portee: 'groupe',
      id_cible: idGroupe,
      public: 'etudiants',
      envoyer_email: envoyerEmail === true,
    },
  });

const TAILLE_PIECE = 5 * 1024 * 1024;

/** Joint un PDF ou une image à l'annonce déjà publiée (PUT, corps brut, 5 Mo). */
export const joindrePieceAnnonce = async ({ id, uri, nom, type, octets }) => {
  if (!configurationSure()) throw new ErreurApi(0, 'Configuration non sécurisée', 'CONFIG_HTTP');
  if (octets > TAILLE_PIECE) throw new ErreurApi(413, 'Pièce jointe trop volumineuse (5 Mo au plus)');
  const contenu = await lireFichierLocal(uri, octets);
  const url = `${apiPlanner()}/annonces/${id}/piece-jointe?nom=${encodeURIComponent(nom || 'piece')}`;
  const envoyer = () => fetch(url, {
    method: 'PUT',
    headers: { ...entetesAuthentifies(), 'Content-Type': type || 'application/pdf' },
    body: contenu,
  });
  let reponse = await envoyer();
  if (reponse.status === 401 && (await renouvelerJetons())) reponse = await envoyer();
  const donnees = await reponse.json().catch(() => null);
  if (!reponse.ok) throw new ErreurApi(reponse.status, donnees?.message, donnees?.code);
  return donnees;
};
