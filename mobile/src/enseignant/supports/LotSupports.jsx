// Rôle : présenter les fichiers choisis, les commandes d'envoi et le résultat par fichier.
import { ActivityIndicator, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import BoutonEnvoi from '../../formulaire/BoutonEnvoi';
import ProgressionEnvoi from '../../ui/ProgressionEnvoi';
import { useAnnonceIphone } from '../../ui/annoncer';
import { useTheme } from '../../theme';
import ActionSupport from './ActionSupport';
import DestinationSupport from './DestinationSupport';
import { peutReprendre } from './lotDepot';

const ETATS = {
  attente: 'fichierEnAttente',
  envoi: 'fichierEnEnvoi',
  publie: 'publieEtat',
  brouillon: 'brouillonEtat',
  refuse: 'fichierNonDepose',
  aVerifier: 'fichierAVerifier',
};

export default function LotSupports({ actions, sections }) {
  const { t } = useTranslation();
  const { couleurs } = useTheme();
  const { lot, versSection, retirer, envoyer, fermer, arreter, suivre, peutArreter, masquer, masquage } = actions;
  const pret = lot.etat === 'pret';
  const envoi = lot.etat === 'envoi';
  const bilan = t(lot.publier ? 'app.classes.bilanDepot' : 'app.classes.bilanBrouillons');
  useAnnonceIphone(!pret && !envoi ? bilan : '');

  return (
    <View className="gap-3 px-4">
      {!pret ? (
        <Text accessibilityRole="header" accessibilityLiveRegion="polite" className="font-demi text-base text-lettre">
          {envoi ? t(lot.publier ? 'app.classes.publicationFichiers' : 'app.classes.enregistrementFichiers') : bilan}
        </Text>
      ) : null}
      <DestinationSupport section={lot.section} titre={lot.titre} sections={sections} onChoisir={pret ? versSection : undefined} />
      {lot.pause ? <Text accessibilityLiveRegion="polite" className="font-texte text-base text-lettre">{t(`app.classes.${lot.pause}`)}</Text> : null}
      {lot.lignes.map((ligne) => (
        <View key={ligne.cle} className="gap-1 border-b border-filet py-2">
          <Text className="font-demi text-base text-lettre">{ligne.nom}</Text>
          {pret ? (
            <ActionSupport titre={t('app.classes.retirerFichier')} nom={t('app.classes.retirerNomFichier', { nom: ligne.nom })} onPress={() => retirer(ligne.cle)} />
          ) : (
            <Text accessibilityLiveRegion="polite" className="font-texte text-sm text-lettre">
              {t(`app.classes.${ETATS[ligne.etat]}`)}
            </Text>
          )}
          {ligne.raison ? (
            <Text accessibilityLiveRegion="polite" className="font-texte text-sm text-lettre">
              {ligne.message || t(ligne.raison.startsWith('app.') ? ligne.raison : `app.classes.${ligne.raison}`)}
            </Text>
          ) : null}
          {ligne.etat === 'envoi' && suivre ? (
            ligne.progression > 0
              ? <ProgressionEnvoi pourcent={ligne.progression} />
              : <ActivityIndicator color={couleurs.accent} accessibilityLabel={t('app.classes.fichierEnEnvoi')} />
          ) : null}
          {ligne.idAMasquer ? <ActionSupport titre={t('app.classes.masquerFichier')} disabled={masquage} onPress={() => masquer(ligne)} /> : null}
        </View>
      ))}
      {pret ? <BoutonEnvoi titre={t('app.classes.publierFichiers')} onPress={() => envoyer(true)} /> : null}
      {pret ? <ActionSupport titre={t('app.classes.brouillon')} onPress={() => envoyer(false)} /> : null}
      {peutReprendre(lot) ? <BoutonEnvoi titre={t('app.classes.reprendreDepot')} onPress={() => envoyer(lot.publier)} /> : null}
      {envoi && peutArreter ? <ActionSupport titre={t('app.envoi.arreter')} onPress={arreter} /> : null}
      {!envoi ? <ActionSupport titre={t(pret ? 'app.commun.annuler' : 'app.classes.fermerBilan')} onPress={fermer} disabled={masquage} /> : null}
    </View>
  );
}
