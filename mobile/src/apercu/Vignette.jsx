// Rôle : vignette d'un support dans la page, seulement en Wi-Fi (mode auto) ; sinon la ligne actuelle. Échec : icône et « Ouvrir ».
import { useEffect, useState } from 'react';
import { Image, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { DELAI_SQUELETTE_MS, doitMontrerSquelette } from '../appel/attente';
import { useModeTelechargement } from './reseau';
import { textesVignette } from './textesVignette';
import { obtenirVignette, peutAvoirVignette } from './vignettes';
import AtelierPdfVignette from './AtelierPdfVignette';
import Appui from '../ui/Appui';
import Icone from '../ui/Icone';
import { Squelette } from '../ui/Squelette';

const HAUTEUR = 160;

/**
 * `children` : la ligne actuelle, gardée hors Wi-Fi et pour un type sans vignette.
 * Un appui ouvre l'aperçu. Le poids reste affiché. Le squelette est immobile (mouvement réduit).
 */
export default function Vignette({ source, id, mime, taille, titre, poids, icone, onOuvrir, children }) {
  const { i18n } = useTranslation();
  const tx = textesVignette(i18n.language);
  const mode = useModeTelechargement();
  const utile = mode === 'auto' && peutAvoirVignette(mime);
  const [etat, setEtat] = useState('attente');
  const [uri, setUri] = useState(null);
  const [ecoule, setEcoule] = useState(0);

  useEffect(() => {
    if (!utile) return undefined;
    let actif = true;
    const controle = new AbortController();
    const tic = setTimeout(() => actif && setEcoule(DELAI_SQUELETTE_MS), DELAI_SQUELETTE_MS);
    obtenirVignette({ mode, source, id, mime, taille, signal: controle.signal }).then(
      (fichier) => {
        if (!actif) return;
        setUri(fichier.uri);
        setEtat('prete');
      },
      () => actif && setEtat('echec'),
    );
    return () => {
      actif = false;
      controle.abort();
      clearTimeout(tic);
    };
  }, [utile, mode, source, id, mime, taille]);

  if (!utile) return children;

  const squelette = doitMontrerSquelette(etat === 'attente', ecoule);
  return (
    <View>
      <AtelierPdfVignette />
      <Appui
        onPress={onOuvrir}
        accessibilityRole="button"
        accessibilityLabel={[titre, poids, etat === 'echec' ? tx.ouvrir : null].filter(Boolean).join(', ')}
        accessibilityHint={tx.aide}
        className="overflow-hidden rounded-petit border border-filet bg-cellule"
      >
        <View className="w-full items-center justify-center bg-fond" style={{ height: HAUTEUR }}>
          {etat === 'prete' && uri ? (
            <Image source={{ uri }} resizeMode="contain" accessible={false} className="h-full w-full" />
          ) : null}
          {squelette ? (
            <View className="absolute inset-0 justify-center px-4" accessible accessibilityRole="progressbar" accessibilityLabel={tx.chargement}>
              <Squelette className="h-full w-full" />
            </View>
          ) : null}
          {etat === 'echec' ? (
            <View className="items-center gap-2 px-4">
              <Icone de={icone} taille={28} />
              <Text className="font-demi text-base text-accent">{tx.ouvrir}</Text>
            </View>
          ) : null}
        </View>
        <View className="flex-row items-center gap-3 px-4 py-3">
          <View className="flex-1">
            <Text className="font-demi text-base text-lettre">{titre}</Text>
          </View>
          {poids ? <Text className="shrink font-texte text-sm text-lettre-attenuee">{poids}</Text> : null}
        </View>
      </Appui>
    </View>
  );
}
