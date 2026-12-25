// Rôle : une annonce, texte complet, affiche (image jointe) montrée en entier depuis sa copie gardée (lot 13k) ou pièce jointe PDF ; l'une et l'autre s'ouvrent dans l'aperçu. L'accusé de lecture part à l'ouverture. L'auteur signe en bloc final, avec la signature de service quand l'annonce en porte une (avenant 6, lot 13j ; MOB-21 B2).
import { useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Paperclip from 'lucide-react-native/icons/paperclip';
import X from 'lucide-react-native/icons/x';
import Ecran from '../../board/Ecran';
import { chargerAnnonce, marquerAnnonceLue } from '../../api/donnees';
import { recalibrer } from '../../alertes/compteNonLues';
import AfficheGardee from '../../ui/AfficheGardee';
import Appui from '../../ui/Appui';
import BoutonEntete from '../../ui/BoutonEntete';
import Icone from '../../ui/Icone';
import EtatLecture, { classerLecture } from '../../ui/EtatLecture';
import TexteAvecLiens from '../../ui/TexteAvecLiens';
import { jourEtHeure } from '../../quand';
import { signatureDe, signatureLue } from '../../annonces/signature';
import { copieAnnonce, obtenirAfficheAnnonce } from '../../apercu/charge';
import { useModeTelechargement } from '../../apercu/reseau';
import Vignette from '../../apercu/Vignette';
import { formatTaille } from '../../documents/fichiers';

/**
 * Le bloc final, lu en une fois : le nom de l'auteur, puis la signature de service ou, à défaut, son rôle.
 * La signature est du texte brut : elle se copie (téléphone, e-mail) et n'ouvre rien.
 */
function Signature({ signature }) {
  const { t } = useTranslation();
  return (
    <View className="mt-4 border-t border-filet pt-3" accessible accessibilityLabel={signatureLue(signature, t)}>
      {signature.nom ? <Text className="font-demi text-base text-lettre">{signature.nom}</Text> : null}
      {signature.texte ? <Text className="mt-1 font-texte text-base leading-6 text-lettre" selectable>{signature.texte}</Text> : null}
      {signature.role ? <Text className="mt-1 font-texte text-sm text-lettre-attenuee">{signature.role}</Text> : null}
    </View>
  );
}

/** Une image jointe est l'affiche de l'annonce : montrée en entier sous le texte, depuis sa copie gardée (lot 13k) */
const estAffiche = (piece) => typeof piece?.type === 'string' && piece.type.startsWith('image/');

/** Ce qui est lu vaut pour une seule adresse : une autre `id` repart du chargement */
const RIEN = { id: null, annonce: null, cause: null };

export default function Annonce() {
  const { id } = useLocalSearchParams();
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const margeBas = useSafeAreaInsets().bottom;
  const [lecture, setLecture] = useState(RIEN);
  const [essai, setEssai] = useState(0);
  const { annonce, cause } = lecture.id === id ? lecture : RIEN;

  useEffect(() => {
    let actif = true;
    chargerAnnonce(id)
      .then((a) => {
        if (!actif) return;
        setLecture({ id, annonce: a, cause: null });
        if (!a.lu_le && !a.est_auteur) marquerAnnonceLue(id).then(() => recalibrer()).catch(() => {});
      })
      .catch((erreur) => actif && setLecture({ id, annonce: null, cause: classerLecture(erreur) }));
    return () => {
      actif = false;
    };
  }, [id, essai]);

  const reessayer = () => {
    setLecture(RIEN);
    setEssai((n) => n + 1);
  };

  const retour = (
    <BoutonEntete icone={X} libelle={t('app.commun.fermer')} onPress={() => (router.canGoBack() ? router.back() : router.replace('/alertes'))} />
  );
  const date = annonce ? jourEtHeure(annonce.date, i18n.language, { weekday: 'short', day: 'numeric', month: 'short' }) : '';
  // L'auteur signe au bas de l'annonce, plus en tête (chef, 13 déc.)
  const meta = annonce ? [annonce.cible, date].filter(Boolean) : [];
  const signature = annonce ? signatureDe(annonce.auteur, t, annonce.signature) : null;
  // Sur données mobiles, la pièce non gardée dit son poids avant tout téléchargement (avenant 6, lot 13i)
  const mode = useModeTelechargement();
  const piece = annonce?.piece_jointe;
  const telechargerPiece = piece && mode === 'appui' && !copieAnnonce(annonce.id, piece.taille, piece.type)
    ? t('app.pieces.telecharger', { taille: formatTaille(Number(piece.taille)) })
    : null;
  // L'affiche et la pièce jointe s'ouvrent dans l'aperçu, depuis la même copie gardée
  const ouvrirPiece = () => router.push({
    pathname: '/apercu',
    params: {
      source: 'annonce',
      id: String(annonce.id),
      titre: piece.nom,
      nom: piece.nom,
      mime: piece.type ?? '',
      taille: String(piece.taille ?? ''),
    },
  });

  return (
    <Ecran titre={t('app.annonces.titre')} retour={retour} espaces={false}>
      {cause === 'introuvable' ? <EtatLecture etat="introuvable" phrase={t('app.annonces.introuvable')} /> : null}
      {cause === 'horsLigne' ? <EtatLecture etat="horsLigne" phrase={t('app.annonces.horsLigne')} libelleReessayer={t('app.tableau.reessayer')} onReessayer={reessayer} /> : null}
      {cause === 'echec' ? <EtatLecture etat="echec" phrase={t('app.annonces.erreur')} libelleReessayer={t('app.tableau.reessayer')} onReessayer={reessayer} /> : null}
      {!annonce && !cause ? <EtatLecture etat="chargement" nombreSquelette={2} libelleChargement={t('app.commun.chargement')} /> : null}
      {annonce ? (
        <ScrollView contentContainerStyle={{ paddingBottom: margeBas + 24 }}>
          <View className="gap-3 px-4 pt-4">
            {meta.map((ligne) => <Text key={ligne} className="font-texte text-sm text-lettre-attenuee">{ligne}</Text>)}
            <Text className="font-demi text-lg leading-7 text-lettre" accessibilityRole="header">{annonce.titre}</Text>
            <TexteAvecLiens texte={annonce.corps} />
            {estAffiche(piece) ? (
              <View className="mt-2">
                <AfficheGardee
                  cle={`annonce-${annonce.id}-${piece.taille}`}
                  type={piece.type}
                  taille={piece.taille}
                  obtenir={(autorisee) => obtenirAfficheAnnonce(annonce.id, piece, autorisee)}
                  libelle={piece.nom}
                  aide={t('app.annonces.afficheAide')}
                  ouvrir={ouvrirPiece}
                />
              </View>
            ) : null}
            {annonce.piece_jointe && !estAffiche(annonce.piece_jointe) ? (
              <View className="mt-2 gap-1">
                <Vignette
                  source="annonce"
                  id={String(annonce.id)}
                  mime={piece.type}
                  taille={piece.taille}
                  titre={piece.nom}
                  poids={formatTaille(Number(piece.taille))}
                  icone={Paperclip}
                  onOuvrir={ouvrirPiece}
                >
                  <Appui
                    onPress={ouvrirPiece}
                    accessibilityRole="button"
                    accessibilityHint={t('app.annonces.pieceJointeAide')}
                    className="min-h-12 flex-row items-center gap-3 rounded-petit border border-filet bg-cellule px-4 py-3"
                  >
                    <Icone de={Paperclip} taille={20} />
                    <View className="flex-1">
                      <Text className="font-demi text-base text-lettre">{t('app.annonces.pieceJointe')}</Text>
                      <Text className="mt-1 font-texte text-sm text-lettre-attenuee" numberOfLines={1}>{annonce.piece_jointe.nom}</Text>
                      {telechargerPiece ? <Text className="mt-1 font-demi text-sm text-accent">{telechargerPiece}</Text> : null}
                    </View>
                  </Appui>
                </Vignette>
                <Text className="font-texte text-sm text-lettre-attenuee">{t('app.annonces.pieceJointeAide')}</Text>
              </View>
            ) : null}
            {signature ? <Signature signature={signature} /> : null}
          </View>
        </ScrollView>
      ) : null}
    </Ecran>
  );
}
