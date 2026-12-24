// Rôle : Mes documents. Documents prêts, puis demandes en cours, puis terminées, avec l’étape en pastilles (A5).
import { useCallback, useState } from 'react';
import { ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useNetworkState } from 'expo-network';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import Ecran from '../../board/Ecran';
import { ecrireCache, lireCache } from '../../cache';
import { dateCourte, heureCourte } from '../../etudes/format';
import {
  CLE_LISTE, classeEtat, demandesDe, dispositionDemande, motifDe, rangerDemandes, reseauCoupe, textesDemandes, titreDemande,
} from '../../documents/demandes';
import { listerDemandes } from '../../documents/demandesApi';
import Appui from '../../ui/Appui';
import FriseDemande from '../../ui/FriseDemande';
import { etapeDite, pastillesDe } from '../../ui/etapesDemande';
import { revenirVersApplications } from '../../navigation/applications';
import BoutonEntete from '../../ui/BoutonEntete';
import EtatLecture, { classerLecture } from '../../ui/EtatLecture';
import PiedAction from '../../ui/PiedAction';
import BoutonEnvoi from '../../formulaire/BoutonEnvoi';
import { roleDuCompte } from '../../api/donnees';
import ListeEnseignant from './listeEnseignant';

function Carte({ demande, tx, langue, empile, onPress }) {
  const motif = motifDe(langue, demande.etat, demande);
  const titre = titreDemande(demande, langue, tx.titre);
  const pastilles = pastillesDe(demande.etat);
  const dite = etapeDite(langue, demande.etat);
  const nom = [titre, dite, motif ? [motif.libelle, motif.texte].filter(Boolean).join(', ') : ''].filter(Boolean).join('. ');
  const etatMontre = pastilles.length
    ? <FriseDemande etat={demande.etat} tx={tx} langue={langue} />
    : <Text className={`font-demi text-sm ${classeEtat(demande.etat)}`}>{tx.etats[demande.etat] || demande.etat}</Text>;
  return (
    <Appui onPress={onPress} accessibilityRole="button" accessibilityLabel={nom} className="mx-4 rounded-petit bg-cellule px-4 py-3">
      <View className={empile ? 'gap-1' : 'flex-row items-center gap-3'}>
        <Text className="flex-1 font-demi text-base text-lettre">{titre}</Text>
        {etatMontre}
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

function MesDocumentsEtudiant() {
  const router = useRouter();
  const { i18n, t } = useTranslation();
  const { width, fontScale } = useWindowDimensions();
  const tx = textesDemandes(i18n.language);
  const { empile } = dispositionDemande(width, fontScale);
  const coupe = reseauCoupe(useNetworkState());
  const [liste, setListe] = useState([]);
  const [etat, setEtat] = useState({ chargement: true, horsLigne: false, erreur: false, heure: '' });

  const charger = useCallback((estActif = () => true) => {
    return listerDemandes().then(
      (reponse) => {
        if (!estActif()) return;
        const demandes = demandesDe(reponse);
        setListe(demandes);
        ecrireCache(CLE_LISTE, demandes);
        setEtat({ chargement: false, horsLigne: false, erreur: false, heure: '' });
      },
      async (erreur) => {
        const horsLigne = coupe || classerLecture(erreur) === 'horsLigne';
        const cache = horsLigne ? await lireCache(CLE_LISTE) : null;
        if (!estActif()) return;
        const demandes = Array.isArray(cache?.donnees) ? cache.donnees : [];
        setListe(demandes);
        setEtat({
          chargement: false,
          horsLigne,
          erreur: !horsLigne,
          copie: Array.isArray(cache?.donnees),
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

  const raison = coupe || etat.horsLigne ? tx.creerHorsLigne : '';
  const demander = () => { if (!raison) router.push('/documents/demander'); };
  const rang = rangerDemandes(liste);
  const vide = !etat.chargement && liste.length === 0 && !etat.erreur && (!etat.horsLigne || etat.copie);
  const reessayer = () => charger();

  return (
    <Ecran titre={tx.titre} espaces={false} retour={<BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => revenirVersApplications(router)} />}>
      <ScrollView contentContainerStyle={{ paddingBottom: 16 }}>
        {etat.horsLigne ? (
          <EtatLecture etat="horsLigne" phrase={etat.copie ? (etat.heure ? tx.copieA(etat.heure) : tx.copie) : undefined} libelleReessayer={t('app.tableau.reessayer')} onReessayer={reessayer} />
        ) : null}
        {etat.chargement ? <EtatLecture etat="chargement" libelleChargement={t('app.commun.chargement')} /> : null}
        {etat.erreur ? <EtatLecture etat="echec" phrase={tx.erreur} libelleReessayer={t('app.tableau.reessayer')} onReessayer={reessayer} /> : null}
        {vide ? <EtatLecture etat="vide" phrase={tx.vide} /> : null}
        <Rubrique titre={tx.prets} demandes={rang.prets} tx={tx} langue={i18n.language} empile={empile} onOuvrir={(id) => router.push(`/demandes/${id}`)} />
        <Rubrique titre={tx.cours} demandes={rang.cours} tx={tx} langue={i18n.language} empile={empile} onOuvrir={(id) => router.push(`/demandes/${id}`)} />
        <Rubrique titre={tx.terminees} demandes={rang.terminees} tx={tx} langue={i18n.language} empile={empile} onOuvrir={(id) => router.push(`/demandes/${id}`)} />
        {vide ? <BoutonEnvoi titre={tx.demander} onPress={demander} raison={raison} classe="px-4 pt-2" /> : null}
      </ScrollView>
      {vide ? null : <PiedAction libelle={tx.demander} onPress={demander} raison={raison} />}
    </Ecran>
  );
}

export default function MesDocuments() {
  return roleDuCompte?.() === 'enseignant' ? <ListeEnseignant /> : <MesDocumentsEtudiant />;
}
