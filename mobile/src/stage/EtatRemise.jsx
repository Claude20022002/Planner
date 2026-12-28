// Rôle : une remise d'un stage, la même pour l'étudiant et son référent (STA-05, lot D1) : état en mot, échéance tant qu'elle est attendue, reçu, lecture dans l'aperçu avec le poids écrit sur le bouton. `children` : ce que ce compte peut faire en plus.
import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { formaterPoids } from '../apercu/signatures';
import { routeApercuRemise } from '../enseignant/stages/fichiers';
import { jour } from '../quand';
import Appui from '../ui/Appui';
import PastilleStatut from '../ui/PastilleStatut';

const DATE = { day: 'numeric', month: 'short', year: 'numeric' };

export function BoutonRemise({ libelle, lu = libelle, onPress, disabled = false }) {
  return (
    <Appui onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityLabel={lu} accessibilityState={{ disabled }} className="min-h-12 items-center justify-center rounded-petit border border-filet px-4 py-2">
      <Text className="text-center font-demi text-base text-lettre">{libelle}</Text>
    </Appui>
  );
}

/**
 * Clé du texte de l'état. Avant le dépôt, l'état du serveur. Après, ce qui s'est passé, accordé avec la remise : « Déposé » en ligne, « Remis » sur papier. Le serveur dit
 * « en_retard » pour une remise attendue comme pour une remise reçue après l'échéance.
 */
const etatDe = (r) => (r.deposee ? `recus.${r.type}.${r.canal === 'papier' ? 'remis' : 'depose'}${r.etat === 'en_retard' ? '_en_retard' : ''}` : `etats.${r.etat}`);

export default function EtatRemise({ idStage, remise: r, lisible, children }) {
  const { t, i18n } = useTranslation();
  const tx = (cle, options) => t(`app.stagesEncadres.${cle}`, options);
  const router = useRouter();
  const date = (valeur) => jour(valeur, i18n.language, DATE);

  return (
    <View className="gap-2 rounded-petit bg-cellule p-4">
      <Text className="font-demi text-base text-lettre">{tx(`types.${r.type}`)}</Text>
      <PastilleStatut>{tx(etatDe(r))}</PastilleStatut>
      {r.echeance && !r.deposee ? <Text className="font-texte text-sm text-lettre-attenuee">{tx('echeance', { date: date(r.echeance) })}</Text> : null}
      {r.canal === 'papier' && r.remise ? <Text className="font-texte text-sm text-lettre-attenuee">{tx(`papier.${r.type}`, { date: date(r.remise) })}</Text> : null}
      {r.canal === 'numerique' && r.deposee ? <Text className="font-texte text-sm text-lettre-attenuee">{tx(`deposee.${r.type}`, { date: date(r.deposee) })}</Text> : null}
      {r.fichier && lisible ? (
        <BoutonRemise libelle={tx(`lire.${r.type}`, { poids: formaterPoids(r.fichier.taille) })} onPress={() => router.push(routeApercuRemise(idStage, r))} />
      ) : null}
      {children}
    </View>
  );
}
