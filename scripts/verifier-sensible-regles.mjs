/**
 * Règles de scripts/verifier-sensible.mjs, sans accès au disque pour être testées seules
 * (scripts/tests/verifier-sensible.test.mjs). Un constat ne recopie jamais la valeur trouvée en entier :
 * il en montre le début, masqué, pour ne pas la répandre dans les journaux de la CI.
 */

/** Au-delà de 10 Mio, un fichier suivi est presque toujours une donnée ou un binaire à ranger ailleurs. */
export const TAILLE_MAX_OCTETS = 10 * 1024 * 1024;

export const masquer = (valeur) => `${String(valeur).slice(0, 4)}…`;

/** Règles sur le nom du fichier : archives, clés, bases, tableurs, paquets d'application. */
export const REGLES_CHEMIN = [
  { nom: 'archive', motif: /\.(zip|7z|rar|tar|tgz|gz|bz2|xz)$/i, raison: "archive : son contenu échappe à la relecture (un export d'école tient dans un zip)" },
  { nom: 'tableur', motif: /\.(xlsx|xlsm|xls|ods|numbers|csv|tsv)$/i, raison: 'tableur ou export : liste de personnes, emploi du temps réel' },
  { nom: 'cle', motif: /\.(pem|key|p12|pfx|jks|keystore|ppk|asc|gpg|kdbx|mobileprovision)$/i, raison: 'clé, certificat ou trousseau' },
  { nom: 'cle', motif: /(^|\/)(id_rsa|id_dsa|id_ecdsa|id_ed25519)(\.pub)?$/, raison: 'clé SSH' },
  { nom: 'environnement', motif: /(^|\/)\.env(?!(?:\.[^/]*)?\.example$)(\.[^/]*)?$/, raison: 'fichier .env (seuls les *.example se versionnent)' },
  { nom: 'identifiants', motif: /(^|\/)(credentials|service-account[^/]*|google-drive|client_secret[^/]*)\.json$/i, raison: 'identifiants de service' },
  { nom: 'base', motif: /\.(sqlite3?|db|dump|bak|bundle)$/i, raison: 'base de données, sauvegarde ou paquet git' },
  { nom: 'application', motif: /\.(apk|aab|ipa)$/i, raison: "paquet d'application construit" },
];

// Numéros fictifs de la démonstration et des tests (série 6 12 34 56 xx et deux autres)
const TELEPHONE_FICTIF = /^(6123456\d\d|698765432|623456789|600000000|700000000|500000000)$/;
// Mobile ou fixe marocain, sous ses formes écrites : 0612345678, 06 12 34 56 78 (même séparateur),
// +212 612345678, +212 6 12 34 56 78. Le numéro national (9 chiffres) est le groupe 1 ou 2.
const TELEPHONE = /(?<![\d.,+])(?:(?:\+212|00212)[ .-]?([5-7](?:[ .-]?\d{2}){4})|0([5-7](?:\d{8}|([ .-])\d{2}(?:\3\d{2}){3})))(?![\d.,])/g;
// Valeur d'exemple dans une adresse avec identifiants (« nom:secret@ »)
const MOT_DE_PASSE_EXEMPLE = /^(secret|password|motdepasse|mot-de-passe|mdp|x+|\*+|changeme|example|exemple|pass|pwd|<[^>]*>|\$\{[^}]*\}|\$[A-Z_]+|…|\.\.\.)$/i;
// Quatre octets 0-255, hors chiffre, point ou lettre (pas une version à cinq nombres, ni un « v » collé).
// Le point de fin de phrase reste permis : seul « . » suivi d'un chiffre prolonge une version.
const OCTET_IP = '(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]?\\d)';
const ADRESSE_IPV4 = new RegExp(`(?<![0-9A-Za-z.])(?:${OCTET_IP}\\.){3}${OCTET_IP}(?![0-9A-Za-z]|\\.\\d)`, 'g');

/** Plages privées, réservées, de documentation, et masques (premier octet 255). */
const estIpv4NonPublique = (adresse) => {
  const [a, b, c] = adresse.split('.').map(Number);
  if (a === 0 || a === 10 || a === 127 || a >= 224) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 169 && b === 254) return true;
  if (a === 100 && b >= 64 && b <= 127) return true;
  if (a === 192 && b === 0 && c === 2) return true;
  if (a === 198 && b === 51 && c === 100) return true;
  if (a === 203 && b === 0 && c === 113) return true;
  return false;
};

const premier = (motif) => (ligne) => {
  const m = motif.exec(ligne);
  return m ? masquer(m[0]) : null;
};

/** Règles sur le contenu d'un fichier texte, ligne par ligne. `trouver` rend un extrait masqué, ou null. */
export const REGLES_CONTENU = [
  { nom: 'cle-privee', raison: 'clé privée', trouver: premier(/-----BEGIN (?:RSA |EC |DSA |OPENSSH |PGP |ENCRYPTED )?PRIVATE KEY(?: BLOCK)?-----/) },
  { nom: 'jeton', raison: 'jeton AWS', trouver: premier(/\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/) },
  { nom: 'jeton', raison: 'jeton GitHub', trouver: premier(/\b(?:gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{50,})\b/) },
  { nom: 'jeton', raison: 'clé Google', trouver: premier(/\bAIza[0-9A-Za-z_-]{35}\b/) },
  { nom: 'jeton', raison: "clé d'API d'IA", trouver: premier(/\b(?:sk-ant-[A-Za-z0-9_-]{20,}|sk-(?:proj-)?[A-Za-z0-9]{32,})\b/) },
  { nom: 'jeton', raison: 'clé Stripe ou Slack', trouver: premier(/\b(?:sk_live_[0-9A-Za-z]{20,}|xox[abprs]-[0-9A-Za-z-]{10,})\b/) },
  {
    nom: 'adresse-avec-mot-de-passe',
    raison: 'mot de passe dans une adresse',
    trouver: (ligne) => {
      for (const m of ligne.matchAll(/[a-z][a-z0-9+.-]*:\/\/([^\s/:@"'`]+):([^\s/@"'`]+)@/gi)) {
        if (!MOT_DE_PASSE_EXEMPLE.test(m[2])) return masquer(m[0]);
      }
      return null;
    },
  },
  {
    nom: 'telephone',
    raison: 'numéro de téléphone réel (les données de démonstration utilisent la série fictive 06 12 34 56 xx)',
    trouver: (ligne) => {
      for (const m of ligne.matchAll(TELEPHONE)) {
        if (!TELEPHONE_FICTIF.test((m[1] ?? m[2]).replace(/[ .-]/g, ''))) return masquer(m[0]);
      }
      return null;
    },
  },
  {
    nom: 'export-odoo',
    raison: "export d'Odoo (champ Studio, jeton de portail ou abonnés d'un enregistrement)",
    trouver: premier(/"(?:x_studio_[a-z0-9_]+|message_follower_ids|message_partner_ids)"\s*:|"access_token"\s*:\s*"[0-9a-f]{8}-[0-9a-f]{4}-/),
  },
  {
    nom: 'adresse-ip',
    raison: 'adresse IPv4 publique',
    trouver: (ligne) => {
      for (const m of ligne.matchAll(ADRESSE_IPV4)) {
        if (!estIpv4NonPublique(m[0])) return masquer(m[0]);
      }
      return null;
    },
  },
];
