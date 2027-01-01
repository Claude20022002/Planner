// Rôle : cadre des écrans d'une classe de l'enseignant (MOB-25, lot A) : retour, titre, nom de la classe, états de lecture, puis le contenu, seul à défiler et de haut en bas.
import { ScrollView, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import Ecran from '../board/Ecran';
import BoutonEntete from '../ui/BoutonEntete';
import EtatLecture from '../ui/EtatLecture';

const PHRASES = { introuvable: 'app.classes.introuvable', accesPerdu: 'app.classes.accesPerdu', horsLigne: 'app.classes.classeHorsLigne' };

/** `classe` : le rendu de useClasse ; `retour` : où aller quand l'écran a été ouvert seul, par une adresse ; `pied` : l'action principale, fixée sous le contenu. */
export default function EcranClasse({ titre, sousTitre, classe, retour, pied = null, children }) {
  const { t } = useTranslation();
  const router = useRouter();
  const { lecture, espace, charger } = classe;
  const sansIssue = lecture === 'introuvable' || lecture === 'accesPerdu';
  return (
    <Ecran
      titre={titre}
      espaces={false}
      retour={<BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => (router.canGoBack() ? router.back() : router.replace(retour))} />}
    >
      <ScrollView keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" automaticallyAdjustKeyboardInsets>
        {sousTitre ? <Text className="px-4 pb-4 font-texte text-base text-lettre-attenuee">{sousTitre}</Text> : null}
        {lecture ? (
          <EtatLecture
            etat={sansIssue ? 'introuvable' : lecture}
            phrase={t(PHRASES[lecture] ?? 'app.classes.classeEchec')}
            libelleReessayer={t('app.tableau.reessayer')}
            onReessayer={sansIssue ? undefined : charger}
          />
        ) : null}
        {!espace && !lecture ? <EtatLecture etat="chargement" /> : null}
        {espace ? children : null}
      </ScrollView>
      {pied}
    </Ecran>
  );
}

/** « Algèbre, G1 » sous le titre d'une partie */
export const nomClasse = (espace) => [espace?.classe?.nom_cours, espace?.classe?.nom_groupe].filter(Boolean).join(', ');
