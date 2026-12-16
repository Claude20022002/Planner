// Envoie le lien JSON ou les octets du rendu et expose la progression et le reçu HTTP.
export async function envoyerRenduXHR(url, corps, entetes, csrf, signal, surProgression) {
  signal?.throwIfAborted();
  const xhr = new XMLHttpRequest();
  const arreter = () => xhr.abort();
  try {
    return await new Promise((resolve, reject) => {
      xhr.upload.onprogress = ({ lengthComputable, loaded, total }) => {
        surProgression?.(lengthComputable && total > 0 ? Math.round(100 * loaded / total) : null);
      };
      xhr.open('PUT', url);
      xhr.withCredentials = true;
      xhr.responseType = 'json';
      for (const [nom, valeur] of Object.entries(entetes)) xhr.setRequestHeader(nom, valeur);
      if (csrf) xhr.setRequestHeader('X-CSRF-Token', csrf);
      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300 && xhr.response) {
          resolve({ rendu: xhr.response, etag: xhr.getResponseHeader('ETag') });
        } else {
          const statut = xhr.status >= 400 ? xhr.status : 0;
          reject(Object.assign(new Error(xhr.response?.message || 'Envoi du rendu'), { status: statut, code: xhr.response?.code }));
        }
      };
      xhr.onerror = () => reject(Object.assign(new Error('Envoi du rendu'), { status: 0 }));
      xhr.onabort = () => reject(signal?.reason ?? new DOMException('Envoi arrêté', 'AbortError'));
      signal?.addEventListener('abort', arreter, { once: true });
      xhr.send(corps instanceof Blob ? corps : JSON.stringify(corps));
    });
  } finally {
    signal?.removeEventListener('abort', arreter);
  }
}
