// Rôle : signature d'une annonce. Avec la signature de service (MOB-21 B2), son texte brut sous le nom de l'auteur, à la place du rôle ; sans elle, nom et rôle (avenant 6, lot 13j).

/** Les rôles du schéma (`Users.role`) ; un autre rôle signe avec le nom seul. */
const ROLES = new Set(['admin', 'enseignant', 'personnel', 'etudiant']);

// Le serveur borne la signature à 2 000 signes, plus le téléphone et l'e-mail du service
const LONGUEUR_MAX = 2500;

/**
 * Texte de la signature de service, tel que le serveur l'a figé à la publication : texte brut, une
 * ligne par information. Aucun lien, aucun balisage ; les signes de commande sont retirés et les
 * lignes vides en trop aussi. `null` s'il n'y a rien à montrer.
 */
export const texteSignature = (valeur) => {
  if (typeof valeur !== 'string') return null;
  const propre = valeur
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\u202A-\u202E\u2066-\u2069]/g, '')
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((ligne) => ligne.trim())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
    .slice(0, LONGUEUR_MAX);
  return propre || null;
};

/**
 * `{ nom, role, texte }`. Avec une signature de service, `texte` remplace le rôle. Sans auteur
 * (compte supprimé), la signature de service s'affiche seule : c'est la copie publiée. Sans
 * signature, `{ nom, role }` comme avant ; `null` sans auteur et sans signature.
 */
export const signatureDe = (auteur, t, signatureService = null) => {
  const texte = texteSignature(signatureService);
  const nom = auteur && typeof auteur === 'object'
    ? [auteur.prenom, auteur.nom].filter((p) => typeof p === 'string' && p.trim() !== '').map((p) => p.trim()).join(' ')
    : '';
  if (!nom && !texte) return null;
  const role = !texte && nom && ROLES.has(auteur.role) ? t(`app.signature.roles.${auteur.role}`) : null;
  return { nom: nom || null, role, texte };
};

/** Ce que lit TalkBack, en une fois : « Signé : Prénom Nom, Service de la scolarité, 01 23 45 67 89 ». */
export const signatureLue = (signature, t) => t('app.signature.lue', {
  signature: [signature.nom, signature.role, ...(signature.texte ? signature.texte.split('\n').filter(Boolean) : [])].filter(Boolean).join(', '),
});
