// Rôle : les deux remises d'un stage pour le référent (MOB-23, lot 3) : échéance tant qu'elle est attendue, état en mot, reçu, lecture dans l'aperçu avec le poids écrit sur le bouton, et « Commenter », qui ouvre le fil avec l'étudiant.
import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { formaterPoids } from '../../apercu/signatures';
import { jour } from '../../quand';
import Appui from '../../ui/Appui';
import PastilleStatut from '../../ui/PastilleStatut';
import { routeApercuRemise } from './fichiers';

const DATE = { day: 'numeric', month: 'short', year: 'numeric' };

function Bouton({ libelle, lu = libelle, onPress }) {
  return (
    <Appui onPress={onPress} accessibilityRole="button" accessibilityLabel={lu} className="min-h-12 items-center justify-center rounded-petit border border-filet px-4">
      <Text className="font-demi text-base text-lettre">{libelle}</Text>
    </Appui>
  );
}

/**
 * Clé du texte de l'état. Avant le dépôt, l'état du serveur. Après, ce qui s'est passé, accordé avec la remise : « Déposé » en ligne, « Remis » sur papier. Le serveur dit
 * « en_retard » pour une remise attendue comme pour une remise reçue après l'échéance.
 */
const etatDe = (r) => (r.deposee ? `recus.${r.type}.${r.canal === 'papier' ? 'remis' : 'depose'}${r.etat === 'en_retard' ? '_en_retard' : ''}` : `etats.${r.etat}`);

export default function RemisesStage({ fiche }) {
  const { t, i18n } = useTranslation();
  const tx = (cle, options) => t(`app.stagesEncadres.${cle}`, options);
  const router = useRouter();
  const date = (valeur) => jour(valeur, i18n.language, DATE);

  if (!fiche.conserves) return <Text className="font-texte text-base leading-6 text-lettre">{tx('effaces')}</Text>;
  return (
    <View className="gap-3">
      <Text className="font-demi text-base text-lettre" accessibilityRole="header">{tx('remises')}</Text>
      {fiche.remises.map((r) => (
        <View key={r.type} className="gap-2 rounded-petit bg-cellule p-4">
          <Text className="font-demi text-base text-lettre">{tx(`types.${r.type}`)}</Text>
          <PastilleStatut>{tx(etatDe(r))}</PastilleStatut>
          {r.echeance && !r.deposee ? <Text className="font-texte text-sm text-lettre-attenuee">{tx('echeance', { date: date(r.echeance) })}</Text> : null}
          {r.canal === 'papier' && r.remise ? <Text className="font-texte text-sm text-lettre-attenuee">{tx(`papier.${r.type}`, { date: date(r.remise) })}</Text> : null}
          {r.canal === 'numerique' && r.deposee ? <Text className="font-texte text-sm text-lettre-attenuee">{tx(`deposee.${r.type}`, { date: date(r.deposee) })}</Text> : null}
          {r.fichier && fiche.peut.telecharger ? (
            <Bouton libelle={tx(`lire.${r.type}`, { poids: formaterPoids(r.fichier.taille) })} onPress={() => router.push(routeApercuRemise(fiche.id, r))} />
          ) : null}
          {fiche.peut.ecrire ? (
            <Bouton
              libelle={tx('commenter')}
              lu={tx(`commenterQuoi.${r.type}`)}
              onPress={() => router.push({ pathname: '/stages-encadres/echanges', params: { id: String(fiche.id), sujet: r.type } })}
            />
          ) : null}
        </View>
      ))}
    </View>
  );
}
