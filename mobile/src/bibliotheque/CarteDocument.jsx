// Rôle : couverture d'un document, métadonnées et retrait pour l'auteur du dépôt.
import { createElement, useId } from 'react';
import { Text, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { couleurs } from '../../../shared/charte/index.js';
import { formatTaille } from '../documents/fichiers';
import { useTheme } from '../theme';
import Appui from '../ui/Appui';
import ErreurAnnoncee from '../ui/ErreurAnnoncee';
import Icone from '../ui/Icone';
import { couleursCouverture } from './couleursCouverture';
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
  const { scene } = useTheme();
  const idDegrade = `couverture-${useId().replace(/[^\w-]/g, '')}`;
  const poids = poidsConnu(document.fichier?.taille) ? formatTaille(document.fichier.taille) : '';
  const type = document.type ? t(`app.bibliotheque.types.${document.type}`, { defaultValue: t('app.bibliotheque.typeDocument') }) : t('app.bibliotheque.typeDocument');
  const statut = document.statut && document.statut !== 'publie' ? t(`app.bibliotheque.statuts.${document.statut}`, { defaultValue: '' }) : '';
  const details = [document.cours?.code_cours, document.annee_concernee, poids, statut].filter(Boolean);
  const titre = document.titre || type;
  const { haut, bas } = couleursCouverture(document.titre || '', scene?.ciel);
  return (
    <View>
      <Appui onPress={onOuvrir} accessibilityRole="button" accessibilityLabel={[titre, type, ...details].join(', ')} className="min-h-12 gap-1 rounded-petit">
        <View className="aspect-[4/5] rounded-petit shadow-sm" style={{ backgroundColor: haut }}>
          <View className="flex-1 justify-between gap-2 overflow-hidden rounded-petit p-3">
            <View className="absolute inset-0" pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
              <Svg width="100%" height="100%">
                <Defs>
                  <LinearGradient id={idDegrade} x1="0%" y1="0%" x2="0%" y2="100%">
                    <Stop offset="0%" stopColor={haut} />
                    <Stop offset="100%" stopColor={bas} />
                  </LinearGradient>
                </Defs>
                <Rect width="100%" height="100%" fill={`url(#${idDegrade})`} />
              </Svg>
            </View>
            <Text className="shrink font-demi text-base" style={{ color: couleurs.blanc }} numberOfLines={3}>{titre}</Text>
            <View className="flex-row items-end gap-2">
              <Icone de={ICONES.get(document.type) ?? fichier} taille={24} couleur={couleurs.blanc} />
              {statut ? <Text className="flex-1 font-texte text-xs" style={{ color: couleurs.blanc }} numberOfLines={2}>{statut}</Text> : null}
            </View>
          </View>
        </View>
        <Text className="font-texte text-sm text-lettre-attenuee">{[type, poids].filter(Boolean).join(' · ')}</Text>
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
