// Rôle : écran « Supports déposés » d'une classe de l'enseignant (MOB-25, lot A ; COU-21, avenant 1) ; son bouton ouvre l'écran de dépôt.
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import EcranClasse, { nomClasse } from '../../../classes/EcranClasse';
import PartieSupportsEnseignant from '../../../classes/PartieSupportsEnseignant';
import { useClasse } from '../../../classes/useClasse';
import { useMessageLaisse } from '../../../ui/messageLaisse';
import PiedAction from '../../../ui/PiedAction';

export default function SupportsDeLaClasse() {
  const { t } = useTranslation();
  const router = useRouter();
  const classe = useClasse();
  const recu = useMessageLaisse(`supports-${classe.cle}`);
  const pied = classe.espace ? <PiedAction libelle={t('app.classes.deposerSupport')} onPress={() => router.push(`/classes/${classe.cle}/deposer`)} /> : null;
  return (
    <EcranClasse titre={t('app.classes.supportsDeposes')} sousTitre={nomClasse(classe.espace)} classe={classe} retour={`/classes/${classe.cle}`} pied={pied}>
      <PartieSupportsEnseignant key={classe.cle} idCours={classe.idCours} idGroupe={classe.idGroupe} espace={classe.espace} recu={recu} onReessayer={classe.charger} />
    </EcranClasse>
  );
}
