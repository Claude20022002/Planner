// Rôle : écran Supports d'une classe de l'enseignant (MOB-25, lot A).
import { useTranslation } from 'react-i18next';
import EcranClasse, { nomClasse } from '../../../classes/EcranClasse';
import PartieSupportsEnseignant from '../../../classes/PartieSupportsEnseignant';
import { useClasse } from '../../../classes/useClasse';

export default function SupportsDeLaClasse() {
  const { t } = useTranslation();
  const classe = useClasse();
  return (
    <EcranClasse titre={t('app.classes.parties.supports')} sousTitre={nomClasse(classe.espace)} classe={classe} retour={`/classes/${classe.cle}`}>
      <PartieSupportsEnseignant idCours={classe.idCours} idGroupe={classe.idGroupe} espace={classe.espace} onReessayer={classe.charger} />
    </EcranClasse>
  );
}
