// Rôle : l'écran de dépôt des supports (COU-21, avenant 1) : le dossier de la section et ses feuilles, puis la destination et l'envoi. Tout est arrivé : il se ferme seul ; sinon il dit quoi reprendre.
import { useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import BoutonEnvoi from '../../formulaire/BoutonEnvoi';
import { CIBLE_TACTILE, useTheme } from '../../theme';
import Appui from '../../ui/Appui';
import { useAnnonceIphone } from '../../ui/annoncer';
import Icone from '../../ui/Icone';
import useSaisieEnCours from '../../ui/useSaisieEnCours';
import ActionSupport from './ActionSupport';
import AjoutSupport from './AjoutSupport';
import { couleursDossier } from './couleursDossier';
import DestinationSupport from './DestinationSupport';
import Dossier from './Dossier';
import { peutReprendre, toutDepose } from './lotDepot';
import PapierSupport from './PapierSupport';
import SaisieDescriptif from './SaisieDescriptif';
import SaisieLien from './SaisieLien';
import useLotSupports from './useLotSupports';

/** `surDepose({ nombre, publier, section })` : tout est arrivé ; `quitter` : revenir aux supports, la saisie en cours se confirme. */
export default function EcranDepot({ idCours, idGroupe, sousTitre, sections, relire, quitter, surDepose }) {
  const { t } = useTranslation();
  const theme = useTheme();
  const teintes = couleursDossier(theme);
  const marges = useSafeAreaInsets();
  const actions = useLotSupports({ idCours, idGroupe, section: sections[0], relire });
  const [saisie, setSaisie] = useState(null);
  const { lot } = actions;
  const pret = lot.etat === 'pret';
  const envoi = lot.etat === 'envoi';
  const fini = toutDepose(lot);
  const nombre = lot.lignes.length;
  const section = sections.find((s) => s.id_section === lot.section)?.titre ?? lot.titre ?? t('app.classes.sectionGenerale');
  const bilan = t(lot.publier === false ? 'app.classes.bilanBrouillons' : 'app.classes.bilanDepot');

  useSaisieEnCours(lot.lignes.some((l) => ['attente', 'envoi'].includes(l.etat) || l.idADecrire), t('app.classes.quitterDepot'));
  useAnnonceIphone(!pret && !envoi && !fini ? bilan : '');
  useEffect(() => {
    if (fini) surDepose({ nombre, publier: lot.publier, section });
  }, [fini]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <View className="flex-1" style={{ backgroundColor: teintes.fond }}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingTop: marges.top + 8 }} keyboardShouldPersistTaps="handled">
        <View className="flex-row items-center justify-between px-1">
          <Appui onPress={quitter} accessibilityRole="button" accessibilityLabel={t('app.commun.retour')} className="items-center justify-center" style={{ width: CIBLE_TACTILE, height: CIBLE_TACTILE }}>
            <Icone de={ArrowLeft} couleur={teintes.texte} />
          </Appui>
          {pret ? (
            <Appui onPress={quitter} accessibilityRole="button" accessibilityLabel={t('app.commun.annuler')} className="min-h-12 justify-center px-3">
              <Text className="font-demi text-base" style={{ color: teintes.texte }}>{t('app.commun.annuler')}</Text>
            </Appui>
          ) : null}
        </View>
        <View className="gap-1 px-4 pb-4">
          <Text className="font-gras text-3xl" style={{ color: teintes.texte }} accessibilityRole="header" maxFontSizeMultiplier={1.4}>{t('app.classes.deposerSupport')}</Text>
          {sousTitre ? <Text className="font-texte text-base" style={{ color: teintes.texteAttenue }}>{sousTitre}</Text> : null}
        </View>

        <Dossier titre={section}>
          {lot.lignes.map((ligne, rang) => (
            <PapierSupport
              key={ligne.cle}
              ligne={ligne}
              rang={rang}
              pret={pret}
              actions={actions}
              onDecrire={() => setSaisie({ genre: 'descriptif', ligne })}
              onCorriger={() => setSaisie({ genre: 'lien', ligne })}
            />
          ))}
          {pret ? <AjoutSupport onFichiers={actions.choisir} onLien={() => setSaisie({ genre: 'lien' })} /> : null}
          {actions.erreurChoix ? <Text accessibilityLiveRegion="polite" className="font-texte text-sm" style={{ color: teintes.surDossier }}>{t('app.classes.choixFichiersEchec')}</Text> : null}
        </Dossier>

        <View className="mt-4 flex-1 justify-between gap-4 rounded-t-grand bg-cellule px-4 pt-4" style={{ paddingBottom: marges.bottom + 16 }}>
          <View className="gap-3">
            {pret ? null : (
              <Text accessibilityRole="header" accessibilityLiveRegion="polite" className="font-demi text-lg text-lettre">
                {envoi ? t(lot.publier ? 'app.classes.publicationSupports' : 'app.classes.enregistrementSupports') : bilan}
              </Text>
            )}
            <DestinationSupport section={lot.section} titre={lot.titre} sections={sections} onChoisir={pret ? actions.versSection : undefined} />
            {lot.pause ? <Text accessibilityLiveRegion="polite" className="font-texte text-base text-lettre">{t(`app.classes.${lot.pause}`)}</Text> : null}
          </View>
          <View className="gap-2">
            {pret ? <BoutonEnvoi titre={t('app.classes.publierSupports', { count: nombre || 1 })} onPress={() => actions.envoyer(true)} raison={nombre ? '' : t('app.classes.depotVide')} /> : null}
            {pret && nombre ? <Discret titre={t('app.classes.brouillon')} onPress={() => actions.envoyer(false)} /> : null}
            {peutReprendre(lot) ? <BoutonEnvoi titre={t('app.classes.reprendreDepot')} onPress={() => actions.envoyer(lot.publier)} /> : null}
            {envoi && actions.peutArreter ? <ActionSupport titre={t('app.envoi.arreter')} onPress={actions.arreter} /> : null}
            {!pret && !envoi ? <Discret titre={t('app.classes.voirSupports')} onPress={quitter} /> : null}
          </View>
        </View>
      </ScrollView>
      {saisie?.genre === 'lien' ? <SaisieLien lien={saisie.ligne?.lien} enregistrer={(lien) => actions.ecrireLien(lien, saisie.ligne?.cle)} fermer={() => setSaisie(null)} /> : null}
      {saisie?.genre === 'descriptif' ? <SaisieDescriptif nom={saisie.ligne.nom} valeur={saisie.ligne.description} enregistrer={(texte) => actions.decrire(saisie.ligne, texte)} fermer={() => setSaisie(null)} /> : null}
    </View>
  );
}

function Discret({ titre, onPress }) {
  return (
    <Appui onPress={onPress} accessibilityRole="button" accessibilityLabel={titre} className="min-h-12 items-center justify-center px-4">
      <Text className="font-demi text-base text-lettre">{titre}</Text>
    </Appui>
  );
}
