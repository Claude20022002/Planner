// Rôle : couverture d'un document, métadonnées et retrait pour l'auteur du dépôt.
import { createElement } from 'react';
import { Text, View } from 'react-native';
import { formatTaille } from '../documents/fichiers';
import { useTheme } from '../theme';
import Appui from '../ui/Appui';
import ErreurAnnoncee from '../ui/ErreurAnnoncee';
import Icone from '../ui/Icone';
import { poidsConnu } from './lire';

// Chaque pictogramme est chargé quand Icone le rend, sans charger tout Lucide.
const pictogramme = (charger) => function Pictogramme(props) {
  return createElement(charger().default, props);
};
const listes = pictogramme(() => require('lucide-react-native/icons/list-checks'));
const fichier = pictogramme(() => require('lucide-react-native/icons/file-text'));
const ICONES = new Map([
  ['archive', pictogramme(() => require('lucide-react-native/icons/archive'))],
  ['cours', pictogramme(() => require('lucide-react-native/icons/book-open'))],
  ['tp', pictogramme(() => require('lucide-react-native/icons/flask-conical'))],
  ['td', listes], ['exercice', listes], ['examen', listes],
]);

export default function CarteDocument({ document, onOuvrir, onRetirer, retrait, echec, t }) {
  const { couleurs } = useTheme();
  const poids = poidsConnu(document.fichier?.taille) ? formatTaille(document.fichier.taille) : '';
  const type = document.type ? t(`app.bibliotheque.types.${document.type}`, { defaultValue: t('app.bibliotheque.typeDocument') }) : t('app.bibliotheque.typeDocument');
  const statut = document.statut && document.statut !== 'publie' ? t(`app.bibliotheque.statuts.${document.statut}`, { defaultValue: '' }) : '';
  const details = [document.cours?.code_cours, document.annee_concernee, poids, statut].filter(Boolean);
  const titre = document.titre || type;
  const [initiale] = Array.from(titre.trim());
  return (
    <View>
      <Appui onPress={onOuvrir} accessibilityRole="button" accessibilityLabel={[titre, type, ...details].join(', ')} className="min-h-12 gap-1 rounded-petit">
        <View className="aspect-[4/5] justify-between rounded-petit bg-accent p-3 shadow-md">
          <View className="flex-1 items-center justify-center">
            <Text className="font-gras text-5xl text-sur-accent" maxFontSizeMultiplier={1.4} numberOfLines={1}>{initiale?.toLocaleUpperCase()}</Text>
          </View>
          <Icone de={ICONES.get(document.type) ?? fichier} taille={24} couleur={couleurs.surAccent} />
        </View>
        <Text className="mt-1 font-demi text-base text-lettre" numberOfLines={2}>{titre}</Text>
        <Text className="font-texte text-sm text-lettre-attenuee">{type}</Text>
        {details.length ? <Text className="font-texte text-sm text-lettre-attenuee">{details.join(' · ')}</Text> : null}
      </Appui>
      {document.mine && onRetirer ? (
        <Appui onPress={onRetirer} disabled={retrait} accessibilityRole="button" accessibilityLabel={t('app.bibliotheque.retirer')} className="min-h-12 justify-center rounded-petit">
          <Text className="font-demi text-sm text-accent">{t('app.bibliotheque.retirer')}</Text>
        </Appui>
      ) : null}
      <ErreurAnnoncee>{echec ? t('app.bibliotheque.retraitEchec') : ''}</ErreurAnnoncee>
    </View>
  );
}
