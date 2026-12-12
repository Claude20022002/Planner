// Rôle : une annonce, texte complet, affiche (image jointe) montrée en entier ou pièce jointe PDF. L'accusé de lecture part à l'ouverture.
import { useEffect, useState } from 'react';
import { Image, ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Paperclip from 'lucide-react-native/icons/paperclip';
import X from 'lucide-react-native/icons/x';
import Ecran from '../../board/Ecran';
import { chargerAnnonce, marquerAnnonceLue } from '../../api/donnees';
import { entetesAuthentifies } from '../../api/client';
import { apiPlanner } from '../../config';
import Appui from '../../ui/Appui';
import BoutonEntete from '../../ui/BoutonEntete';
import Icone from '../../ui/Icone';
import { classerLecture } from '../../ui/EtatLecture';
import EtatLecture from '../../ui/EtatLecture';
/** Une image jointe est l'affiche de l'annonce : montrée en entier sous le texte, sans passer par le site */
const estAffiche = (piece) => typeof piece?.type === 'string' && piece.type.startsWith('image/');

function Affiche({ id, nom }) {
  const [ratio, setRatio] = useState(3 / 4);
  const [echec, setEchec] = useState(false);
  if (echec) return null;
  return (
    <Image
      source={{ uri: `${apiPlanner()}/annonces/${encodeURIComponent(id)}/piece-jointe`, headers: entetesAuthentifies() }}
      onLoad={(e) => {
        const { width, height } = e.nativeEvent.source ?? {};
        if (width && height) setRatio(width / height);
      }}
      onError={() => setEchec(true)}
      resizeMode="contain"
      accessible
      accessibilityRole="image"
      accessibilityLabel={nom}
      className="mt-2 w-full rounded-petit bg-cellule"
      style={{ aspectRatio: ratio }}
    />
  );
}

export default function Annonce() {
  const { id } = useLocalSearchParams();
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const margeBas = useSafeAreaInsets().bottom;
  const [annonce, setAnnonce] = useState(null);
  const [cause, setCause] = useState(null);
  const [essai, setEssai] = useState(0);

  useEffect(() => {
    let actif = true;
    setCause(null);
    chargerAnnonce(id)
      .then((a) => {
        if (!actif) return;
        setAnnonce(a);
        if (!a.lu_le && !a.est_auteur) marquerAnnonceLue(id).catch(() => {});
      })
      .catch((erreur) => actif && setCause(classerLecture(erreur)));
    return () => {
      actif = false;
    };
  }, [id, essai]);

  const retour = (
    <BoutonEntete icone={X} libelle={t('app.commun.fermer')} onPress={() => (router.canGoBack() ? router.back() : router.replace('/alertes'))} />
  );
  const date = annonce ? new Date(annonce.date).toLocaleString(i18n.language === 'en' ? 'en-GB' : 'fr-FR', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';
  const meta = annonce ? [annonce.auteur ? `${annonce.auteur.prenom} ${annonce.auteur.nom}` : null, annonce.cible, date].filter(Boolean) : [];

  return (
    <Ecran titre={t('app.annonces.titre')} retour={retour} espaces={false}>
      {cause === 'introuvable' ? <EtatLecture etat="introuvable" phrase={t('app.annonces.introuvable')} /> : null}
      {cause === 'horsLigne' ? <EtatLecture etat="horsLigne" phrase={t('app.annonces.horsLigne')} libelleReessayer={t('app.tableau.reessayer')} onReessayer={() => setEssai((n) => n + 1)} /> : null}
      {cause === 'echec' ? <EtatLecture etat="echec" phrase={t('app.annonces.erreur')} libelleReessayer={t('app.tableau.reessayer')} onReessayer={() => setEssai((n) => n + 1)} /> : null}
      {!annonce && !cause ? <EtatLecture etat="chargement" nombreSquelette={2} libelleChargement={t('app.commun.chargement')} /> : null}
      {annonce ? (
        <ScrollView contentContainerStyle={{ paddingBottom: margeBas + 24 }}>
          <View className="gap-3 px-4 pt-4">
            {meta.map((ligne) => <Text key={ligne} className="font-texte text-sm text-lettre-attenuee">{ligne}</Text>)}
            <Text className="font-demi text-xl leading-7 text-lettre" accessibilityRole="header">{annonce.titre}</Text>
            <Text className="font-texte text-base leading-6 text-lettre" selectable>{annonce.corps}</Text>
            {estAffiche(annonce.piece_jointe) ? <Affiche id={annonce.id} nom={annonce.piece_jointe.nom} /> : null}
            {annonce.piece_jointe && !estAffiche(annonce.piece_jointe) ? (
              <View className="mt-2 gap-1.5">
                <Appui
                  onPress={() => router.push({
                    pathname: '/apercu',
                    params: {
                      source: 'annonce',
                      id: String(annonce.id),
                      titre: annonce.piece_jointe.nom,
                      nom: annonce.piece_jointe.nom,
                      mime: annonce.piece_jointe.type ?? '',
                      taille: String(annonce.piece_jointe.taille ?? ''),
                    },
                  })}
                  accessibilityRole="button"
                  accessibilityHint={t('app.annonces.pieceJointeAide')}
                  className="min-h-12 flex-row items-center gap-3 rounded-petit border border-filet bg-cellule px-4 py-3"
                >
                  <Icone de={Paperclip} taille={20} />
                  <View className="flex-1">
                    <Text className="font-demi text-base text-lettre">{t('app.annonces.pieceJointe')}</Text>
                    <Text className="mt-0.5 font-texte text-sm text-lettre-attenuee" numberOfLines={1}>{annonce.piece_jointe.nom}</Text>
                  </View>
                </Appui>
                <Text className="font-texte text-sm text-lettre-attenuee">{t('app.annonces.pieceJointeAide')}</Text>
              </View>
            ) : null}
          </View>
        </ScrollView>
      ) : null}
    </Ecran>
  );
}
