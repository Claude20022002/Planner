// Rôle : liste groupée montrée dix lignes à la fois (MOB-25, lot A) : l'historique et la banque peuvent compter des centaines de quiz.
import { useState } from 'react';
import { Text } from 'react-native';
import { useTranslation } from 'react-i18next';
import Appui from '../../ui/Appui';
import Groupe from '../../ui/Groupe';

const PAS = 10;

/** `rendre(element)` : une ligne, avec sa `key` */
export default function ListeParDix({ liste, rendre, libelle }) {
  const { t } = useTranslation();
  const [montres, setMontres] = useState(PAS);
  return (
    <>
      <Groupe>{liste.slice(0, montres).map(rendre)}</Groupe>
      {liste.length > montres ? (
        <Appui onPress={() => setMontres(montres + PAS)} accessibilityRole="button" accessibilityLabel={`${t('app.quizProf.suivants')}, ${libelle}`} className="mx-4 mt-2 min-h-12 items-center justify-center rounded-petit border border-filet px-4">
          <Text className="font-demi text-base text-lettre">{t('app.quizProf.suivants')}</Text>
        </Appui>
      ) : null}
    </>
  );
}
