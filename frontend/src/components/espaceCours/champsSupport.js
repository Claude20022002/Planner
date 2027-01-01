/** Rôle : les champs d'un support que le prof modifie (COU-21) : son titre et son descriptif facultatif, et le corps envoyé au serveur. */
export const MAX_DESCRIPTIF = 300;

export const champsSupport = (t, support) => [
  { nom: 'titre', libelle: t('espaceCours.titre'), valeur: support.titre, requis: true },
  { nom: 'description', libelle: t('espaceCours.descriptif'), valeur: support.description ?? '', multiligne: true, max: MAX_DESCRIPTIF, aide: t('espaceCours.descriptifAide') },
];

/** Un descriptif vidé part à `null` : le serveur l'efface */
export const corpsSupport = ({ titre, description }) => ({ titre: titre.trim(), description: description.trim() || null });
