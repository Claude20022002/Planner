// Rôle : envoi d'un fichier avec son avancée et son arrêt. `fetch` ne dit pas les octets partis : l'envoi natif (XMLHttpRequest) les dit.

/** La réponse du serveur ; rien si elle n'est pas lisible. */
const lire = (texte) => {
  try {
    return JSON.parse(texte);
  } catch {
    return undefined;
  }
};

/**
 * `contenu` : les octets (Uint8Array) ; `signal` arrête l'envoi ; `surProgression` reçoit le pourcentage parti.
 * Rend { statut, ok, donnees }, et `code` quand le serveur nomme son refus. Réseau coupé ou envoi arrêté : la promesse est rejetée, l'appelant lit `signal.aborted`.
 */
export default function envoyerFichier({ url, methode = 'PUT', entetes = {}, contenu, signal, surProgression = () => {} }) {
  if (signal?.aborted) return Promise.reject(new Error('arrêté'));
  const requete = new XMLHttpRequest();
  const arreter = () => requete.abort();
  return new Promise((resoudre, rejeter) => {
    requete.upload.addEventListener('progress', ({ loaded }) => {
      if (!signal?.aborted) surProgression(Math.min(100, Math.floor((100 * loaded) / contenu.length)));
    });
    requete.onload = () => {
      const ok = requete.status >= 200 && requete.status < 300;
      const donnees = lire(requete.responseText);
      resoudre({ statut: requete.status, ok, ...(ok ? { donnees } : { code: donnees?.code }) });
    };
    requete.onerror = requete.ontimeout = requete.onabort = () => rejeter(new Error('envoi interrompu'));
    requete.open(methode, url);
    for (const [nom, valeur] of Object.entries(entetes)) requete.setRequestHeader(nom, valeur);
    signal?.addEventListener('abort', arreter);
    surProgression(0);
    requete.send(contenu);
  }).finally(() => signal?.removeEventListener('abort', arreter));
}
