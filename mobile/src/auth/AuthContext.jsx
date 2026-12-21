import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { chargerJetons, definirJetons, definirSurSessionPerdue, ErreurApi, jetonsCourants, planner } from '../api/client';
import { desinscrireDesNotifications, inscrireSiAutorise } from '../push';
import { ecrireCache, lireCache, viderCache } from '../cache';
import { definirTitulaire, restaurerTitulaire, viderApercu } from '../apercu/dossier';
import { viderCopiesDocuments } from '../documents/fichiers';
import { etatApresConnexion, roleDe, roleDeLaSession } from './regles';
import { lireRefus } from '../refus/phrase';

/** Rôle du dernier compte accueilli, dans le cache de l'application (`planner.cache.role`, vidé à la déconnexion). */
const CLE_ROLE = 'role';

/**
 * Dernier compte gardé pour rouvrir le coffre hors ligne : identifiant, rôle et état seulement,
 * jamais de jeton ni de profil. Vidé avec le cache à la déconnexion.
 */
const CLE_COMPTE = 'compte';
const ETATS_COMPTE = ['connecte', 'motDePasseAChanger'];
const ROLES_COMPTE = ['etudiant', 'enseignant'];

const compteMinimal = (user, suite) => {
  const id = Number(user?.id_user);
  const role = roleDe(user);
  if (!Number.isSafeInteger(id) || id <= 0 || !role) return null;
  return { id_user: id, role, etat: suite };
};

const compteRelu = (donnees) => {
  const id = Number(donnees?.id_user);
  if (!Number.isSafeInteger(id) || id <= 0 || !ROLES_COMPTE.includes(donnees?.role)) return null;
  return { id_user: id, role: donnees.role, etat: ETATS_COMPTE.includes(donnees?.etat) ? donnees.etat : 'connecte' };
};

/** Une étape de purge qui échoue n'empêche pas les suivantes (lot 13u). */
const etape = (action) => {
  try {
    return Promise.resolve(action()).catch(() => {});
  } catch {
    return Promise.resolve();
  }
};

/** Même chemin que la déconnexion : clés planner.cache.*, aperçu, bibliothèque. */
const purgerTelephone = async () => {
  await etape(() => definirTitulaire(null));
  await etape(() => viderApercu());
  await etape(() => viderCopiesDocuments());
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
  // Démarrage à froid hors réseau : le rôle et le compte gardés tiennent lieu de session jusqu'à la première réponse du serveur
  const [roleGarde, setRoleGarde] = useState(null);
  const [dernierCompte, setDernierCompte] = useState(null);

  const oublier = useCallback(async () => {
    await definirJetons(null);
    await purgerTelephone();
    setUtilisateur(null);
    setRoleGarde(null);
    setDernierCompte(null);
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
      const garde = compteMinimal(user, suite);
      if (garde) ecrireCache(CLE_COMPTE, garde).catch(() => {});
      setDernierCompte(garde);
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
      setDernierCompte(null);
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
          // Le dernier compte accueilli retrouve ses copies de l'aperçu et son coffre, lisibles sans réseau
          await restaurerTitulaire();
          const gardeCompte = compteRelu((await lireCache(CLE_COMPTE).catch(() => null))?.donnees);
          const gardeRole = gardeCompte ? null : (await lireCache(CLE_ROLE).catch(() => null))?.donnees;
          setDernierCompte(gardeCompte);
          setRoleGarde(roleDeLaSession(null, gardeCompte?.role ?? gardeRole));
          setEtat(gardeCompte?.etat ?? 'connecte');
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
    const compte = utilisateur?.id_user ?? dernierCompte?.id_user ?? null;
    await etape(() => desinscrireDesNotifications());
    await etape(() => fermerSession());
    if (compte != null) {
      await etape(async () => {
        const { quitter } = require('../appel/horsLigne/file');
        await quitter(compte);
      });
    }
    await oublier();
  }, [oublier, utilisateur, dernierCompte]);

  // Rôle de la session pour les écrans : celui du compte, ou celui gardé quand le serveur n'a pas répondu au démarrage
  const role = roleDeLaSession(utilisateur, roleGarde);
  // Compte de la session : celui du serveur, ou l'identifiant gardé pour rouvrir le coffre sans réseau
  const compte = utilisateur?.id_user ?? dernierCompte?.id_user ?? null;
  const valeur = useMemo(
    () => ({ etat, utilisateur, compte, role, connexion, verifierCode, choisirMotDePasse, deconnexion }),
    [etat, utilisateur, compte, role, connexion, verifierCode, choisirMotDePasse, deconnexion]
  );
  return <AuthContext.Provider value={valeur}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
