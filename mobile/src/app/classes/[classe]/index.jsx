// Rôle : page d'une classe de l'enseignant (MOB-25, lot A) : une ligne par partie avec son nombre et ce qui attend, chacune ouvre son écran ; « Un support » et « Une annonce » ouvrent la saisie.
// Une adresse `?partie=…` (notification, « Écrire au groupe » d'une séance) ouvre l'écran de cette partie.
import { Text, View } from 'react-native';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import ClipboardList from 'lucide-react-native/icons/clipboard-list';
import FileText from 'lucide-react-native/icons/file-text';
import Megaphone from 'lucide-react-native/icons/megaphone';
import MessageCircleQuestion from 'lucide-react-native/icons/message-circle-question-mark';
import Users from 'lucide-react-native/icons/users';
import { DEVOIRS_FICHIER_ACTIFS } from '../../../../../shared/fonctions.js';
import { annoncesDuGroupe } from '../../../classes/annonces';
import { compterSupports } from '../../../classes/api';
import EcranClasse from '../../../classes/EcranClasse';
import LignePartie from '../../../classes/LignePartie';
import { cheminDePartie } from '../../../classes/parties';
import { dernierSupport, plusRecente } from '../../../classes/resume';
import { useClasse } from '../../../classes/useClasse';
import { useResumeClasse } from '../../../classes/useResumeClasse';
import { jour } from '../../../quand';
import Appui from '../../../ui/Appui';
import Groupe from '../../../ui/Groupe';

/** « Ajouter pour cette classe » : une ligne ici par action. `texte` s'écrit sur le bouton, `lu` est la phrase du lecteur d'écran. */
const AJOUTS = [
  { partie: 'supports', texte: 'app.classes.unSupport', lu: 'app.classes.ajouter' },
  { partie: 'annonces', texte: 'app.classes.uneAnnonce', lu: 'app.classes.ajouterAnnonce' },
];

export default function UneClasse() {
  const { classe, partie, ecrire } = useLocalSearchParams();
  const page = `/classes/${classe}`;
  const chemin = partie ? cheminDePartie(classe, partie, { saisie: ecrire === '1' }) : page;
  return chemin === page ? <PageDeClasse /> : <Redirect href={chemin} />;
}

function PageDeClasse() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const classe = useClasse();
  const { eleves, annonces, questions, devoirs } = useResumeClasse(classe);
  const { cle, espace } = classe;
  const groupe = espace?.classe?.nom_groupe;

  const ouvrir = (partie, options) => () => router.push(cheminDePartie(cle, partie, options));
  const dater = (texte, date) => (date ? t(texte, { date: jour(date, i18n.language) }) : null);
  const auMoins = ({ nombre, plus }) => (plus ? `${nombre}+` : nombre);
  const envoyees = annonces ? annoncesDuGroupe(annonces, groupe) : null;
  const attente = questions?.attente;

  return (
    <EcranClasse
      titre={espace?.classe?.nom_cours || t('app.classes.titre')}
      sousTitre={[groupe, eleves === undefined ? null : t('app.classes.etudiants', { count: eleves })].filter(Boolean).join(', ')}
      classe={classe}
      retour="/classes"
    >
      <Groupe>
        <LignePartie key="eleves" icone={Users} titre={t('app.classes.parties.eleves')} nombre={eleves} onPress={ouvrir('eleves')} />
        <LignePartie key="supports" icone={FileText} titre={t('app.classes.parties.supports')} nombre={compterSupports(espace)} phrase={dater('app.classes.dernierSupport', dernierSupport(espace))} onPress={ouvrir('supports')} />
        <LignePartie key="annonces" icone={Megaphone} titre={t('app.classes.parties.annonces')} nombre={envoyees?.length} phrase={dater('app.classes.derniereAnnonce', plusRecente(envoyees?.map((a) => a.date)))} onPress={ouvrir('annonces')} />
        {DEVOIRS_FICHIER_ACTIFS ? <LignePartie key="devoirs" icone={ClipboardList} titre={t('app.devoirsEnseignant.partie')} nombre={devoirs} onPress={ouvrir('devoirs')} /> : null}
        {questions ? (
          <LignePartie
            key="questions"
            icone={MessageCircleQuestion}
            titre={t('app.questionsClasse.partie')}
            nombre={questions.total ? auMoins(questions.total) : undefined}
            attend
            phrase={attente?.nombre ? t(attente.plus ? 'app.classes.sansReponsePlus' : 'app.classes.sansReponse', { nombre: attente.nombre }) : null}
            onPress={ouvrir('questions')}
          />
        ) : null}
      </Groupe>
      <Text className="px-4 pb-2 pt-6 font-demi text-sm text-lettre-attenuee" accessibilityRole="header">{t('app.classes.ajouterPour')}</Text>
      {/* Des boutons côte à côte, l'un sous l'autre quand le texte agrandi ne tient plus */}
      <View className="flex-row flex-wrap gap-3 px-4 pb-10">
        {AJOUTS.map(({ partie, texte, lu }) => (
          <Appui key={partie} onPress={ouvrir(partie, { saisie: true })} accessibilityRole="button" accessibilityLabel={t(lu)} exterieur="grow" className="min-h-12 items-center justify-center rounded-petit border border-filet px-4 py-2">
            <Text className="font-demi text-base text-lettre">{t(texte)}</Text>
          </Appui>
        ))}
      </View>
    </EcranClasse>
  );
}
