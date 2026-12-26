// Rôle : une classe de l'enseignant (MOB-23, lot 1 ; MOB-16, lots 1a, 2 et 4) : Supports, Annonces, Élèves, Fil, et Questions si le serveur
// laisse l'enseignant répondre ; « accès perdu » sur 403 ou 404 ; ouverte sur une partie par l'adresse (`?partie=annonces&ecrire=1`).
import { useCallback, useRef, useState } from 'react';
import { ScrollView } from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import Ecran from '../../board/Ecran';
import { chargerAnnoncesClasse, courrielsDuJour, PLAFOND_COURRIELS } from '../../classes/annonces';
import { chargerEleves, chargerEspace } from '../../classes/api';
import { chargerCibles, groupePublie } from '../../classes/cibles';
import { classerLectureClasse, dernierAppel } from '../../classes/lecture';
import PartieAnnoncesClasse from '../../classes/PartieAnnoncesClasse';
import PartieEleves from '../../classes/PartieEleves';
import PartieFil from '../../classes/PartieFil';
import PartieSupportsEnseignant from '../../classes/PartieSupportsEnseignant';
import { lireDroitsQuestions } from '../../enseignant/questions/api';
import PartieQuestions from '../../enseignant/questions/PartieQuestions';
import PartieDevoirs from '../../enseignant/devoirs/PartieDevoirs';
import { DEVOIRS_FICHIER_ACTIFS } from '../../../../shared/fonctions.js';
import Parties from '../../cours/Parties';
import BoutonEntete from '../../ui/BoutonEntete';
import EtatLecture from '../../ui/EtatLecture';

const idsDe = (classe) => {
  const [cours, groupe] = String(classe ?? '').split('-').map(Number);
  return { idCours: cours, idGroupe: groupe };
};

const PARTIES = ['supports', 'annonces', 'eleves', 'fil', ...(DEVOIRS_FICHIER_ACTIFS ? ['devoirs'] : []), 'questions'];

export default function UneClasse() {
  const { t } = useTranslation();
  const router = useRouter();
  const { classe, partie: partieDemandee, ecrire } = useLocalSearchParams();
  const { idCours, idGroupe } = idsDe(classe);
  const [partie, setPartie] = useState(PARTIES.includes(partieDemandee) ? partieDemandee : 'supports');
  const [cibles, setCibles] = useState(undefined);
  const [espace, setEspace] = useState(null);
  const [annonces, setAnnonces] = useState([]);
  const [toutes, setToutes] = useState([]);
  const [eleves, setEleves] = useState([]);
  const [lecture, setLecture] = useState(null);
  const [questions, setQuestions] = useState(false);
  // Seule la dernière demande s'affiche : une réponse en retard (classe quittée, rechargement relancé) est ignorée
  const appels = useRef(dernierAppel()).current;

  const charger = useCallback(() => {
    const numero = appels.lancer();
    if (!idCours || !idGroupe) {
      setLecture('introuvable');
      return;
    }
    setLecture(null);
    // Les cibles disent si le groupe est publiable ; illisibles, elles ne bloquent rien (le serveur tranche à l'envoi)
    chargerCibles().then(setCibles, () => setCibles(undefined));
    // La partie Questions n'existe que si le serveur laisse répondre ; un refus (403, 404) ou un échec la cache, sans message
    lireDroitsQuestions(idCours, idGroupe).then(
      (droits) => { if (appels.estDernier(numero)) setQuestions(droits?.peut_repondre === true); },
      () => { if (appels.estDernier(numero)) setQuestions(false); },
    );
    Promise.all([
      chargerEspace(idCours, idGroupe),
      chargerEleves(idCours, idGroupe),
      chargerAnnoncesClasse(),
    ])
      .then(([esp, el, toutesAnnonces]) => {
        if (!appels.estDernier(numero)) return;
        setEspace(esp);
        setToutes(toutesAnnonces);
        const nom = esp?.classe?.nom_groupe;
        setAnnonces(nom ? toutesAnnonces.filter((a) => String(a.cible ?? '').includes(nom)) : toutesAnnonces);
        setEleves(el?.etudiants ?? []);
      })
      .catch((erreur) => {
        if (appels.estDernier(numero)) setLecture(classerLectureClasse(erreur));
      });
  }, [appels, idCours, idGroupe]);
  useFocusEffect(useCallback(() => { charger(); }, [charger]));

  const reste = Math.max(0, PLAFOND_COURRIELS - courrielsDuJour(toutes));
  // Questions demandées par l'adresse mais pas (ou pas encore) permises : on montre Supports
  const vue = partie === 'questions' && !questions ? 'supports' : partie;
  const titre = espace?.classe ? `${espace.classe.nom_cours} · ${espace.classe.nom_groupe}` : t('app.classes.titre');

  return (
    <Ecran titre={titre} espaces={false} retour={<BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => router.back()} />}>
      {lecture === 'introuvable' ? <EtatLecture etat="introuvable" phrase={t('app.classes.introuvable')} /> : null}
      {lecture === 'accesPerdu' ? <EtatLecture etat="introuvable" phrase={t('app.classes.accesPerdu')} /> : null}
      {lecture && lecture !== 'introuvable' && lecture !== 'accesPerdu' ? <EtatLecture etat={lecture} phrase={t('app.classes.echec')} libelleReessayer={t('app.tableau.reessayer')} onReessayer={charger} /> : null}
      {!lecture ? (
        <>
          <Parties
            parties={[
              { cle: 'supports', libelle: t('app.classes.parties.supports') },
              { cle: 'annonces', libelle: t('app.classes.parties.annonces') },
              { cle: 'eleves', libelle: t('app.classes.parties.eleves') },
              { cle: 'fil', libelle: t('app.classes.parties.fil') },
              ...(DEVOIRS_FICHIER_ACTIFS ? [{ cle: 'devoirs', libelle: t('app.devoirsEnseignant.partie') }] : []),
              ...(questions ? [{ cle: 'questions', libelle: t('app.questionsClasse.partie') }] : []),
            ]}
            active={vue}
            onChoisir={setPartie}
            libelle={titre}
          />
          <ScrollView>
            {vue === 'supports' ? <PartieSupportsEnseignant idCours={idCours} idGroupe={idGroupe} espace={espace} lecture={null} onReessayer={charger} /> : null}
            {vue === 'annonces' ? <PartieAnnoncesClasse idGroupe={idGroupe} groupe={groupePublie(cibles, idGroupe)} nomGroupe={espace?.classe?.nom_groupe} ouvertAuDepart={ecrire === '1'} annonces={annonces} lecture={null} resteCourriels={reste} onReessayer={charger} onEnvoyee={charger} /> : null}
            {vue === 'eleves' ? <PartieEleves eleves={eleves} lecture={null} onReessayer={charger} /> : null}
            {vue === 'fil' ? <PartieFil espace={espace} /> : null}
            {vue === 'devoirs' ? <PartieDevoirs idCours={idCours} idGroupe={idGroupe} nomGroupe={espace?.classe?.nom_groupe} /> : null}
            {vue === 'questions' ? <PartieQuestions idCours={idCours} idGroupe={idGroupe} /> : null}
          </ScrollView>
        </>
      ) : null}
    </Ecran>
  );
}
