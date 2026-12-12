// Rôle : un document de la Bibliothèque, en carte. Le toucher l'ouvre ; l'auteur du dépôt peut le retirer, et un échec du retrait se lit ici.
import { Text, View } from 'react-native';
import { formatTaille } from '../documents/fichiers';
import Appui from '../ui/Appui';
import ErreurAnnoncee from '../ui/ErreurAnnoncee';
import { poidsConnu } from './lire';

export default function CarteDocument({ document, onOuvrir, onRetirer, retrait, echec, t }) {
  const poids = poidsConnu(document.fichier?.taille) ? formatTaille(document.fichier.taille) : '';
  const type = document.type ? t(`app.bibliotheque.types.${document.type}`, { defaultValue: document.type }) : '';
  const statut = document.statut && document.statut !== 'publie' ? t(`app.bibliotheque.statuts.${document.statut}`, { defaultValue: '' }) : '';
  const lignes = [type, document.cours?.code_cours, document.annee_concernee, poids, statut].filter(Boolean);
  return (
    <View className="mx-4 mb-3 gap-1 rounded-petit bg-cellule p-4">
      <Appui onPress={onOuvrir} accessibilityRole="button" accessibilityLabel={[document.titre, ...lignes].filter(Boolean).join(', ')} className="min-h-12 gap-1">
        <Text className="font-demi text-base leading-6 text-lettre">{document.titre}</Text>
        {lignes.map((ligne, index) => <Text key={`${index}-${ligne}`} className="font-texte text-sm text-lettre-attenuee">{ligne}</Text>)}
      </Appui>
      {document.mine ? (
        <Appui onPress={onRetirer} disabled={retrait} accessibilityRole="button" accessibilityLabel={t('app.bibliotheque.retirer')} className="min-h-12 justify-center">
          <Text className="font-demi text-sm text-accent">{t('app.bibliotheque.retirer')}</Text>
        </Appui>
      ) : null}
      <ErreurAnnoncee>{echec ? t('app.bibliotheque.retraitEchec') : ''}</ErreurAnnoncee>
    </View>
  );
}
