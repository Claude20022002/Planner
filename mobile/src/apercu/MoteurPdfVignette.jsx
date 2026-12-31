// Rôle : WebView cachée qui dessine la première page d'un PDF avec pdf.js local, puis rend l'image JPEG.
import { useEffect, useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import { WebView } from 'react-native-webview';
import { chargerPdfJs } from '../documents/pdfjs';
import { pageVignettePdf } from './pageVignettePdf';

// Même garde que documents/Lecteur.jsx : la page embarquée ne quitte pas about:blank, et rien d'autre ne lui parle
const PAGE = 'about:blank';
const interne = (url) => !url || String(url).startsWith(PAGE);

export default function MoteurPdfVignette({ fichier, onPret, onErreur }) {
  const vue = useRef(null);
  const [pdfjs, setPdfjs] = useState(null);
  const html = useMemo(() => (pdfjs ? pageVignettePdf(pdfjs) : null), [pdfjs]);

  useEffect(() => {
    let actif = true;
    chargerPdfJs().then(
      (textes) => actif && setPdfjs(textes),
      (e) => actif && onErreur(e),
    );
    return () => {
      actif = false;
    };
  }, [onErreur]);

  const message = async ({ nativeEvent }) => {
    if (!interne(nativeEvent?.url)) return;
    let donnees;
    try {
      donnees = JSON.parse(nativeEvent.data);
    } catch {
      return;
    }
    if (donnees.charge) vue.current?.postMessage(await fichier.base64());
    if (donnees.image) onPret(donnees.image);
    if (donnees.erreur) onErreur(new Error(donnees.erreur));
  };

  if (!html) return null;
  return (
    <View className="absolute opacity-0" style={{ width: 320, height: 420 }} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <WebView ref={vue} source={{ html }} originWhitelist={[PAGE]} onShouldStartLoadWithRequest={({ url }) => interne(url)} onMessage={message} onError={() => onErreur(new Error('lecture'))} style={{ width: 320, height: 420 }} />
    </View>
  );
}
