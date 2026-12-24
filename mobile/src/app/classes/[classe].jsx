// Rôle : une classe de l'enseignant (MOB-23, lot 1) : Supports, Annonces, Élèves ; ouverte sur une partie par l'adresse (`?partie=annonces&ecrire=1`, MOB-16, lot 2).
import { useCallback, useState } from 'react';
import { ScrollView } from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import Ecran from '../../board/Ecran';
import { chargerAnnoncesClasse, courrielsDuJour, PLAFOND_COURRIELS } from '../../classes/annonces';
import { chargerEleves, chargerEspace } from '../../classes/api';
import { chargerCibles, groupePublie } from '../../classes/cibles';
import PartieAnnoncesClasse from '../../classes/PartieAnnoncesClasse';
import PartieEleves from '../../classes/PartieEleves';
import PartieSupportsEnseignant from '../../classes/PartieSupportsEnseignant';
import Parties from '../../cours/Parties';
import BoutonEntete from '../../ui/BoutonEntete';
import EtatLecture, { classerLecture } from '../../ui/EtatLecture';

const idsDe = (classe) => {
  const [cours, groupe] = String(classe ?? '').split('-').map(Number);
  return { idCours: cours, idGroupe: groupe };
};

const PARTIES = ['supports', 'annonces', 'eleves'];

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

  const charger = useCallback(() => {
    if (!idCours || !idGroupe) {
      setLecture('introuvable');
      return;
    }
    setLecture(null);
    // Les cibles disent si le groupe est publiable ; illisibles, elles ne bloquent rien (le serveur tranche à l'envoi)
    chargerCibles().then(setCibles, () => setCibles(undefined));
    Promise.all([
      chargerEspace(idCours, idGroupe),
      chargerEleves(idCours, idGroupe),
      chargerAnnoncesClasse(),
    ])
      .then(([esp, el, toutesAnnonces]) => {
        setEspace(esp);
        setToutes(toutesAnnonces);
        const nom = esp?.classe?.nom_groupe;
        setAnnonces(nom ? toutesAnnonces.filter((a) => String(a.cible ?? '').includes(nom)) : toutesAnnonces);
        setEleves(el?.etudiants ?? []);
      })
      .catch((erreur) => setLecture(classerLecture(erreur)));
  }, [idCours, idGroupe]);
  useFocusEffect(useCallback(() => { charger(); }, [charger]));

  const reste = Math.max(0, PLAFOND_COURRIELS - courrielsDuJour(toutes));
  const titre = espace?.classe ? `${espace.classe.nom_cours} · ${espace.classe.nom_groupe}` : t('app.classes.titre');

  return (
    <Ecran titre={titre} espaces={false} retour={<BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => router.back()} />}>
      {lecture === 'introuvable' ? <EtatLecture etat="introuvable" phrase={t('app.classes.introuvable')} /> : null}
      {lecture && lecture !== 'introuvable' ? <EtatLecture etat={lecture} phrase={t('app.classes.echec')} libelleReessayer={t('app.tableau.reessayer')} onReessayer={charger} /> : null}
      {!lecture ? (
        <>
          <Parties
            parties={[
              { cle: 'supports', libelle: t('app.classes.parties.supports') },
              { cle: 'annonces', libelle: t('app.classes.parties.annonces') },
              { cle: 'eleves', libelle: t('app.classes.parties.eleves') },
            ]}
            active={partie}
            onChoisir={setPartie}
            libelle={titre}
          />
          <ScrollView>
            {partie === 'supports' ? <PartieSupportsEnseignant idCours={idCours} idGroupe={idGroupe} espace={espace} lecture={null} onReessayer={charger} /> : null}
            {partie === 'annonces' ? <PartieAnnoncesClasse idGroupe={idGroupe} groupe={groupePublie(cibles, idGroupe)} nomGroupe={espace?.classe?.nom_groupe} ouvertAuDepart={ecrire === '1'} annonces={annonces} lecture={null} resteCourriels={reste} onReessayer={charger} onEnvoyee={charger} /> : null}
            {partie === 'eleves' ? <PartieEleves eleves={eleves} lecture={null} onReessayer={charger} /> : null}
          </ScrollView>
        </>
      ) : null}
    </Ecran>
  );
}
