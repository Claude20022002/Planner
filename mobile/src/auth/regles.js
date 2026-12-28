/**
 * Règles de l'accès à l'application (MOB-11, MOB-02), sans React pour être testées seules :
 * l'identifiant saisi, où va un compte après la connexion, et lecture du lien de réinitialisation collé.
 */

/** Les rôles qui entrent dans l'application : l'étudiant, et l'enseignant depuis MOB-02. */
export const ROLES = ['etudiant', 'enseignant'];

/** Rôle retenu pour ce compte, ou null quand l'application ne le reçoit pas. */
export const roleDe = (user) => (ROLES.includes(user?.role) ? user.role : null);

/**
 * Rôle de la session : celui du compte reçu du serveur ; à défaut (démarrage à froid hors réseau, `/auth/me`
 * sans réponse), celui gardé à la dernière connexion ; à défaut, null. Le rôle gardé n'est pas une donnée
 * nominative ; il suit le cache de l'application, vidé à la déconnexion.
 */
export const roleDeLaSession = (user, garde) => roleDe(user) ?? (ROLES.includes(garde) ? garde : null);

/**
 * Après une connexion ou au démarrage : l'application est réservée aux étudiants et aux enseignants ;
 * un mot de passe provisoire doit être changé avant tout le reste (le serveur bloque déjà les autres routes).
 * @returns {'role' | 'motDePasseAChanger' | 'connecte'}
 */
export const etatApresConnexion = (user) => {
  if (!roleDe(user)) return 'role';
  return user.must_change_password ? 'motDePasseAChanger' : 'connecte';
};

// Objet collé (U+FFFC), marque d'ordre, espaces sans largeur, marques de sens de lecture : un copier-coller en ajoute, l'écran ne les montre pas.
const INVISIBLES = /[\uFFFC\uFEFF\u200B-\u200F\u202A-\u202E\u2060-\u2069]/g;

/**
 * L'identifiant tel que le serveur l'attend : sans caractère invisible, ni espace au début ou à la fin. Les
 * lettres, accentuées ou arabes, restent. Jamais appliqué au mot de passe, dont chaque caractère compte.
 */
export const identifiantPropre = (texte) => String(texte ?? '').replace(INVISIBLES, '').trim();

// Le serveur crée un jeton de 32 octets en hexadécimal et l'identifiant numérique du compte
const JETON = /[?&](?:amp;)?token=([a-f0-9]{64})(?![a-f0-9])/i;
const COMPTE = /[?&](?:amp;)?id=(\d{1,12})(?!\d)/;

/**
 * Lit `token` et `id` dans le lien reçu par courriel, collé tel quel (texte autour, `&amp;` d'un
 * courriel HTML). Le jeton n'est vérifié que par le serveur ; ici on refuse seulement un lien
 * incomplet ou tronqué.
 * @returns {{ token: string, id: string } | null}
 */
export const lireLienReinitialisation = (texte) => {
  if (typeof texte !== 'string') return null;
  const token = JETON.exec(texte)?.[1];
  const id = COMPTE.exec(texte)?.[1];
  return token && id ? { token, id } : null;
};
