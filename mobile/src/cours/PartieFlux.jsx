// Rôle : partie « Flux » d'un cours : sondages ouverts en tête, puis les supports et documents des 30 derniers jours ; les annonces restent dans Alertes (Q4).
import { Text, View } from 'react-native';
import Appui from '../ui/Appui';
import LigneFlux from './LigneFlux';
import SondagesOuverts from './SondagesOuverts';

function Bouton({ libelle, onPress }) {
  return (
    <Appui onPress={onPress} accessibilityRole="button" accessibilityLabel={libelle} exterieur="self-start" className="min-h-12 justify-center rounded-petit">
      <Text className="font-demi text-base text-accent">{libelle}</Text>
    </Appui>
  );
}

/** `flux` : construireFlux(…) ; `sondages` : ouverts, toutes classes du cours */
export default function PartieFlux({ flux, sondages, onRechargerSondages, tx, langue, onOuvrir, onVoirSupports, onAlertes }) {
  return (
    <View>
      <SondagesOuverts sondages={sondages} onRecharger={onRechargerSondages} />
      <View className="gap-3 px-4 pt-4">
        {flux.map((e) => <LigneFlux key={e.cle} element={e} tx={tx.flux} langue={langue} onPress={() => onOuvrir(e)} />)}
        {!flux.length && !sondages.length ? (
          <View className="gap-1">
            <Text className="font-texte text-base leading-6 text-lettre">{tx.flux.vide}</Text>
            <Bouton libelle={tx.flux.voirSupports} onPress={onVoirSupports} />
          </View>
        ) : null}
        <View className="gap-1 pt-2">
          <Text className="font-texte text-sm text-lettre-attenuee">{tx.flux.annonces}</Text>
          <Bouton libelle={tx.flux.ouvrirAlertes} onPress={onAlertes} />
        </View>
      </View>
    </View>
  );
}
