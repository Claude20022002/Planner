// Rôle : une feuille du dossier : un fichier ou un lien, son descriptif, puis l'état de son envoi et ce qui reste à faire pour lui.
import { ActivityIndicator, Text, useWindowDimensions, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import X from 'lucide-react-native/icons/x';
import { formatDe, formatTaille } from '../../documents/fichiers';
import { CIBLE_TACTILE, useTheme } from '../../theme';
import Appui from '../../ui/Appui';
import Icone from '../../ui/Icone';
import ProgressionEnvoi from '../../ui/ProgressionEnvoi';
import ActionSupport from './ActionSupport';

const ETATS = { attente: 'fichierEnAttente', envoi: 'fichierEnEnvoi', publie: 'publieEtat', brouillon: 'brouillonEtat', refuse: 'fichierNonDepose', aVerifier: 'fichierAVerifier' };
// L'inclinaison est un décor : un texte agrandi reste droit
const ECHELLE_DROITE = 1.2;
const ANGLES = ['-1deg', '0.8deg'];

const hote = (url) => /^https?:\/\/([^/?#]+)/i.exec(url)?.[1] ?? url;

/** `pret` : rien n'est parti, la feuille se retire et son descriptif s'écrit. `actions` : celles de useLotSupports. */
export default function PapierSupport({ ligne, rang, pret, actions, onDecrire, onCorriger }) {
  const { t } = useTranslation();
  const { couleurs } = useTheme();
  const { fontScale } = useWindowDimensions();
  const droit = !pret || (fontScale || 1) > ECHELLE_DROITE;
  const { lien, fichier, nom, description, etat, raison, message, idAMasquer, idADecrire, progression } = ligne;
  const detail = lien
    ? [t('app.bibliotheque.lien'), lien.titre ? hote(lien.url) : null]
    : [formatDe(fichier?.type).format, fichier?.octets ? formatTaille(fichier.octets) : null];

  return (
    <View className="flex-row rounded-petit bg-cellule py-3 pe-1 ps-4" style={{ borderTopEndRadius: 20, transform: [{ rotate: droit ? '0deg' : ANGLES[rang % ANGLES.length] }] }}>
      <View className="flex-1 gap-1">
        <Text className="font-demi text-base text-lettre">{nom}</Text>
        {pret ? <Text className="font-texte text-sm text-lettre-attenuee">{detail.filter(Boolean).join(', ')}</Text> : (
          <Text accessibilityLiveRegion="polite" className="font-texte text-sm text-lettre">{t(`app.classes.${ETATS[etat]}`)}</Text>
        )}
        {description ? <Text className="font-texte text-sm leading-5 text-lettre">{description}</Text> : null}
        {raison ? (
          <Text accessibilityLiveRegion="polite" className="font-texte text-sm leading-5 text-lettre">
            {message || t(raison.startsWith('app.') ? raison : `app.classes.${raison}`)}
          </Text>
        ) : null}
        {pret ? (
          <Appui onPress={onDecrire} accessibilityRole="button" accessibilityLabel={t(description ? 'app.classes.modifierDescriptifDe' : 'app.classes.ajouterDescriptifA', { nom })} exterieur="self-start" className="min-h-12 justify-center">
            <Text className="font-demi text-sm text-accent underline">{t(description ? 'app.classes.modifierDescriptif' : 'app.classes.ajouterDescriptif')}</Text>
          </Appui>
        ) : null}
        {etat === 'envoi' && actions.suivre ? (
          progression > 0 ? <ProgressionEnvoi pourcent={progression} /> : <ActivityIndicator color={couleurs.accent} accessibilityLabel={t('app.classes.fichierEnEnvoi')} />
        ) : null}
        {etat === 'refuse' && lien ? <ActionSupport titre={t('app.classes.corrigerLien')} onPress={onCorriger} /> : null}
        {idAMasquer ? <ActionSupport titre={t(lien ? 'app.classes.masquerLien' : 'app.classes.masquerFichier')} disabled={actions.occupe} onPress={() => actions.masquer(ligne)} /> : null}
        {idADecrire && !idAMasquer ? <ActionSupport titre={t('app.classes.reprendreDescriptif')} disabled={actions.occupe} onPress={onDecrire} /> : null}
      </View>
      {pret ? (
        <Appui onPress={() => actions.retirer(ligne.cle)} accessibilityRole="button" accessibilityLabel={t('app.classes.retirerNomFichier', { nom })} className="items-center justify-center" style={{ width: CIBLE_TACTILE, height: CIBLE_TACTILE }}>
          <Icone de={X} taille={20} />
        </Appui>
      ) : null}
    </View>
  );
}
