// Rôle : suivi d'une demande. Frise, motif si elle bloque ou si elle est refusée, retrait seulement tant que c'est permis.
import { useEffect, useRef, useState } from 'react';
import { Linking, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Network from 'expo-network';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import Ecran, { Message } from '../../board/Ecran';
import { ecrireCache, lireCache } from '../../cache';
import { formatTaille } from '../../documents/fichiers';
import { dateCourte, heureCourte } from '../../etudes/format';
import {
  classeEtat, cleDemande, cleErreur, dispositionDemande, idDemande, motifDe, octetsDocument, reseauCoupe, retraitPermis, textesDemandes, titreDemande,
} from '../../documents/demandes';
import { lireDemande, lireDocumentDelivre, retirerDemande, telechargerPdfDemande } from '../../documents/demandesApi';
import { roleDuCompte } from '../../api/donnees';
import { origine } from '../../config';
import {
  adresseImpression, cacheDossierEnseignant, cleDemandeEnseignant, documentRevoque, textesEnseignant, titreDemandeEnseignant,
} from '../../documents/demandesEnseignant';
import BoutonEnvoi from '../../formulaire/BoutonEnvoi';
import Appui from '../../ui/Appui';
import ErreurAnnoncee from '../../ui/ErreurAnnoncee';
import EnvoiReussi from '../../ui/EnvoiReussi';
import confirmer from '../../ui/confirmer';
import { useMessageLaisse } from '../../ui/messageLaisse';
import BoutonEntete from '../../ui/BoutonEntete';
import EtatLecture, { classerLecture } from '../../ui/EtatLecture';

function Frise({ etapes, tx, langue, texteAction }) {
  return (
    <View className="mx-4 mt-4">
      {(etapes || []).map((etape, index) => {
        const motif = motifDe(langue, etape.etat, etape);
        return (
          <View key={`${etape.le || index}-${etape.etat}`} className="border-filet pb-4 ps-4" style={{ borderStartWidth: 1 }}>
            <Text className="font-texte text-sm text-lettre-attenuee">{dateCourte(etape.le, langue)}</Text>
            <Text className={`font-demi text-base ${classeEtat(etape.etat)}`}>{tx.etats[etape.etat] || etape.etat}</Text>
            {motif?.libelle ? <Text className="font-texte text-base text-lettre">{motif.libelle}</Text> : null}
            {motif?.texte && !(index === etapes.length - 1 && motif.texte === texteAction)
              ? <Text className="font-texte text-base leading-6 text-lettre">{motif.texte}</Text> : null}
          </View>
        );
      })}
    </View>
  );
}

function DocumentPret({ document, tx, langue, ouvert, onOuvrir, empile }) {
  const octets = octetsDocument(document);
  const texte = String(document?.texte ?? '').trim();
  return (
    <View className={`mx-4 mt-2 rounded-petit bg-cellule px-4 py-3 ${empile ? 'gap-3' : 'gap-2'}`}>
      <Text className="font-demi text-base text-lettre">{document?.titre}</Text>
      {document?.delivre_le ? <Text className="font-texte text-sm text-lettre-attenuee">{tx.delivre(dateCourte(document.delivre_le, langue))}</Text> : null}
      {document?.code ? <Text className="font-texte text-base text-lettre">{tx.code} {document.code}</Text> : null}
      {octets ? <Text className="font-texte text-base text-lettre">{formatTaille(octets)}</Text> : null}
      {texte && !ouvert ? (
        <Appui onPress={onOuvrir} accessibilityRole="button" className="min-h-12 items-center justify-center">
          <Text className="font-demi text-base text-accent">{tx.ouvrir}</Text>
        </Appui>
      ) : null}
      {ouvert ? <Text className="font-texte text-base leading-6 text-lettre">{texte}</Text> : null}
    </View>
  );
}

function Remise({ demande, tx, langue, coupe, progression, erreur, onTelecharger, onAnnuler, t }) {
  if (demande?.etat !== 'prete') return null;
  const message = tx.delivrance[demande.mode_delivrance];
  if (!message) return null;
  const fichier = demande.mode_delivrance === 'fichier' ? demande.fichier : null;
  const octets = octetsDocument(fichier);
  return (
    <View className="mx-4 mt-2 gap-2 rounded-petit bg-cellule px-4 py-3">
      <Text className="font-texte text-base text-lettre">{message}</Text>
      {demande.pret_guichet_le ? <Text className="font-texte text-sm text-lettre-attenuee">{tx.disponibleDepuis(dateCourte(demande.pret_guichet_le, langue))}</Text> : null}
      {fichier?.nom ? <Text className="font-demi text-base text-lettre">{fichier.nom}</Text> : null}
      {octets ? <Text className="font-texte text-sm text-lettre-attenuee">{formatTaille(octets)}</Text> : null}
      {progression !== null ? (
        <>
          <Text accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: progression }} className="font-texte text-base text-lettre">
            {t('app.document.telechargement', { pourcent: progression })}
          </Text>
          <Appui onPress={onAnnuler} accessibilityRole="button" className="min-h-12 justify-center">
            <Text className="font-demi text-base text-accent">{t('app.commun.annuler')}</Text>
          </Appui>
        </>
      ) : octets ? <BoutonEnvoi titre={tx.telecharger} onPress={onTelecharger} raison={coupe ? tx.telechargerHorsLigne : ''} /> : null}
      {demande.mode_delivrance === 'fichier' && !octets ? <ErreurAnnoncee>{tx.documentAbsent}</ErreurAnnoncee> : null}
      <ErreurAnnoncee>{erreur}</ErreurAnnoncee>
    </View>
  );
}

export default function Suivi() {
  const { id: brut } = useLocalSearchParams();
  const id = idDemande(brut);
  return <SuiviDemande key={id} id={id} />;
}

function SuiviDemande({ id }) {
  const router = useRouter();
  const { i18n, t } = useTranslation();
  const { width, fontScale } = useWindowDimensions();
  const margeBas = useSafeAreaInsets().bottom + 16;
  const tx = textesDemandes(i18n.language);
  const { empile } = dispositionDemande(width, fontScale);
  const message = useMessageLaisse('demande');
  const [demande, setDemande] = useState(null);
  const [document, setDocument] = useState(null);
  const [etat, setEtat] = useState({ chargement: Boolean(id), horsLigne: false, erreur: false, introuvable: !id, heure: '' });
  const [essai, setEssai] = useState(0);
  const [ouvert, setOuvert] = useState(false);
  const reseau = Network.useNetworkState();
  const horsReseau = reseauCoupe(reseau);
  const [reseauRefuse, setReseauRefuse] = useState(null);
  const coupe = horsReseau || etat.horsLigne || reseauRefuse === reseau;
  const [retrait, setRetrait] = useState('');
  const [progression, setProgression] = useState(null);
  const [erreurPdf, setErreurPdf] = useState('');
  const transfert = useRef(null);

  useEffect(() => () => {
    transfert.current?.cours?.interrompre();
    transfert.current = null;
  }, [id]);

  useEffect(() => {
    let vivant = true;
    if (!id) return undefined;
    lireDemande(id).then(
      async (lue) => {
        if (!vivant) return;
        let pret = null;
        if (lue?.etat === 'prete' && lue.id_document) {
          try { pret = await lireDocumentDelivre(lue.id_document); } catch { pret = null; }
        }
        if (!vivant) return;
        setDemande(lue);
        setDocument(pret);
        if (roleDuCompte?.() === 'enseignant') ecrireCache(cleDemandeEnseignant(id), { demande: cacheDossierEnseignant(lue) });
        else ecrireCache(cleDemande(id), { demande: lue, document: pret });
        setEtat({ chargement: false, horsLigne: false, erreur: false, introuvable: false, heure: '' });
      },
      async (erreur) => {
        if (!vivant) return;
        const classe = classerLecture(erreur);
        const cache = classe === 'horsLigne'
          ? await lireCache(roleDuCompte?.() === 'enseignant' ? cleDemandeEnseignant(id) : cleDemande(id))
          : null;
        if (!vivant) return;
        const copie = cache?.donnees;
        setDemande(copie?.demande ?? null);
        setDocument(roleDuCompte?.() === 'enseignant' ? null : (copie?.document ?? null));
        setEtat({
          chargement: false,
          horsLigne: classe === 'horsLigne',
          erreur: !copie?.demande && classe === 'echec',
          introuvable: !copie?.demande && classe === 'introuvable',
          heure: copie?.demande ? heureCourte(cache?.le, i18n.language) : '',
        });
      }
    );
    return () => { vivant = false; };
  }, [id, i18n.language, essai, horsReseau]);

  const telecharger = async () => {
    if (coupe || transfert.current) return;
    const essaiPdf = { cours: null };
    transfert.current = essaiPdf;
    setErreurPdf('');
    try {
      const courant = await Network.getNetworkStateAsync();
      if (transfert.current !== essaiPdf) return;
      if (reseauCoupe(courant)) {
        setReseauRefuse(reseau);
        return;
      }
      setProgression(0);
      essaiPdf.cours = telechargerPdfDemande(demande, (fraction) => {
        if (transfert.current === essaiPdf) setProgression(Math.round(fraction * 100));
      });
      const fichier = await essaiPdf.cours.promesse;
      if (transfert.current !== essaiPdf) return;
      router.push({ pathname: '/apercu', params: { source: 'local', uri: fichier.uri, nom: demande.fichier.nom, mime: 'application/pdf' } });
    } catch (erreur) {
      if (transfert.current === essaiPdf && erreur.message !== 'annulé') {
        const cle = erreur.message === 'taille' || /^statut 4\d\d$/.test(erreur.message) ? 'erreur' : 'coupure';
        setErreurPdf(t(`app.document.${cle}`));
      }
    } finally {
      if (transfert.current === essaiPdf) {
        transfert.current = null;
        setProgression(null);
      }
    }
  };

  const retirer = async () => {
    if (!retraitPermis(demande?.etat) || coupe) return;
    setRetrait('');
    try {
      const courant = await Network.getNetworkStateAsync();
      if (reseauCoupe(courant)) {
        setReseauRefuse(reseau);
        return;
      }
      const suivante = await retirerDemande(id);
      setDemande(suivante);
      if (roleDuCompte?.() === 'enseignant') ecrireCache(cleDemandeEnseignant(id), { demande: cacheDossierEnseignant(suivante) });
      else ecrireCache(cleDemande(id), { demande: suivante, document });
    } catch (erreur) {
      setRetrait(tx[cleErreur(erreur)] || tx.erreur);
    }
  };

  // Le retrait est définitif côté serveur : on le confirme, et la question nomme la demande (RI-07)
  const enseignant = roleDuCompte?.() === 'enseignant';
  const te = textesEnseignant(i18n.language);
  const titre = enseignant ? titreDemandeEnseignant(demande, i18n.language, tx.suivi) : titreDemande(demande, i18n.language, tx.suivi);
  const demanderRetrait = () => confirmer({
    titre: tx.retirerQuoi(titre),
    message: tx.retirerSuite,
    annuler: t('app.commun.annuler'),
    action: tx.retirer,
    surAction: retirer,
  });

  const motif = motifDe(i18n.language, demande?.etat, demande);
  const peutRetirer = retraitPermis(demande?.etat);
  const texteAction = demande?.etat === 'bloquee' ? motif?.texte : '';

  return (
    <Ecran titre={titre} espaces={false} retour={<BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => router.back()} />}>
      <ScrollView contentContainerStyle={{ paddingBottom: margeBas }}>
        <EnvoiReussi classe="p-4">{message}</EnvoiReussi>
        {etat.chargement ? <EtatLecture etat="chargement" nombreSquelette={2} libelleChargement={t('app.commun.chargement')} /> : null}
        {etat.horsLigne ? (
          <EtatLecture etat="horsLigne" phrase={etat.heure ? tx.copieA(etat.heure) : tx.copie} libelleReessayer={t('app.tableau.reessayer')} onReessayer={() => setEssai((n) => n + 1)} />
        ) : null}
        {etat.introuvable ? <EtatLecture etat="introuvable" phrase={tx.introuvable} /> : null}
        {etat.erreur ? <EtatLecture etat="echec" phrase={tx.erreur} libelleReessayer={t('app.tableau.reessayer')} onReessayer={() => setEssai((n) => n + 1)} /> : null}
        {demande ? <Frise etapes={demande.etapes} tx={tx} langue={i18n.language} texteAction={texteAction} /> : null}
        {texteAction ? (
          <View className="mx-4 gap-1 rounded-petit bg-cellule px-4 py-3">
            <Text className="font-demi text-base text-lettre">{tx.aFaire}</Text>
            <Text className="font-texte text-base leading-6 text-lettre">{texteAction}</Text>
          </View>
        ) : null}
        {document ? <DocumentPret document={document} tx={tx} langue={i18n.language} ouvert={ouvert} onOuvrir={() => setOuvert(true)} empile={empile} /> : null}
        {enseignant && documentRevoque(demande) ? <Message>{te.revoque}</Message> : null}
        {enseignant && demande?.id_document && !documentRevoque(demande) && !documentRevoque(document) ? (
          <View className="mx-4 mt-2">
            <BoutonEnvoi titre={te.imprimer} raison={coupe ? te.imprimerHorsLigne : ''} onPress={() => {
              const adresse = adresseImpression(origine(), demande.id_document);
              if (adresse) Linking.openURL(adresse).catch(() => {});
            }} />
          </View>
        ) : null}
        <Remise demande={demande} tx={tx} langue={i18n.language} coupe={coupe} progression={progression} erreur={erreurPdf}
          onTelecharger={telecharger} onAnnuler={() => transfert.current?.cours?.annuler()} t={t} />
        {demande?.etat === 'prete' && demande.id_document && !document && !etat.chargement ? <Message>{tx.documentAbsent}</Message> : null}
        {peutRetirer ? (
          <View className="gap-2 px-4 pt-4">
            <Appui
              onPress={demanderRetrait}
              disabled={coupe}
              accessibilityRole="button"
              accessibilityState={{ disabled: coupe }}
              className="min-h-12 items-center justify-center rounded-petit bg-cellule px-4"
            >
              <Text className={`font-demi text-base ${coupe ? 'text-lettre-attenuee' : 'text-annule'}`}>{tx.retirer}</Text>
            </Appui>
            {coupe ? <Text className="font-texte text-base leading-6 text-lettre">{tx.retraitHorsLigne}</Text> : null}
            <ErreurAnnoncee>{retrait}</ErreurAnnoncee>
          </View>
        ) : null}
      </ScrollView>
    </Ecran>
  );
}
