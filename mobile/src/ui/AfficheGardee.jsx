// Rôle : affiche lue depuis sa copie gardée (événement, puis annonce au lot 13k) ; sur données mobiles, une carte « Télécharger (poids) » tient sa place jusqu'à l'appui (avenant 6, lot 13i).
import { useEffect, useState } from 'react';
import { Image, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import Download from 'lucide-react-native/icons/download';
import ImageIcone from 'lucide-react-native/icons/image';
import { useModeTelechargement } from '../apercu/reseau';
import { formatDe, formatTaille } from '../documents/fichiers';
import { useTheme } from '../theme';
import Appui from './Appui';
import Icone from './Icone';

const RIEN = { uri: null, etat: 'attente' };

/**
 * `obtenir(autorisee)` rend le fichier local : la copie gardée d'abord, sinon le téléchargement si `autorisee`,
 * sinon un refus `appui`. `cle` dit quelle affiche est lue (identifiant, rang, taille) : une autre repart de rien.
 * Un échec masque l'affiche ; touchée, elle appelle `ouvrir` (l'aperçu en plein écran).
 */
export default function AfficheGardee({ cle, type, taille, obtenir, libelle, aide, ouvrir }) {
  const { t } = useTranslation();
  const { couleurs } = useTheme();
  const mode = useModeTelechargement();
  const [ratio, setRatio] = useState(3 / 4);
  const [voulue, setVoulue] = useState(null);
  const [lecture, setLecture] = useState({ cle: null, ...RIEN });
  const { uri, etat } = lecture.cle === cle ? lecture : RIEN;
  const autorisee = mode === 'auto' || voulue === cle;

  useEffect(() => {
    if (!mode) return undefined;
    let actif = true;
    obtenir(autorisee).then(
      (fichier) => actif && setLecture({ cle, uri: fichier.uri, etat: 'prete' }),
      (erreur) => actif && setLecture({ cle, uri: null, etat: erreur?.message === 'appui' ? 'appui' : 'echec' })
    );
    return () => {
      actif = false;
    };
    // `obtenir` change à chaque rendu : l'affiche est suivie par sa clé, le réseau et l'appui
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cle, mode, autorisee]);

  if (etat === 'appui') {
    const poids = formatTaille(Number(taille));
    const enCours = voulue === cle;
    return (
      <View className="gap-3 rounded-petit border border-filet bg-cellule px-4 py-3">
        <View className="flex-row items-center gap-3">
          <Icone de={ImageIcone} taille={20} couleur={couleurs.accent} />
          <Text className="flex-1 font-demi text-base text-lettre">{t('app.pieces.affiche', { detail: [formatDe(type).format, poids].filter(Boolean).join(', ') })}</Text>
        </View>
        <Appui
          onPress={() => setVoulue(cle)}
          disabled={enCours}
          accessibilityRole="button"
          accessibilityState={{ busy: enCours }}
          accessibilityHint={t('app.pieces.aideMobile')}
          className="min-h-12 flex-row items-center justify-center gap-2 rounded-pilule bg-accent px-4"
        >
          <Icone de={Download} taille={20} couleur={couleurs.surAccent} />
          <Text className="font-demi text-base text-sur-accent">{enCours ? t('app.pieces.enCours') : t('app.pieces.telecharger', { taille: poids })}</Text>
        </Appui>
      </View>
    );
  }

  if (etat !== 'prete' || !uri) return null;
  return (
    <Appui onPress={ouvrir} accessibilityRole="imagebutton" accessibilityLabel={libelle} accessibilityHint={aide} className="overflow-hidden rounded-petit bg-cellule">
      <Image
        source={{ uri }}
        onLoad={(e) => {
          const { width, height } = e.nativeEvent.source ?? {};
          if (width && height) setRatio(width / height);
        }}
        onError={() => setLecture({ cle, uri: null, etat: 'echec' })}
        resizeMode="contain"
        accessible={false}
        className="w-full"
        style={{ aspectRatio: ratio }}
      />
    </Appui>
  );
}
