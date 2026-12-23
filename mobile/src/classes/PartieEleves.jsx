// Rôle : onglet Élèves d'une classe (MOB-23, lot 1) : nom et prénom seulement, jamais e-mail ni téléphone.
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { eleveAffiche } from './api';
import EtatLecture from '../ui/EtatLecture';
import Groupe from '../ui/Groupe';

export default function PartieEleves({ eleves, lecture, onReessayer }) {
  const { t } = useTranslation();
  if (lecture) return <EtatLecture etat={lecture} phrase={t('app.classes.echec')} libelleReessayer={t('app.tableau.reessayer')} onReessayer={onReessayer} />;
  const liste = (eleves ?? []).map(eleveAffiche);
  if (!liste.length) return <EtatLecture etat="vide" phrase={t('app.classes.aucunEleve')} />;
  return (
    <Groupe>
      {liste.map((e) => (
        <View key={e.id_user} className="min-h-12 justify-center px-4 py-3">
          <Text className="font-texte text-base text-lettre">{[e.prenom, e.nom].filter(Boolean).join(' ')}</Text>
        </View>
      ))}
    </Groupe>
  );
}
