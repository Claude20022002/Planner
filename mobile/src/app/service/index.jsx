// Rôle : Mon service de l'enseignant (MOB-23, lot 2) : onglets Services, Disponibilités et Reports, comme la rubrique du site ; lecture en ligne seulement, sans copie gardée (Q7) ; ouvert sur un onglet par l'adresse (`?partie=disponibilites`).
import { useCallback, useRef, useState } from 'react';
import { ScrollView } from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useNetworkState } from 'expo-network';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import { useAuth } from '../../auth/AuthContext';
import Ecran from '../../board/Ecran';
import Parties from '../../cours/Parties';
import { chargerDemandesReport } from '../../enseignant/seance/api';
import { chargerCharge, chargerDeclarations, chargerServices } from '../../enseignant/service/api';
import PartieDisponibilites from '../../enseignant/service/PartieDisponibilites';
import PartieReports from '../../enseignant/service/PartieReports';
import PartieServices from '../../enseignant/service/PartieServices';
import { reseauCoupe } from '../../enseignant/service/regles';
import { textesService } from '../../enseignant/service/textes';
import { revenirVersApplications } from '../../navigation/applications';
import BoutonEntete from '../../ui/BoutonEntete';
import EtatLecture, { classerLecture } from '../../ui/EtatLecture';

export const PARTIES_SERVICE = ['services', 'disponibilites', 'reports'];

export default function MonService() {
  const router = useRouter();
  const { i18n } = useTranslation();
  const langue = i18n.language;
  const tx = textesService(langue);
  const { utilisateur } = useAuth() ?? {};
  const idEnseignant = utilisateur?.id_user;
  const { partie: demandee } = useLocalSearchParams();
  const [partie, setPartie] = useState(PARTIES_SERVICE.includes(demandee) ? demandee : 'services');
  const coupe = reseauCoupe(useNetworkState());
  const [donnees, setDonnees] = useState(null);
  const [lecture, setLecture] = useState('chargement');
  // Seule la dernière lecture s'affiche : une réponse en retard est ignorée
  const numero = useRef(0);

  const charger = useCallback(() => {
    numero.current += 1;
    const ce = numero.current;
    if (!idEnseignant) return;
    setLecture((avant) => (avant === null ? null : 'chargement'));
    Promise.all([chargerServices(), chargerCharge(idEnseignant), chargerDeclarations(idEnseignant), chargerDemandesReport(idEnseignant)]).then(
      ([services, charge, declarations, reports]) => {
        if (ce !== numero.current) return;
        setDonnees({ services, charge, declarations, reports });
        setLecture(null);
      },
      (erreur) => {
        if (ce !== numero.current) return;
        setDonnees(null);
        setLecture(coupe || classerLecture(erreur) === 'horsLigne' ? 'horsLigne' : 'echec');
      }
    );
  }, [idEnseignant, coupe]);

  useFocusEffect(useCallback(() => { charger(); }, [charger]));

  const retour = <BoutonEntete icone={ArrowLeft} libelle={tx.retour} onPress={() => revenirVersApplications(router)} />;

  return (
    <Ecran titre={tx.titre} espaces={false} retour={retour}>
      {lecture === 'chargement' ? <EtatLecture etat="chargement" libelleChargement={tx.chargement} /> : null}
      {lecture === 'horsLigne' ? <EtatLecture etat="horsLigne" phrase={tx.horsLigneLecture} libelleReessayer={tx.reessayer} onReessayer={charger} /> : null}
      {lecture === 'echec' ? <EtatLecture etat="echec" phrase={tx.echecLecture} libelleReessayer={tx.reessayer} onReessayer={charger} /> : null}
      {donnees && lecture === null ? (
        <>
          <Parties
            parties={PARTIES_SERVICE.map((cle) => ({ cle, libelle: tx.parties[cle] }))}
            active={partie}
            onChoisir={setPartie}
            libelle={tx.titre}
          />
          <ScrollView keyboardShouldPersistTaps="handled">
            {partie === 'services' ? (
              <PartieServices services={donnees.services} charge={donnees.charge} tx={tx} langue={langue} coupe={coupe} onRecharger={charger} />
            ) : null}
            {partie === 'disponibilites' ? (
              <PartieDisponibilites
                declarations={donnees.declarations}
                statut={utilisateur?.statut}
                tx={tx}
                langue={langue}
                coupe={coupe}
                onAjouter={() => { if (!coupe) router.push('/service/disponibilite'); }}
                onAbsence={() => router.push('/service/absence')}
                onRecharger={charger}
              />
            ) : null}
            {partie === 'reports' ? <PartieReports demandes={donnees.reports} tx={tx} langue={langue} /> : null}
          </ScrollView>
        </>
      ) : null}
    </Ecran>
  );
}
