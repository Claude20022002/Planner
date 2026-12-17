// Rôle : suivi d'une demande. Frise, motif si elle bloque ou si elle est refusée, retrait seulement tant que c'est permis.
import { useEffect, useState } from 'react';
import { ScrollView, Text, View, useWindowDimensions } from 'react-native';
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
  classeEtat, cleDemande, cleErreur, dispositionDemande, idDemande, motifDe, octetsDocument, reseauCoupe, retraitPermis, textesDemandes,
} from '../../documents/demandes';
import { lireDemande, lireDocumentDelivre, retirerDemande } from '../../documents/demandesApi';
import Appui from '../../ui/Appui';
import ErreurAnnoncee from '../../ui/ErreurAnnoncee';
import confirmer from '../../ui/confirmer';
import BoutonEntete from '../../ui/BoutonEntete';
import EtatLecture, { classerLecture } from '../../ui/EtatLecture';

function Frise({ etapes, tx, langue }) {
  return (
    <View className="mx-4 mt-4">
      {(etapes || []).map((etape, index) => {
        const motif = motifDe(langue, etape.etat, etape);
        return (
          <View key={`${etape.le || index}-${etape.etat}`} className="border-filet pb-4 ps-4" style={{ borderStartWidth: 1 }}>
            <Text className="font-texte text-sm text-lettre-attenuee">{dateCourte(etape.le, langue)}</Text>
            <Text className={`font-demi text-base ${classeEtat(etape.etat)}`}>{tx.etats[etape.etat] || etape.etat}</Text>
            {motif?.libelle ? <Text className="font-texte text-base text-lettre">{motif.libelle}</Text> : null}
            {motif?.texte ? <Text className="font-texte text-base leading-6 text-lettre">{motif.texte}</Text> : null}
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

export default function Suivi() {
  const router = useRouter();
  const { id: brut } = useLocalSearchParams();
  const id = idDemande(brut);
  const { i18n, t } = useTranslation();
  const { width, fontScale } = useWindowDimensions();
  const margeBas = useSafeAreaInsets().bottom + 16;
  const tx = textesDemandes(i18n.language);
  const { empile } = dispositionDemande(width, fontScale);
  const [demande, setDemande] = useState(null);
  const [document, setDocument] = useState(null);
  const [etat, setEtat] = useState({ chargement: Boolean(id), horsLigne: false, erreur: false, introuvable: !id, heure: '' });
  const [essai, setEssai] = useState(0);
  const [ouvert, setOuvert] = useState(false);
  const [coupe, setCoupe] = useState(false);
  const [retrait, setRetrait] = useState('');

  useEffect(() => {
    let vivant = true;
    if (!id) return undefined;
    Network.getNetworkStateAsync().then((reseau) => { if (vivant) setCoupe(reseauCoupe(reseau)); }).catch(() => {});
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
        ecrireCache(cleDemande(id), { demande: lue, document: pret });
        setEtat({ chargement: false, horsLigne: false, erreur: false, introuvable: false, heure: '' });
      },
      async (erreur) => {
        if (!vivant) return;
        const cache = await lireCache(cleDemande(id));
        if (!vivant) return;
        const copie = cache?.donnees;
        const classe = classerLecture(erreur);
        setDemande(copie?.demande ?? null);
        setDocument(copie?.document ?? null);
        setEtat({
          chargement: false,
          horsLigne: Boolean(copie?.demande) || (!copie?.demande && classe === 'horsLigne'),
          erreur: !copie?.demande && classe === 'echec',
          introuvable: !copie?.demande && classe === 'introuvable',
          heure: copie?.demande ? heureCourte(cache?.le, i18n.language) : '',
        });
      }
    );
    return () => { vivant = false; };
  }, [id, i18n.language, essai]);

  const retirer = async () => {
    if (!retraitPermis(demande?.etat) || coupe) return;
    setRetrait('');
    try {
      const reseau = await Network.getNetworkStateAsync();
      if (reseauCoupe(reseau)) {
        setCoupe(true);
        return;
      }
      const suivante = await retirerDemande(id);
      setDemande(suivante);
      ecrireCache(cleDemande(id), { demande: suivante, document });
    } catch (erreur) {
      setRetrait(tx[cleErreur(erreur)] || tx.erreur);
    }
  };

  // Le retrait est définitif côté serveur : on le confirme, et la question nomme la demande (RI-07)
  const demanderRetrait = () => confirmer({
    titre: tx.retirerQuoi(demande?.modele?.titre || tx.suivi),
    message: tx.retirerSuite,
    annuler: t('app.commun.annuler'),
    action: tx.retirer,
    surAction: retirer,
  });

  const motif = motifDe(i18n.language, demande?.etat, demande);
  const peutRetirer = retraitPermis(demande?.etat);

  return (
    <Ecran titre={demande?.modele?.titre || tx.suivi} espaces={false} retour={<BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => router.back()} />}>
      <ScrollView contentContainerStyle={{ paddingBottom: margeBas }}>
        {etat.chargement ? <EtatLecture etat="chargement" nombreSquelette={2} libelleChargement={t('app.commun.chargement')} /> : null}
        {etat.horsLigne ? (
          <EtatLecture etat="horsLigne" phrase={etat.heure ? tx.copieA(etat.heure) : tx.copie} heure={etat.heure || undefined} libelleReessayer={t('app.tableau.reessayer')} onReessayer={() => setEssai((n) => n + 1)} />
        ) : null}
        {etat.introuvable ? <EtatLecture etat="introuvable" phrase={tx.introuvable} /> : null}
        {etat.erreur ? <EtatLecture etat="echec" phrase={tx.erreur} libelleReessayer={t('app.tableau.reessayer')} onReessayer={() => setEssai((n) => n + 1)} /> : null}
        {demande ? <Frise etapes={demande.etapes} tx={tx} langue={i18n.language} /> : null}
        {demande?.etat === 'bloquee' && motif?.texte ? (
          <View className="mx-4 gap-1 rounded-petit bg-cellule px-4 py-3">
            <Text className="font-demi text-base text-lettre">{tx.aFaire}</Text>
            <Text className="font-texte text-base leading-6 text-lettre">{motif.texte}</Text>
          </View>
        ) : null}
        {document ? <DocumentPret document={document} tx={tx} langue={i18n.language} ouvert={ouvert} onOuvrir={() => setOuvert(true)} empile={empile} /> : null}
        {demande?.etat === 'prete' && demande.id_document && !document && !etat.chargement ? <Message>{tx.documentAbsent}</Message> : null}
        {peutRetirer ? (
          <View className="gap-2 px-4 pt-4">
            <Appui
              onPress={demanderRetrait}
              disabled={coupe}
              accessibilityRole="button"
              accessibilityState={{ disabled: coupe }}
              className="min-h-12 items-center justify-center rounded-pilule bg-cellule px-4"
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
