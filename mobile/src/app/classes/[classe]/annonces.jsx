// Rôle : écran Annonces d'une classe de l'enseignant (MOB-25, lot A) ; `?ecrire=1` : arrivée par « Une annonce » ou par une séance, le formulaire est ouvert.
import { useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { annoncesDuGroupe, chargerAnnoncesClasse, courrielsDuJour, PLAFOND_COURRIELS } from '../../../classes/annonces';
import { chargerCibles, groupePublie } from '../../../classes/cibles';
import EcranClasse, { nomClasse } from '../../../classes/EcranClasse';
import PartieAnnoncesClasse from '../../../classes/PartieAnnoncesClasse';
import { useClasse } from '../../../classes/useClasse';

// Les cibles disent si le groupe est publiable ; illisibles, elles ne bloquent rien (le serveur tranche à l'envoi)
const lire = async () => {
  const [toutes, cibles] = await Promise.all([chargerAnnoncesClasse(), chargerCibles().catch(() => undefined)]);
  return { toutes, cibles };
};

export default function AnnoncesDeLaClasse() {
  const { t } = useTranslation();
  const { ecrire } = useLocalSearchParams();
  const classe = useClasse(lire);
  const { toutes = [], cibles } = classe.suite ?? {};
  const nomGroupe = classe.espace?.classe?.nom_groupe;
  return (
    <EcranClasse titre={t('app.classes.parties.annonces')} sousTitre={nomClasse(classe.espace)} classe={classe} retour={`/classes/${classe.cle}`}>
      <PartieAnnoncesClasse
        idGroupe={classe.idGroupe}
        groupe={groupePublie(cibles, classe.idGroupe)}
        nomGroupe={nomGroupe}
        ouvertAuDepart={ecrire === '1'}
        annonces={annoncesDuGroupe(toutes, nomGroupe)}
        resteCourriels={Math.max(0, PLAFOND_COURRIELS - courrielsDuJour(toutes))}
        onEnvoyee={classe.charger}
      />
    </EcranClasse>
  );
}
