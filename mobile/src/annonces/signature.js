// Rôle : signature de l'auteur d'une annonce (avenant 6, lot 13j) : son nom, puis son rôle, en bloc final ; ce que le serveur renvoie déjà (prénom, nom, rôle).

/** Les rôles du schéma (`Users.role`) ; un autre rôle signe avec le nom seul. */
const ROLES = new Set(['admin', 'enseignant', 'personnel', 'etudiant']);

/**
 * `{ nom, role }` (le rôle traduit, ou null), ou null sans auteur (compte supprimé) ni nom.
 * La fonction et le service de l'auteur ne sont pas dans le schéma : une migration, au chef.
 */
export const signatureDe = (auteur, t) => {
  if (!auteur || typeof auteur !== 'object') return null;
  const nom = [auteur.prenom, auteur.nom].filter((p) => typeof p === 'string' && p.trim() !== '').map((p) => p.trim()).join(' ');
  if (!nom) return null;
  const role = ROLES.has(auteur.role) ? t(`app.signature.roles.${auteur.role}`) : null;
  return { nom, role };
};

/** Ce que lit TalkBack, en une fois : « Signé : Prénom Nom, Administration ». */
export const signatureLue = (signature, t) => t('app.signature.lue', { signature: [signature.nom, signature.role].filter(Boolean).join(', ') });
