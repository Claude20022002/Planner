// Rôle : écran Supports d'une classe de l'enseignant (MOB-25, lot A) ; `?ecrire=1` : arrivée par « Un support », le choix du fichier ou du lien est ouvert.
import { useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import EcranClasse, { nomClasse } from '../../../classes/EcranClasse';
import PartieSupportsEnseignant from '../../../classes/PartieSupportsEnseignant';
import { useClasse } from '../../../classes/useClasse';

export default function SupportsDeLaClasse() {
  const { t } = useTranslation();
  const { ecrire } = useLocalSearchParams();
  const classe = useClasse();
  return (
    <EcranClasse titre={t('app.classes.parties.supports')} sousTitre={nomClasse(classe.espace)} classe={classe} retour={`/classes/${classe.cle}`}>
      <PartieSupportsEnseignant idCours={classe.idCours} idGroupe={classe.idGroupe} espace={classe.espace} ouvertAuDepart={ecrire === '1'} onReessayer={classe.charger} />
    </EcranClasse>
  );
}
