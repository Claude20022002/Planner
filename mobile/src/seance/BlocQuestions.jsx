// Rôle : bloc « Questions de classe » du détail d'un cours (COU-04) : les trois dernières, « Poser une question » et « Toutes les questions ».
import { useCallback } from 'react';
import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import CircleCheck from 'lucide-react-native/icons/circle-check';
import MessageCircleQuestion from 'lucide-react-native/icons/message-circle-question-mark';
import { chargerFilsQuestions } from '../api/donnees';
import { useTheme } from '../theme';
import Appui from '../ui/Appui';
import Icone from '../ui/Icone';
import Bloc, { LigneBloc, VideBloc, useBloc } from './Bloc';
import { estRepondue } from './donnees';

/**
 * L'écran des questions (liste, fil, poser, signaler) est le lot de Cursor (réponse 37), relu et commité
 * le 9 déc. : le bloc y mène. Le drapeau permet de refermer les liens sans toucher au reste.
 */
export const ECRAN_QUESTIONS = true;

export default function BlocQuestions({ classe, nomCours, code }) {
  const { t } = useTranslation();
  const router = useRouter();
  const { couleurs } = useTheme();
  const charger = useCallback(() => chargerFilsQuestions(classe.idCours, classe.idGroupe), [classe.idCours, classe.idGroupe]);
  const { etat, donnees, recharger } = useBloc(charger);
  const fils = (donnees?.fils ?? []).slice(0, 3);
  const params = { classe: `${classe.idCours}-${classe.idGroupe}`, nom: nomCours ?? '', ligne: code ?? '' };
  const aller = (chemin, plus = {}) => (ECRAN_QUESTIONS ? () => router.push({ pathname: chemin, params: { ...params, ...plus } }) : undefined);
  const toutes = aller('/questions/[classe]');
  return (
    <Bloc titre={t('app.seance.questions')} etat={etat} recharger={recharger} action={toutes && fils.length ? { libelle: t('app.seance.toutesQuestions'), onPress: toutes } : null}>
      {!fils.length ? <VideBloc>{t('app.seance.aucuneQuestion')}</VideBloc> : null}
      {fils.map((f, i) => {
        const repondue = estRepondue(f);
        const libelle = t(repondue ? 'app.seance.repondue' : 'app.seance.sansReponse');
        return (
          <LigneBloc
            key={f.id_question}
            premiere={i === 0}
            icone={<Icone de={repondue ? CircleCheck : MessageCircleQuestion} taille={20} couleur={repondue ? couleurs.accent : couleurs.lettreAttenuee} />}
            titre={f.titre}
            detail={libelle}
            onPress={aller('/questions/[classe]/[fil]', { fil: String(f.id_question) })}
            accessibilityLabel={`${f.titre}, ${libelle}`}
          />
        );
      })}
      {ECRAN_QUESTIONS ? (
        <View className="px-4 py-3 border-t border-filet">
          <Appui onPress={aller('/questions/[classe]/poser')} accessibilityRole="button" className="min-h-[48px] items-center justify-center rounded-pilule border border-bord">
            <Text className="text-lettre font-demi text-base">{t('app.seance.poser')}</Text>
          </Appui>
        </View>
      ) : null}
    </Bloc>
  );
}
