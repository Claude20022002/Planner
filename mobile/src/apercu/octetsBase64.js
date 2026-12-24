// Rôle : convertir une image JPEG en base64 (data URL ou brut) en octets, pour l'écrire dans le cache de l'aperçu.

/** Octets d'une chaîne base64, avec ou sans préfixe data URL. */
export const octetsDepuisBase64 = (texte) => {
  const brut = String(texte ?? '').replace(/^data:[^;]+;base64,/, '');
  if (!brut || typeof atob !== 'function') throw new Error('base64');
  const binaire = atob(brut);
  const octets = new Uint8Array(binaire.length);
  for (let i = 0; i < binaire.length; i += 1) octets[i] = binaire.charCodeAt(i);
  return octets;
};
