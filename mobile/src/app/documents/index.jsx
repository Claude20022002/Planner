// Rôle : Mes documents. Demandes en cours, documents prêts, puis le bouton pour en demander un, fixe en bas (en tête quand la liste est vide).
import { useCallback, useState } from 'react';
import { ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import Ecran from '../../board/Ecran';
import { ecrireCache, lireCache } from '../../cache';
import { dateCourte, heureCourte } from '../../etudes/format';
import {
  CLE_LISTE, classeEtat, demandesDe, dispositionDemande, motifDe, rangerDemandes, textesDemandes,
} from '../../documents/demandes';
import { listerDemandes } from '../../documents/demandesApi';
import Appui from '../../ui/Appui';
import { revenirVersApplications } from '../../navigation/applications';
import BoutonEntete from '../../ui/BoutonEntete';
import EtatLecture from '../../ui/EtatLecture';
import PiedAction from '../../ui/PiedAction';
import BoutonEnvoi from '../../formulaire/BoutonEnvoi';

function Carte({ demande, tx, langue, empile, onPress }) {
  const motif = motifDe(langue, demande.etat, demande);
  const titre = demande.modele?.titre || tx.titre;
  const pastille = (
    <Text className={`font-demi text-sm ${classeEtat(demande.etat)}`}>{tx.etats[demande.etat] || demande.etat}</Text>
  );
  return (
    <Appui onPress={onPress} accessibilityRole="button" accessibilityLabel={`${titre}. ${tx.etats[demande.etat] || ''}`} className="mx-4 rounded-petit bg-cellule px-4 py-3">
      <View className={empile ? 'gap-1' : 'flex-row items-center gap-3'}>
        <Text className="flex-1 font-demi text-base text-lettre">{titre}</Text>
        {pastille}
      </View>
      <Text className="mt-1 font-texte text-sm text-lettre-attenuee">{dateCourte(demande.cree_le, langue)}</Text>
      {motif ? <Text className="mt-1 font-texte text-sm text-lettre">{[motif.libelle, motif.texte].filter(Boolean).join(', ')}</Text> : null}
    </Appui>
  );
}

function Rubrique({ titre, demandes, tx, langue, empile, onOuvrir }) {
  if (!demandes.length) return null;
  return (
    <View className="gap-3">
      <Text className="px-4 pt-4 font-demi text-base text-lettre" accessibilityRole="header">{titre}</Text>
      {demandes.map((demande) => (
        <Carte key={demande.id} demande={demande} tx={tx} langue={langue} empile={empile} onPress={() => onOuvrir(demande.id)} />
      ))}
    </View>
  );
}

export default function MesDocuments() {
  const router = useRouter();
  const { i18n, t } = useTranslation();
  const { width, fontScale } = useWindowDimensions();
  const tx = textesDemandes(i18n.language);
  const { empile } = dispositionDemande(width, fontScale);
  const [liste, setListe] = useState([]);
  const [etat, setEtat] = useState({ chargement: true, horsLigne: false, erreur: false, heure: '' });

  const charger = useCallback(() => {
    listerDemandes().then(
      (reponse) => {
        const demandes = demandesDe(reponse);
        setListe(demandes);
        ecrireCache(CLE_LISTE, demandes);
        setEtat({ chargement: false, horsLigne: false, erreur: false, heure: '' });
      },
      async () => {
        const cache = await lireCache(CLE_LISTE);
        const demandes = Array.isArray(cache?.donnees) ? cache.donnees : [];
        setListe(demandes);
        setEtat({
          chargement: false,
          horsLigne: demandes.length > 0,
          erreur: demandes.length === 0,
          heure: heureCourte(cache?.le, i18n.language),
        });
      }
    );
  }, [i18n.language]);

  useFocusEffect(useCallback(() => { charger(); }, [charger]));

  const demander = () => router.push('/documents/demander');
  const rang = rangerDemandes(liste);
  const vide = !etat.chargement && liste.length === 0 && !etat.erreur;

  return (
    <Ecran titre={tx.titre} espaces={false} retour={<BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => revenirVersApplications(router)} />}>
      <ScrollView contentContainerStyle={{ paddingBottom: 16 }}>
        {etat.horsLigne ? (
          <EtatLecture etat="horsLigne" phrase={etat.heure ? tx.copieA(etat.heure) : tx.copie} heure={etat.heure || undefined} libelleReessayer={t('app.tableau.reessayer')} onReessayer={charger} />
        ) : null}
        {etat.chargement ? <EtatLecture etat="chargement" libelleChargement={t('app.commun.chargement')} /> : null}
        {etat.erreur ? <EtatLecture etat="echec" phrase={tx.erreur} libelleReessayer={t('app.tableau.reessayer')} onReessayer={charger} /> : null}
        {vide ? <EtatLecture etat="vide" phrase={tx.vide} /> : null}
        <Rubrique titre={tx.cours} demandes={rang.cours} tx={tx} langue={i18n.language} empile={empile} onOuvrir={(id) => router.push(`/demandes/${id}`)} />
        <Rubrique titre={tx.prets} demandes={rang.prets} tx={tx} langue={i18n.language} empile={empile} onOuvrir={(id) => router.push(`/demandes/${id}`)} />
        <Rubrique titre={tx.terminees} demandes={rang.terminees} tx={tx} langue={i18n.language} empile={empile} onOuvrir={(id) => router.push(`/demandes/${id}`)} />
        {vide ? <BoutonEnvoi titre={tx.demander} onPress={demander} classe="px-4 pt-2" /> : null}
      </ScrollView>
      {vide ? null : <PiedAction libelle={tx.demander} onPress={demander} />}
    </Ecran>
  );
}
