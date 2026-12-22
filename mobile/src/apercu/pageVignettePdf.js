// Rôle : page HTML locale qui dessine la première page d'un PDF avec le pdf.js embarqué (MOB-09), sans adresse externe.

/** Le texte de pdf.js est inséré tel quel : il ne contient aucun « </script » (pdfjs.test.js). */
export const pageVignettePdf = (pdfjs) => `<!doctype html><html><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>html, body { margin: 0; background: #fff; } canvas { display: block; }</style>
<script>${pdfjs.bibliotheque}</script>
<script type="text/plain" id="travailleur">${pdfjs.travailleur}</script></head>
<body>
<script>
  const envoyer = (message) => window.ReactNativeWebView.postMessage(JSON.stringify(message));
  const travailleur = window.pdfjsLib && Promise.resolve().then(() => {
    const texte = document.getElementById('travailleur').textContent;
    pdfjsLib.GlobalWorkerOptions.workerSrc = URL.createObjectURL(new Blob([texte], { type: 'text/javascript' }));
  });
  const ouvrir = async (base64) => {
    try {
      await travailleur;
      const binaire = atob(base64);
      const octets = new Uint8Array(binaire.length);
      for (let i = 0; i < binaire.length; i += 1) octets[i] = binaire.charCodeAt(i);
      const pdf = await pdfjsLib.getDocument({ data: octets, isEvalSupported: false }).promise;
      const page = await pdf.getPage(1);
      const base = page.getViewport({ scale: 1 });
      const vue = page.getViewport({ scale: 480 / base.width });
      const toile = document.createElement('canvas');
      toile.width = vue.width;
      toile.height = vue.height;
      document.body.appendChild(toile);
      await page.render({ canvasContext: toile.getContext('2d'), viewport: vue }).promise;
      envoyer({ image: toile.toDataURL('image/jpeg', 0.72) });
    } catch (erreur) {
      envoyer({ erreur: 'lecture' });
    }
  };
  const recevoir = (evenement) => ouvrir(evenement.data);
  document.addEventListener('message', recevoir);
  window.addEventListener('message', recevoir);
  envoyer(window.pdfjsLib ? { charge: true } : { erreur: 'pdf.js indisponible' });
</script></body></html>`;
