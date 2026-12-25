// Rôle : éditeur d'une question à choix (MOB-23 lot 5) : créer un QCM à la main ou corriger une question de l'IA, avec le contrôle partagé du Studio.
import { useState } from 'react';
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import X from 'lucide-react-native/icons/x';
import BoutonEnvoi from '../../formulaire/BoutonEnvoi';
import ChampTexte from '../../formulaire/ChampTexte';
import Choix from '../../formulaire/Choix';
import { phraseRefus } from '../../refus/phrase';
import { useTheme } from '../../theme';
import Appui from '../../ui/Appui';
import Icone from '../../ui/Icone';
import { OPTIONS, TYPES_TELEPHONE, ajouterOption, basculerBonne, changerType, ecrireOption, retirerOption, verifier, versQuestion } from './question';

/** `initial` : brouillon de départ ; `origine` : la question relue (null pour une nouvelle) ; `onEnregistrer(corps)` rejette si le serveur refuse. */
export default function EditeurQuestion({ initial, origine = null, onEnregistrer, onFermer }) {
  const { t } = useTranslation();
  const { couleurs } = useTheme();
  const [b, setB] = useState(initial);
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState('');

  const enregistrer = async () => {
    const controle = verifier(b, origine);
    if (!controle.ok) {
      setErreur(controle.motif ? t(`app.quizProf.motifs.${controle.motif}`) : controle.raison);
      return;
    }
    setErreur('');
    setEnvoi(true);
    try {
      await onEnregistrer(versQuestion(b, origine));
    } catch (e) {
      setErreur(phraseRefus(t, e, 'app.quizProf.actionEchec'));
    } finally {
      setEnvoi(false);
    }
  };

  const multiple = b.type === 'choix_multiple';
  return (
    <View className="mx-4 mb-3 gap-3 rounded-carte bg-cellule p-4">
      <Choix libelle={t('app.quizProf.type')} options={TYPES_TELEPHONE.map((id) => ({ id, nom: t(`app.quizProf.types.${id}`) }))} valeur={b.type} onChoisir={(type) => setB(changerType(b, type))} />
      <ChampTexte libelle={t('app.quizProf.enonce')} value={b.enonce} onChangeText={(enonce) => setB({ ...b, enonce })} multiline maxLength={1500} />
      {b.type === 'vrai_faux' ? (
        <Choix libelle={t('app.quizProf.bonne')} options={[{ id: 'vrai', nom: t('app.quizProf.vrai') }, { id: 'faux', nom: t('app.quizProf.faux') }]} valeur={b.reponse ? 'vrai' : 'faux'} onChoisir={(v) => setB({ ...b, reponse: v === 'vrai' })} />
      ) : (
        <View className="gap-2">
          {b.options.map((o, i) => {
            const bonne = b.bonnes.includes(o.id);
            return (
              <View key={o.id} className="flex-row items-end gap-2">
                <Appui
                  onPress={() => setB(basculerBonne(b, o.id))}
                  accessibilityRole={multiple ? 'checkbox' : 'radio'}
                  accessibilityState={{ checked: bonne }}
                  accessibilityLabel={`${t('app.quizProf.bonne')} : ${t('app.quizProf.option', { n: i + 1 })}`}
                  className={`min-h-12 min-w-12 items-center justify-center rounded-petit ${bonne ? 'bg-accent' : 'border border-filet'}`}
                >
                  <Text className={`font-demi text-base ${bonne ? 'text-sur-accent' : 'text-lettre'}`}>{bonne ? '✓' : String(i + 1)}</Text>
                </Appui>
                <View className="flex-1">
                  <ChampTexte libelle={t('app.quizProf.option', { n: i + 1 })} value={o.texte} onChangeText={(texte) => setB(ecrireOption(b, o.id, texte))} maxLength={300} />
                </View>
                {b.options.length > OPTIONS.min ? (
                  <Appui onPress={() => setB(retirerOption(b, o.id))} accessibilityRole="button" accessibilityLabel={t('app.quizProf.retirerOption', { n: i + 1 })} className="min-h-12 min-w-12 items-center justify-center">
                    <Icone de={X} taille={20} couleur={couleurs.lettreAttenuee} />
                  </Appui>
                ) : null}
              </View>
            );
          })}
          {b.options.length < OPTIONS.max ? (
            <Appui onPress={() => setB(ajouterOption(b))} accessibilityRole="button" className="min-h-12 justify-center rounded-petit border border-filet px-4">
              <Text className="font-demi text-sm text-accent">{t('app.quizProf.ajouterOption')}</Text>
            </Appui>
          ) : null}
        </View>
      )}
      <ChampTexte libelle={t('app.quizProf.explication')} aide={t('app.quizProf.explicationAide')} value={b.explication} onChangeText={(explication) => setB({ ...b, explication })} multiline maxLength={1500} />
      {erreur ? <Text className="font-texte text-sm text-lettre" accessibilityLiveRegion="polite">{erreur}</Text> : null}
      <BoutonEnvoi titre={t('app.quizProf.enregistrer')} onPress={enregistrer} envoi={envoi} />
      <Appui onPress={onFermer} accessibilityRole="button" className="min-h-12 items-center justify-center">
        <Text className="font-demi text-sm text-lettre-attenuee">{t('app.quizProf.fermerEditeur')}</Text>
      </Appui>
    </View>
  );
}
