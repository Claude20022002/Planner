/**
 * Règles de l'accès à l'application (MOB-11, MOB-02), sans React pour être testées seules :
 * qui entre et où va un compte après la connexion, et lecture du lien de réinitialisation collé.
 */

// Liste fermée : MOB-02 ouvre l'application aux enseignants (permanent ou vacataire), et à eux seuls
// avec les étudiants ; `admin` et `personnel` restent refusés, même avec le rôle « enseignant » dans
// la matrice d'ADM‑01 (question 2 du plan MOB-02).
const ROLES = ['etudiant', 'enseignant'];

/** Rôle de l'application pour un compte (`etudiant` ou `enseignant`), ou null s'il est refusé. */
export const roleDe = (user) => (ROLES.includes(user?.role) ? user.role : null);

/**
 * Après une connexion ou au démarrage : un mot de passe provisoire doit être changé avant tout le
 * reste (le serveur bloque déjà les autres routes).
 * @returns {'role' | 'motDePasseAChanger' | 'connecte'}
 */
export const etatApresConnexion = (user) => {
  if (!roleDe(user)) return 'role';
  return user.must_change_password ? 'motDePasseAChanger' : 'connecte';
};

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
