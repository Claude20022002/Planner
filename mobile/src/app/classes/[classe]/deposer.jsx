// Rôle : écran « Déposer un support » d'une classe de l'enseignant (COU-21, avenant 1) ; tout est arrivé, il revient aux supports déposés, qui affichent le reçu.
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import EcranClasse, { nomClasse } from '../../../classes/EcranClasse';
import { useClasse } from '../../../classes/useClasse';
import EcranDepot from '../../../enseignant/supports/EcranDepot';
import { laisserMessage } from '../../../ui/messageLaisse';

export default function DeposerSupport() {
  const { t } = useTranslation();
  const router = useRouter();
  const classe = useClasse();
  const liste = `/classes/${classe.cle}/supports`;
  const quitter = () => (router.canGoBack() ? router.back() : router.replace(liste));

  // La classe se lit encore, ou ne s'ouvre plus : le cadre commun le dit
  if (!classe.espace) return <EcranClasse titre={t('app.classes.deposerSupport')} classe={classe} retour={liste} />;
  return (
    <EcranDepot
      key={classe.cle}
      idCours={classe.idCours}
      idGroupe={classe.idGroupe}
      sousTitre={nomClasse(classe.espace)}
      sections={classe.espace.sections ?? []}
      relire={classe.charger}
      quitter={quitter}
      surDepose={({ nombre, publier, section }) => {
        laisserMessage(`supports-${classe.cle}`, t(publier ? 'app.classes.supportPublie' : 'app.classes.brouillonEnregistre', { count: nombre, section }));
        quitter();
      }}
    />
  );
}
