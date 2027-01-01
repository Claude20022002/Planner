// Rôle : les justificatifs déjà déposés par l'étudiant, avec le retrait tant qu'ils ne sont pas examinés.
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Message } from '../board/Ecran';
import Appui from '../ui/Appui';
import Groupe from '../ui/Groupe';
import PastilleStatut from '../ui/PastilleStatut';
import { dateCourte } from './format';

/** `retrait` : numéro du dépôt en cours de retrait ; `onRetirer(depot)` demande la confirmation. */
export default function MesDepots({ depots, tx, retrait, onRetirer }) {
  const { i18n, t } = useTranslation();
  return (
    <>
      <Text className="font-demi text-base text-lettre">{tx.mesDepots}</Text>
      {depots.length === 0 ? <Message>{tx.aucunDepot}</Message> : (
        <Groupe classe="">
          {depots.map((depot) => {
            const date = dateCourte(depot.depose_le, i18n.language);
            const nombre = t('app.justificatifs.absencesCouvertes', { count: depot.seances.length });
            const enAttente = depot.statut === 'en_attente';
            return (
              <View key={depot.id} className="gap-2 px-4 py-3">
                <Text className="font-texte text-base text-lettre">
                  {[date && t('app.justificatifs.depose', { date }), nombre].filter(Boolean).join(', ')}
                </Text>
                <PastilleStatut>{enAttente ? tx.enAttente : tx.traite}</PastilleStatut>
                {depot.motif_refus ? <Text className="font-texte text-sm text-lettre">{String(depot.motif_refus)}</Text> : null}
                {enAttente ? (
                  <Appui
                    onPress={() => onRetirer(depot)}
                    disabled={retrait === depot.id}
                    accessibilityRole="button"
                    accessibilityLabel={tx.retirer}
                    exterieur="self-start"
                    className="min-h-[44px] justify-center rounded-petit border border-bord px-4"
                  >
                    <Text className="font-demi text-base text-lettre">{tx.retirer}</Text>
                  </Appui>
                ) : null}
              </View>
            );
          })}
        </Groupe>
      )}
    </>
  );
}
