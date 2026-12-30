// Rôle : affichage d'un document déjà téléchargé (PDF natif sur iPhone, pdf.js sur Android, image zoomable).
import { useEffect, useMemo, useRef, useState } from 'react';
import { Platform, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../theme';
import { Squelette } from '../ui/Squelette';
import { chargerPdfJs } from './pdfjs';

/**
 * Affichage d'un document téléchargé, dans l'application :
 *  - PDF sur iPhone : moteur natif de WebKit (net, zoom au pincement) ;
 *  - PDF sur Android : la WebView ne sait pas afficher un PDF ; pdf.js (Mozilla) dessine les pages
 *    au fil du défilement, à partir du fichier local transmis par message. pdf.js est embarqué
 *    dans l'application (pdfjs.js, MOB-09) : rien ne part en ligne ;
 *  - image : centrée sur le fond de l'application, zoomable.
 */

// Le texte de pdf.js est inséré tel quel : il ne contient aucun « </script » (vérifié par pdfjs.test.js)
const pagePdfJs = (fond, filet, pdfjs) => `<!doctype html><html><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=5, user-scalable=yes">
<style>
  html, body { margin: 0; background: ${fond}; }
  #pages { padding: 10px 8px 40px; }
  .page { position: relative; margin: 0 auto 12px; background: #fff; box-shadow: 0 1px 4px ${filet}; }
  .page canvas { display: block; width: 100%; height: 100%; }
</style>
<script>${pdfjs.bibliotheque}</script>
<script type="text/plain" id="travailleur">${pdfjs.travailleur}</script></head>
<body><div id="pages"></div>
<script>
  const envoyer = (message) => window.ReactNativeWebView.postMessage(JSON.stringify(message));
  // Le worker, embarqué comme texte dans la page, est servi depuis une adresse blob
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
      // isEvalSupported : jamais d'évaluation de code venu du fichier (CVE-2024-4367)
      const pdf = await pdfjsLib.getDocument({ data: octets, isEvalSupported: false }).promise;
      const conteneur = document.getElementById('pages');
      const largeur = conteneur.clientWidth - 16;
      const ratio = Math.min(window.devicePixelRatio || 1, 2.5);
      // Chaque page réserve sa place, puis n'est dessinée qu'à l'approche de l'écran
      const observateur = new IntersectionObserver((entrees) => entrees.forEach(async (entree) => {
        if (!entree.isIntersecting || entree.target.dataset.dessinee) return;
        entree.target.dataset.dessinee = '1';
        const page = await pdf.getPage(Number(entree.target.dataset.numero));
        const echelle = largeur / page.getViewport({ scale: 1 }).width;
        const vue = page.getViewport({ scale: echelle * ratio });
        const toile = document.createElement('canvas');
        toile.width = vue.width;
        toile.height = vue.height;
        entree.target.appendChild(toile);
        await page.render({ canvasContext: toile.getContext('2d'), viewport: vue }).promise;
      }), { rootMargin: '800px 0px' });
      for (let n = 1; n <= pdf.numPages; n += 1) {
        const page = await pdf.getPage(n);
        const vue = page.getViewport({ scale: largeur / page.getViewport({ scale: 1 }).width });
        const bloc = document.createElement('div');
        bloc.className = 'page';
        bloc.dataset.numero = String(n);
        bloc.style.width = vue.width + 'px';
        bloc.style.height = vue.height + 'px';
        conteneur.appendChild(bloc);
        observateur.observe(bloc);
      }
      envoyer({ pret: true, pages: pdf.numPages });
    } catch (erreur) {
      envoyer({ erreur: String(erreur && erreur.message || erreur) });
    }
  };
  const recevoir = (evenement) => ouvrir(evenement.data);
  document.addEventListener('message', recevoir);
  window.addEventListener('message', recevoir);
  // pdf.js absent (page mal formée) : l'écran le dit au lieu d'attendre sans fin
  envoyer(window.pdfjsLib ? { charge: true } : { erreur: 'pdf.js indisponible' });
</script></body></html>`;

const TYPES_IMAGE = { png: 'image/png', jpeg: 'image/jpeg', jpg: 'image/jpeg', webp: 'image/webp', 'image/png': 'image/png', 'image/jpeg': 'image/jpeg', 'image/jpg': 'image/jpeg', 'image/webp': 'image/webp' };

/** Type écrit dans la page image : uniquement l’un des trois types d’image. */
export const typeImage = (mime) => TYPES_IMAGE[String(mime ?? '').split(';')[0].trim().toLowerCase()] ?? null;

const pageImage = (fond, mime, base64) => {
  const type = typeImage(mime);
  if (!type) return null;
  return `<!doctype html><html><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=6, user-scalable=yes">
<style>html, body { margin: 0; height: 100%; background: ${fond}; } body { display: flex; align-items: center; justify-content: center; }
img { max-width: 100%; max-height: 100%; }</style></head>
<body><img src="data:${type};base64,${base64}" alt=""></body></html>`;
};

const navigationInterne = (url, fichierUri, pdfNatif) => {
  if (typeof url !== 'string' || !url) return false;
  if (url === 'about:blank' || url.startsWith('about:blank')) return true;
  if (pdfNatif && fichierUri && (url === fichierUri || url.startsWith(`${fichierUri}`))) return true;
  return false;
};

/** `surErreur` doit être stable (useCallback) : elle relancerait sinon la lecture de l'image. */
export default function Lecteur({ fichier, mime, lecture, surErreur }) {
  const { couleurs } = useTheme();
  const { t } = useTranslation();
  const vue = useRef(null);
  const [htmlImage, setHtmlImage] = useState(null);
  const [pret, setPret] = useState(false);
  const [pdfjs, setPdfjs] = useState(null);
  const pdfNatif = lecture === 'pdf' && Platform.OS === 'ios';
  const pdfjsUtile = lecture === 'pdf' && !pdfNatif;
  const htmlPdf = useMemo(() => (pdfjsUtile && pdfjs ? pagePdfJs(couleurs.fond, couleurs.filet, pdfjs) : null), [pdfjsUtile, pdfjs, couleurs.fond, couleurs.filet]);
  const html = htmlPdf ?? htmlImage;

  // pdf.js est lu dans les ressources de l'application, une fois (gardé en mémoire ensuite)
  useEffect(() => {
    if (!pdfjsUtile) return undefined;
    let actif = true;
    chargerPdfJs().then(
      (textes) => actif && setPdfjs(textes),
      (e) => actif && surErreur(e)
    );
    return () => {
      actif = false;
    };
  }, [pdfjsUtile, surErreur]);

  useEffect(() => {
    if (lecture !== 'image') return undefined;
    let actif = true;
    fichier.base64().then(
      (b64) => {
        if (!actif) return;
        const page = pageImage(couleurs.fond, mime, b64);
        if (!page) surErreur(new Error('lecture'));
        else setHtmlImage(page);
      },
      (e) => actif && surErreur(e)
    );
    return () => {
      actif = false;
    };
  }, [fichier, mime, lecture, couleurs.fond, surErreur]);

  const message = async ({ nativeEvent }) => {
    const origine = nativeEvent?.url;
    if (origine && origine !== 'about:blank' && !String(origine).startsWith('about:blank')) return;
    let donnees;
    try {
      donnees = JSON.parse(nativeEvent.data);
    } catch {
      return;
    }
    // pdf.js est prêt : on lui transmet le fichier local
    if (donnees.charge) vue.current?.postMessage(await fichier.base64());
    if (donnees.pret) setPret(true);
    if (donnees.erreur) surErreur(new Error(donnees.erreur));
  };

  const attente = !pret && !pdfNatif && lecture === 'pdf';
  const fond = { flex: 1, backgroundColor: couleurs.fond };
  return (
    <View className="flex-1 bg-fond">
      {pdfNatif ? (
        <WebView
          source={{ uri: fichier.uri }}
          originWhitelist={['about:blank', 'file://']}
          allowingReadAccessToURL={fichier.parentDirectory?.uri ?? fichier.uri}
          allowFileAccess
          javaScriptEnabled={false}
          onShouldStartLoadWithRequest={({ url }) => navigationInterne(url, fichier.uri, true)}
          style={fond}
          onError={() => surErreur(new Error('lecture'))}
        />
      ) : html ? (
        <WebView
          ref={vue}
          source={{ html }}
          originWhitelist={['about:blank']}
          javaScriptEnabled={pdfjsUtile}
          onShouldStartLoadWithRequest={({ url }) => navigationInterne(url, fichier.uri, false)}
          onMessage={message}
          style={fond}
          nestedScrollEnabled // Android : la copie d'un étudiant se lit dans une page qui défile
          setBuiltInZoomControls
          setDisplayZoomControls={false}
        />
      ) : null}
      {attente || (!pdfNatif && !html) ? (
        <View className="absolute inset-0 items-center justify-center gap-3 px-10" pointerEvents="none" accessible accessibilityRole="progressbar" accessibilityLabel={t('app.commun.chargement')}>
          <Squelette className="h-4 w-full" />
          <Squelette className="h-4 w-4/5" />
          <Squelette className="h-4 w-3/5" />
        </View>
      ) : null}
    </View>
  );
}
