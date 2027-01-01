import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { chargerJetons, definirJetons, definirSurSessionPerdue, ErreurApi, jetonsCourants, planner } from '../api/client';
import { desinscrireDesNotifications, inscrireSiAutorise } from '../push';
import { ecrireCache, lireCache, viderCache } from '../cache';
import { definirTitulaire, restaurerTitulaire, viderApercu } from '../apercu/dossier';
import { viderCopiesDocuments } from '../documents/fichiers';
import { viderSelecteurs } from '../fichiers/copies';
import { oublierCarriere } from '../compte/carriere';
import { oublierPhotos } from '../compte/photo';
import { viderOutils } from '../enseignant/outils/memoire';
import { etatApresConnexion, roleDe, roleDeLaSession } from './regles';
import { lireRefus } from '../refus/phrase';
import { DUREE_MS } from '../ui/mouvement';

/** Rôle du dernier compte accueilli, dans le cache de l'application (`planner.cache.role`, vidé à la déconnexion). */
const CLE_ROLE = 'role';

/** Le voile de départ reste au moins ce temps : plus court, il clignoterait au lieu de se lire comme une étape. */
export const DUREE_MIN_DEPART_MS = 800;
const attendre = (ms) => new Promise((suite) => { setTimeout(suite, ms); });

/** Une étape de purge qui échoue n'empêche pas les suivantes (lot 13u). */
const etape = (action) => {
  try {
    return Promise.resolve(action()).catch(() => {});
  } catch {
    return Promise.resolve();
  }
};

/** Même chemin que la déconnexion : clés planner.cache.*, aperçu, bibliothèque, fichiers du compte. */
const purgerTelephone = async () => {
  await etape(() => definirTitulaire(null));
  await etape(() => viderApercu());
  await etape(() => viderCopiesDocuments());
  await etape(() => viderSelecteurs());
  await etape(() => oublierCarriere());
  await etape(() => oublierPhotos());
  await etape(() => viderOutils());
  await etape(() => viderCache());
};

/**
 * Session de l'étudiant et de l'enseignant (MOB-02) : jetons dans le trousseau sécurisé, profil relu au démarrage (/auth/me).
 * L'application est réservée à ces deux rôles ; un autre est refusé et sa session fermée.
 * MOB-11 : un mot de passe provisoire garde la session (état « motDePasseAChanger ») jusqu'à son
 * changement dans l'application ; un compte à double authentification saisit son code ici.
 * États : chargement · deconnecte · motDePasseAChanger · connecte.
 */
const AuthContext = createContext(null);

/** Erreur à afficher : une clé de traduction et ses variables. */
export class ErreurConnexion extends Error {
  constructor(cle, variables = {}) {
    super(cle);
    this.cle = cle;
    this.variables = variables;
  }
}

const erreurDeConnexion = (erreur) => {
  if (erreur.code === 'CONFIG_HTTP') return new ErreurConnexion('app.connexion.erreurConfiguration');
  if (erreur.statut === 401 || erreur.statut === 403) return new ErreurConnexion('app.connexion.erreurIdentifiants');
  if (erreur.statut === 429) return new ErreurConnexion('app.connexion.erreurTrop');
  return new ErreurConnexion('app.connexion.erreurReseau');
};

const fermerSession = () => planner('/auth/logout', { method: 'POST', body: { refresh_token: jetonsCourants()?.renouvellement } }).catch(() => {});

export function AuthProvider({ children }) {
  const [etat, setEtat] = useState('chargement');
  const [utilisateur, setUtilisateur] = useState(null);
  // Démarrage à froid hors réseau : le rôle gardé tient lieu de compte jusqu'à la première réponse du serveur
  const [roleGarde, setRoleGarde] = useState(null);
  // Déconnexion en cours : le voile (VoileDeconnexion.jsx) couvre l'application
  const [depart, setDepart] = useState(false);
  const enDepart = useRef(false);

  const oublier = useCallback(async () => {
    await definirJetons(null);
    await purgerTelephone();
    setUtilisateur(null);
    setRoleGarde(null);
    setEtat('deconnecte');
  }, []);

  /** Compte reçu du serveur : on l'accepte (avec ou sans mot de passe à changer) ou on ferme. */
  const accueillir = useCallback(
    async (user) => {
      const suite = etatApresConnexion(user);
      if (suite === 'role') {
        await fermerSession();
        await oublier();
        throw new ErreurConnexion('app.connexion.erreurRole');
      }
      definirTitulaire(user?.id_user);
      ecrireCache(CLE_ROLE, roleDe(user)).catch(() => {});
      setUtilisateur(user);
      setEtat(suite);
      // Les alertes ne bloquent pas l'entrée ; la première demande vient de PropositionAlertes.jsx
      if (suite === 'connecte') inscrireSiAutorise().catch(() => {});
    },
    [oublier]
  );

  useEffect(() => {
    definirSurSessionPerdue(() => {
      purgerTelephone().catch(() => {});
      setUtilisateur(null);
      setRoleGarde(null);
      setEtat('deconnecte');
    });
    (async () => {
      const jetons = await chargerJetons().catch(() => null);
      if (!jetons) {
        await purgerTelephone();
        setUtilisateur(null);
        setEtat('deconnecte');
        return;
      }
      try {
        const { user } = await planner('/auth/me');
        await accueillir(user).catch(() => {});
      } catch (erreur) {
        // Hors ligne : on garde la session, le cache s'affichera
        if (erreur instanceof ErreurApi && erreur.code === 'RESEAU') {
          // Le dernier compte accueilli retrouve ses copies de l'aperçu, lisibles sans réseau
          await restaurerTitulaire();
          const garde = await lireCache(CLE_ROLE).catch(() => null);
          setRoleGarde(roleDeLaSession(null, garde?.donnees));
          setEtat('connecte');
        }
        else await oublier();
      }
    })();
  }, [accueillir, oublier]);

  const ouvrirSession = useCallback(
    async (donnees) => {
      await definirJetons({ acces: donnees.access_token, renouvellement: donnees.refresh_token });
      await accueillir(donnees.user);
    },
    [accueillir]
  );

  /** Identifiant et mot de passe. Renvoie { defi } si le compte demande un code (double authentification). */
  const connexion = useCallback(
    async (identifiant, motDePasse) => {
      let donnees;
      try {
        donnees = await planner('/auth/login', { method: 'POST', body: { email: identifiant, password: motDePasse }, auth: false });
      } catch (erreur) {
        throw erreurDeConnexion(erreur);
      }
      if (donnees.mfa_requis) return { defi: donnees.defi };
      await ouvrirSession(donnees);
      return {};
    },
    [ouvrirSession]
  );

  /** Second temps de la connexion : code de l'application d'authentification ou code de secours. */
  const verifierCode = useCallback(
    async (defi, code) => {
      let donnees;
      try {
        donnees = await planner('/auth/mfa/verifier', { method: 'POST', body: { defi, code }, auth: false });
      } catch (erreur) {
        // Défi expiré ou trop d'essais : la connexion est à recommencer
        if (erreur.statut === 401 && /recommencez/i.test(erreur.message)) throw new ErreurConnexion('app.code.expire');
        if (erreur.statut === 401) throw new ErreurConnexion('app.code.incorrect');
        throw erreurDeConnexion(erreur);
      }
      await ouvrirSession(donnees);
    },
    [ouvrirSession]
  );

  /** Premier accès : le mot de passe provisoire est remplacé ; les autres sessions sont fermées par le serveur. */
  const choisirMotDePasse = useCallback(
    async (actuel, nouveau) => {
      try {
        await planner('/auth/change-password', { method: 'POST', body: { current_password: actuel, password: nouveau } });
        const { user } = await planner('/auth/me');
        await accueillir(user);
      } catch (erreur) {
        if (erreur instanceof ErreurConnexion) throw erreur;
        if (erreur.statut === 400) {
          const refus = lireRefus(erreur);
          throw new ErreurConnexion(refus?.cle ?? 'app.motDePasse.refuse', refus?.variables);
        }
        throw erreurDeConnexion(erreur);
      }
    },
    [accueillir]
  );

  const deconnexion = useCallback(async () => {
    if (enDepart.current) return;
    enDepart.current = true;
    setDepart(true);
    try {
      await Promise.all([desinscrireDesNotifications().then(fermerSession), attendre(DUREE_MIN_DEPART_MS)]);
      await oublier();
      // L'écran de connexion se pose sous le voile avant qu'il s'efface
      await attendre(DUREE_MS);
    } finally {
      enDepart.current = false;
      setDepart(false);
    }
  }, [oublier]);

  // Rôle de la session pour les écrans : celui du compte, ou celui gardé quand le serveur n'a pas répondu au démarrage
  const role = roleDeLaSession(utilisateur, roleGarde);
  const valeur = useMemo(
    () => ({ etat, utilisateur, role, depart, connexion, verifierCode, choisirMotDePasse, deconnexion }),
    [etat, utilisateur, role, depart, connexion, verifierCode, choisirMotDePasse, deconnexion]
  );
  return <AuthContext.Provider value={valeur}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
