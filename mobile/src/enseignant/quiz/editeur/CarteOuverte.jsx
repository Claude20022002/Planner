// Rôle : la question en cours d'écriture (MOB-25, lot B), comme dans Google Forms : énoncé, type en menu, réponses, explication, points, et les actions de la carte.
import { useState } from 'react';
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import ChampPas from '../../../formulaire/ChampPas';
import ChampTexte from '../../../formulaire/ChampTexte';
import BoutonEnvoi from '../../../formulaire/BoutonEnvoi';
import ChampListe from '../../../ui/ChampListe';
import { changerType } from '../question';
import AjouterLigne from './AjouterLigne';
import ActionsCarte from './ActionsCarte';
import ChampsChoix from './ChampsChoix';
import ChampsSaisie from './ChampsSaisie';
import FeuilleTypes from './FeuilleTypes';
import MediaQuestion from './MediaQuestion';

/**
 * `carte` : `{ origine, b }` de useEditeurQuiz ; `rang` : sa place, dite dans son titre ; `actions` : dupliquer, déplacer,
 * supprimer (rien pour une question pas encore enregistrée, qui se retire) ; `media` : ce qu'on sait de son image ; `onConnaitre` retient celle
 * qu'on ajoute ; `onImagePart` dit qu'elle est en cours d'envoi. La carte s'enregistre quand on la quitte ; la raison d'un refus s'écrit dans la barre du bas, toujours visible.
 */
export default function CarteOuverte({ carte, rang, envoi, actions, media, onConnaitre, onImagePart, onEcrire, onTerminer, onRetirer }) {
  const { t } = useTranslation();
  const { b } = carte;
  const [types, setTypes] = useState(false);
  const [explique, setExplique] = useState(Boolean(b.explication));
  // Une nouvelle carte prend le clavier : l'enseignant écrit tout de suite
  const [neuve] = useState(!carte.origine);

  const poserMedia = (choisi) => {
    if (choisi) onConnaitre(choisi);
    onEcrire((avant) => ({ ...avant, id_media: choisi?.id_media ?? null, description_media: undefined }));
  };

  return (
    <View className="mx-4 mb-3 flex-row overflow-hidden rounded-carte bg-cellule" pointerEvents={envoi ? 'none' : 'auto'} accessibilityState={{ busy: envoi }}>
      <View className="w-1 bg-accent" />
      <View className="flex-1 gap-4 p-4">
        <Text className="font-demi text-sm text-lettre-attenuee" accessibilityRole="header">{t('app.quizProf.questionRang', { n: rang })}</Text>
        <ChampTexte libelle={t('app.quizProf.enonce')} value={b.enonce} onChangeText={(enonce) => onEcrire({ ...b, enonce })} multiline maxLength={1500} autoFocus={neuve} court />
        <MediaQuestion b={b} media={media} onMedia={poserMedia} onDecrire={(texte) => onEcrire((avant) => ({ ...avant, description_media: texte }))} onEnvoi={onImagePart} />
        <ChampListe libelle={t('app.quizProf.type')} valeur={t(`app.quizProf.types.${b.type}`)} onPress={() => setTypes(true)} />
        {b.saisie ? <ChampsSaisie b={b} onEcrire={onEcrire} /> : <ChampsChoix b={b} onEcrire={onEcrire} />}
        {explique ? (
          <ChampTexte libelle={t('app.quizProf.explication')} aide={t('app.quizProf.explicationAide')} value={b.explication} onChangeText={(explication) => onEcrire({ ...b, explication })} multiline maxLength={1500} court />
        ) : <AjouterLigne libelle={t('app.quizProf.expliquer')} onPress={() => setExplique(true)} />}
        <ChampPas libelle={t('app.quizProf.points')} valeur={b.points} affiche={String(b.points).replace('.', ',')} max={100} onChanger={(points) => onEcrire({ ...b, points })} />
        <BoutonEnvoi titre={t('app.quizProf.terminerCarte')} onPress={onTerminer} envoi={envoi} />
        <ActionsCarte rang={rang} {...(actions ?? { onSupprimer: onRetirer })} />
        <FeuilleTypes visible={types} fermer={() => setTypes(false)} valeur={b.type} onChoisir={(type) => type !== b.type && onEcrire(changerType(b, type))} />
      </View>
    </View>
  );
}
