// Rôle : une question en cours, vue par l'enseignant qui l'anime (MOB-25, lot B) : le temps, les réponses reçues et, s'il le demande, leur répartition en direct.
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import Interrupteur from '../../formulaire/Interrupteur';
import Barres from './Barres';
import Compteurs from './Compteurs';
import Nuage from './Nuage';

export default function EtapeQuestion({ vue, recu, suivi, onSuivi }) {
  const { t } = useTranslation();
  const { repartition, nuage } = vue.suivi ?? {};
  const repartissable = ['choix_unique', 'choix_multiple', 'vrai_faux', 'reponse_courte'].includes(vue.question.type);
  return (
    <View className="gap-4">
      <Compteurs vue={vue} recu={recu} />
      <View className="gap-3 rounded-carte bg-cellule p-4">
        <Interrupteur libelle={t('app.pilotage.voirReponses')} valeur={suivi} onChanger={onSuivi} />
        <Text className="font-texte text-sm leading-5 text-lettre-attenuee">{t(suivi && !repartissable ? 'app.pilotage.pasDeRepartition' : 'app.pilotage.voirReponsesAide')}</Text>
        {suivi && repartition ? <Barres question={vue.question} repartition={repartition} total={vue.reponses_recues} /> : null}
        {suivi && nuage?.length ? <Nuage nuage={nuage} /> : null}
        {suivi && nuage && !nuage.length ? <Text className="font-texte text-base text-lettre">{t('app.pilotage.attenteReponses')}</Text> : null}
      </View>
    </View>
  );
}
