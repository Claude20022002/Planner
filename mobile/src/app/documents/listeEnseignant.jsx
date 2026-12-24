// Rôle : liste des demandes de l’enseignant, cache limité à l’état et à la frise.
import { useCallback, useState } from 'react';
import { ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useNetworkState } from 'expo-network';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import Ecran from '../../board/Ecran';
import { ecrireCache, lireCache } from '../../cache';
import { dateCourte, heureCourte } from '../../etudes/format';
import { classeEtat, demandesDe, dispositionDemande, rangerDemandes, reseauCoupe, textesDemandes } from '../../documents/demandes';
import {
  CLE_LISTE_ENSEIGNANT, cacheListeEnseignant, depotOuvert, textesEnseignant, titreDemandeEnseignant,
} from '../../documents/demandesEnseignant';
import { lireCatalogueEnseignant, listerDemandes } from '../../documents/demandesApi';
import Appui from '../../ui/Appui';
import { revenirVersApplications } from '../../navigation/applications';
import BoutonEntete from '../../ui/BoutonEntete';
import EtatLecture, { classerLecture } from '../../ui/EtatLecture';
import PiedAction from '../../ui/PiedAction';
import BoutonEnvoi from '../../formulaire/BoutonEnvoi';

function Carte({ demande, tx, langue, empile, onPress }) {
  const titre = titreDemandeEnseignant(demande, langue, tx.titre);
  return (
    <Appui onPress={onPress} accessibilityRole="button" accessibilityLabel={`${titre}. ${tx.etats[demande.etat] || ''}`} className="mx-4 rounded-petit bg-cellule px-4 py-3">
      <View className={empile ? 'gap-1' : 'flex-row items-center gap-3'}>
        <Text className="flex-1 font-demi text-base text-lettre">{titre}</Text>
        <Text className={`font-demi text-sm ${classeEtat(demande.etat)}`}>{tx.etats[demande.etat] || demande.etat}</Text>
      </View>
      <Text className="mt-1 font-texte text-sm text-lettre-attenuee">{dateCourte(demande.cree_le, langue)}</Text>
    </Appui>
  );
}

export default function ListeEnseignant() {
  const router = useRouter();
  const { i18n, t } = useTranslation();
  const { width, fontScale } = useWindowDimensions();
  const tx = textesDemandes(i18n.language);
  const te = textesEnseignant(i18n.language);
  const { empile } = dispositionDemande(width, fontScale);
  const coupe = reseauCoupe(useNetworkState());
  const [liste, setListe] = useState([]);
  const [ouvert, setOuvert] = useState(true);
  const [etat, setEtat] = useState({ chargement: true, horsLigne: false, erreur: false, heure: '' });

  const charger = useCallback((estActif = () => true) => {
    return Promise.all([listerDemandes(), lireCatalogueEnseignant()]).then(
      ([reponse, catalogue]) => {
        if (!estActif()) return;
        const demandes = cacheListeEnseignant(demandesDe(reponse));
        setListe(demandes);
        setOuvert(depotOuvert(catalogue));
        ecrireCache(CLE_LISTE_ENSEIGNANT, demandes);
        setEtat({ chargement: false, horsLigne: false, erreur: false, heure: '' });
      },
      async (erreur) => {
        const horsLigne = coupe || classerLecture(erreur) === 'horsLigne';
        const cache = horsLigne ? await lireCache(CLE_LISTE_ENSEIGNANT) : null;
        if (!estActif()) return;
        setListe(Array.isArray(cache?.donnees) ? cache.donnees : []);
        setEtat({
          chargement: false, horsLigne, erreur: !horsLigne, copie: Array.isArray(cache?.donnees),
          heure: heureCourte(cache?.le, i18n.language),
        });
      }
    );
  }, [coupe, i18n.language]);

  useFocusEffect(useCallback(() => {
    let actif = true;
    charger(() => actif);
    return () => { actif = false; };
  }, [charger]));

  const raison = coupe || etat.horsLigne ? tx.creerHorsLigne : !ouvert ? te.creationFermee : '';
  const demander = () => { if (!raison) router.push('/documents/demander'); };
  const rang = rangerDemandes(liste);
  const vide = !etat.chargement && liste.length === 0 && !etat.erreur && (!etat.horsLigne || etat.copie);

  return (
    <Ecran titre={te.titre} espaces={false} retour={<BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => revenirVersApplications(router)} />}>
      <ScrollView contentContainerStyle={{ paddingBottom: 16 }}>
        {etat.horsLigne ? <EtatLecture etat="horsLigne" phrase={etat.copie ? (etat.heure ? tx.copieA(etat.heure) : tx.copie) : undefined} libelleReessayer={t('app.tableau.reessayer')} onReessayer={() => charger()} /> : null}
        {etat.chargement ? <EtatLecture etat="chargement" libelleChargement={t('app.commun.chargement')} /> : null}
        {etat.erreur ? <EtatLecture etat="echec" phrase={tx.erreur} libelleReessayer={t('app.tableau.reessayer')} onReessayer={() => charger()} /> : null}
        {!ouvert && !etat.chargement ? <Text className="px-4 pt-4 font-texte text-base text-lettre">{te.creationFermee}</Text> : null}
        {vide ? <EtatLecture etat="vide" phrase={te.vide} /> : null}
        {[rang.cours, rang.prets, rang.terminees].map((groupe, i) => groupe.length ? (
          <View key={i} className="gap-3">
            <Text className="px-4 pt-4 font-demi text-base text-lettre" accessibilityRole="header">{[tx.cours, tx.prets, tx.terminees][i]}</Text>
            {groupe.map((demande) => (
              <Carte key={demande.id} demande={demande} tx={tx} langue={i18n.language} empile={empile} onPress={() => router.push(`/demandes/${demande.id}`)} />
            ))}
          </View>
        ) : null)}
        {vide ? <BoutonEnvoi titre={te.demander} onPress={demander} raison={raison} classe="px-4 pt-2" /> : null}
      </ScrollView>
      {vide ? null : <PiedAction libelle={te.demander} onPress={demander} raison={raison} />}
    </Ecran>
  );
}
