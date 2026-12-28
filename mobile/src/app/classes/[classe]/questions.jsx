// Rôle : écran Questions d'une classe de l'enseignant (MOB-25, lot A) ; si le serveur ne le laisse pas répondre, l'adresse revient à la page de la classe.
import { Redirect } from 'expo-router';
import { useTranslation } from 'react-i18next';
import EcranClasse, { nomClasse } from '../../../classes/EcranClasse';
import { peutRepondre } from '../../../classes/resume';
import { useClasse } from '../../../classes/useClasse';
import PartieQuestions from '../../../enseignant/questions/PartieQuestions';

export default function QuestionsDeLaClasse() {
  const { t } = useTranslation();
  const classe = useClasse(peutRepondre);
  if (classe.espace && !classe.suite) return <Redirect href={`/classes/${classe.cle}`} />;
  return (
    <EcranClasse titre={t('app.questionsClasse.partie')} sousTitre={nomClasse(classe.espace)} classe={classe} retour={`/classes/${classe.cle}`}>
      <PartieQuestions idCours={classe.idCours} idGroupe={classe.idGroupe} />
    </EcranClasse>
  );
}
