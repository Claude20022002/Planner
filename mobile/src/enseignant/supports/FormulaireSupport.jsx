// Rôle : formulaire de dépôt d'un support (MOB-23, lot 1 ; textes du § 12 : MOB-16, lot 3) : lien ou fichier, section, publier ou brouillon, progression, envoi.
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import ChampTexte from '../../formulaire/ChampTexte';
import BoutonEnvoi from '../../formulaire/BoutonEnvoi';
import Appui from '../../ui/Appui';
import ProgressionEnvoi from '../../ui/ProgressionEnvoi';

/**
 * Sans état : PartieSupportsEnseignant garde la saisie, pour qu'elle reste après un refus.
 * `mode` : 'lien' ou 'fichier' ; `onArreter` : absent tant que l'envoi ne dure pas.
 */
export default function FormulaireSupport({ mode, fichier, lien, onLien, sections, section, onSection, publier, onPublier, pourcent, onArreter, onEnvoyer }) {
  const { t } = useTranslation();
  return (
    <View className="gap-3 px-4">
      {mode === 'lien' ? (
        <>
          <ChampTexte libelle={t('app.classes.titreLien')} value={lien.titre} onChangeText={(titre) => onLien({ ...lien, titre })} />
          <ChampTexte libelle={t('app.classes.adresseLien')} value={lien.url} onChangeText={(url) => onLien({ ...lien, url })} autoCapitalize="none" />
        </>
      ) : (
        <Text className="font-texte text-base text-lettre">{fichier?.nom}</Text>
      )}
      <Text className="font-texte text-sm text-lettre-attenuee">{t('app.classes.section')}</Text>
      {sections.map((s) => (
        <Appui key={s.id_section} onPress={() => onSection(s.id_section)} accessibilityRole="button" accessibilityState={{ selected: section === s.id_section }} className={`min-h-12 justify-center rounded-petit px-4 ${section === s.id_section ? 'bg-accent' : 'bg-cellule'}`}>
          <Text className={section === s.id_section ? 'font-demi text-base text-sur-accent' : 'font-texte text-base text-lettre'}>{s.titre}</Text>
        </Appui>
      ))}
      <Appui onPress={() => onPublier(true)} accessibilityRole="button" accessibilityState={{ selected: publier }} className="min-h-12 justify-center">
        <Text className="font-texte text-base text-lettre">{publier ? '● ' : ''}{t('app.classes.publier')}</Text>
      </Appui>
      <Appui onPress={() => onPublier(false)} accessibilityRole="button" accessibilityState={{ selected: !publier }} className="min-h-12 justify-center">
        <Text className="font-texte text-base text-lettre">{!publier ? '● ' : ''}{t('app.classes.brouillon')}</Text>
      </Appui>
      {pourcent != null ? <ProgressionEnvoi pourcent={pourcent} onArreter={onArreter} /> : null}
      <BoutonEnvoi titre={t(publier ? 'app.classes.deposer' : 'app.classes.enregistrerBrouillon')} onPress={onEnvoyer} raison={section ? '' : t('app.classes.sectionRequise')} />
    </View>
  );
}
