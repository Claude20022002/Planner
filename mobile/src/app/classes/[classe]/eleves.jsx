// Rôle : écran Étudiants d'une classe de l'enseignant (MOB-25, lot A).
import { useTranslation } from 'react-i18next';
import { chargerEleves } from '../../../classes/api';
import EcranClasse from '../../../classes/EcranClasse';
import PartieEleves from '../../../classes/PartieEleves';
import { useClasse } from '../../../classes/useClasse';

export default function EtudiantsDeLaClasse() {
  const { t } = useTranslation();
  const classe = useClasse(chargerEleves);
  const eleves = classe.suite?.etudiants ?? [];
  const sousTitre = classe.espace ? [classe.espace.classe?.nom_groupe, t('app.classes.etudiants', { count: eleves.length })].filter(Boolean).join(', ') : '';
  return (
    <EcranClasse titre={t('app.classes.parties.eleves')} sousTitre={sousTitre} classe={classe} retour={`/classes/${classe.cle}`}>
      <PartieEleves eleves={eleves} />
    </EcranClasse>
  );
}
