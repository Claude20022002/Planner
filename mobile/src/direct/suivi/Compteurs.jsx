// Rôle : pendant une question en direct (MOB-25, lot B) : le temps qui reste et le nombre de réponses reçues, en barres qui bougent.
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { secondesRestantes } from '../../quiz/direct';
import { useTheme } from '../../theme';
import BarreAnimee, { partDe } from './BarreAnimee';

const TIC_MS = 500;

/** L'heure qui compte est celle du serveur : `recu` est l'heure du téléphone à l'arrivée de la vue, l'écart entre les deux en sort. */
function Temps({ vue, recu }) {
  const { t } = useTranslation();
  const { couleurs } = useTheme();
  const [maintenant, setMaintenant] = useState(recu);
  useEffect(() => {
    const tic = setInterval(() => setMaintenant(Date.now()), TIC_MS);
    return () => clearInterval(tic);
  }, []);
  const reste = secondesRestantes(vue, (vue.maintenant_ms ?? recu) - recu, Math.max(maintenant, recu)) ?? 0;
  const presse = reste <= 5;
  return (
    <View className="gap-1" accessible accessibilityRole="timer" accessibilityLabel={t('app.pilotage.reste', { count: reste })}>
      <View className="flex-row items-end justify-between">
        <Text className="font-texte text-sm text-lettre-attenuee">{t('app.pilotage.temps')}</Text>
        <Text className={`font-gras text-3xl ${presse ? 'text-annule' : 'text-lettre'}`} style={{ fontVariant: ['tabular-nums'] }} maxFontSizeMultiplier={1.4}>{t('app.pilotage.secondes', { n: reste })}</Text>
      </View>
      <BarreAnimee part={partDe(reste, vue.duree_s)} couleur={presse ? couleurs.annule : couleurs.accent} classe="h-2" />
    </View>
  );
}

export default function Compteurs({ vue, recu }) {
  const { t } = useTranslation();
  const { couleurs } = useTheme();
  const phrase = t('app.pilotage.repondu', { count: vue.reponses_recues ?? 0, total: vue.joueurs ?? 0 });
  return (
    <View className="gap-4 rounded-carte bg-cellule p-4">
      <Temps vue={vue} recu={recu} />
      <View className="gap-1" accessible accessibilityLabel={phrase}>
        <Text className="font-demi text-base text-lettre">{phrase}</Text>
        <BarreAnimee part={partDe(vue.reponses_recues ?? 0, vue.joueurs ?? 0)} couleur={couleurs.enCours} />
      </View>
    </View>
  );
}
