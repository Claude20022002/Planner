// Envoie le PDF brut et transmet la progression et les erreurs HTTP du dépôt DOC-03.
export async function deposerPdfDemande(base, chemin, fichier, fraisRegles, csrf, signal, surProgression) {
  signal?.throwIfAborted();
  const params = new URLSearchParams({ nom: fichier.name });
  if (fraisRegles) params.set('frais_regles', 'true');
  const xhr = new XMLHttpRequest();
  const arreter = () => xhr.abort();
  try {
    return await new Promise((resolve, reject) => {
      xhr.open('POST', base + chemin + '/delivrer?' + params);
      xhr.withCredentials = true;
      xhr.responseType = 'json';
      xhr.setRequestHeader('Content-Type', 'application/pdf');
      if (csrf) xhr.setRequestHeader('X-CSRF-Token', csrf);
      xhr.upload.onprogress = ({ lengthComputable, loaded, total }) => {
        if (lengthComputable && total > 0) surProgression?.(Math.round(100 * loaded / total));
      };
      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300 && xhr.response) {
          resolve(xhr.response);
        } else {
          reject(Object.assign(new Error(xhr.response?.message || 'Dépôt du PDF'), {
            status: xhr.status,
            response: { data: xhr.response },
          }));
        }
      };
      xhr.onerror = () => reject(Object.assign(new Error('Connexion interrompue'), { status: 0 }));
      xhr.onabort = () => reject(signal?.reason ?? new DOMException('Envoi arrêté', 'AbortError'));
      signal?.addEventListener('abort', arreter, { once: true });
      xhr.send(fichier);
    });
  } finally {
    signal?.removeEventListener('abort', arreter);
  }
}
