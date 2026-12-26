// Rôle : page d'une classe de l'enseignant (MOB-25, lot A) : « Créer » en haut, puis une ligne par partie avec son nombre et ce qui attend, chacune ouvre son écran.
// Une adresse `?partie=…` (notification, « Écrire au groupe » d'une séance) ouvre l'écran de cette partie.
import { useState } from 'react';
import { Text, View } from 'react-native';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import ChartColumn from 'lucide-react-native/icons/chart-column';
import ClipboardList from 'lucide-react-native/icons/clipboard-list';
import FileText from 'lucide-react-native/icons/file-text';
import Megaphone from 'lucide-react-native/icons/megaphone';
import MessageCircleQuestion from 'lucide-react-native/icons/message-circle-question-mark';
import Plus from 'lucide-react-native/icons/plus';
import Users from 'lucide-react-native/icons/users';
import { DEVOIRS_FICHIER_ACTIFS } from '../../../../../shared/fonctions.js';
import { annoncesDuGroupe } from '../../../classes/annonces';
import { compterSupports } from '../../../classes/api';
import EcranClasse, { nomClasse } from '../../../classes/EcranClasse';
import FeuilleCreer from '../../../classes/FeuilleCreer';
import LignePartie from '../../../classes/LignePartie';
import { cheminDePartie, cheminDesSondages } from '../../../classes/parties';
import { dernierSupport, plusRecente } from '../../../classes/resume';
import { useClasse } from '../../../classes/useClasse';
import { useResumeClasse } from '../../../classes/useResumeClasse';
import { jour } from '../../../quand';
import { useTheme } from '../../../theme';
import Appui from '../../../ui/Appui';
import Groupe from '../../../ui/Groupe';
import Icone from '../../../ui/Icone';

export default function UneClasse() {
  const { classe, partie, ecrire } = useLocalSearchParams();
  const page = `/classes/${classe}`;
  const chemin = partie ? cheminDePartie(classe, partie, { saisie: ecrire === '1' }) : page;
  return chemin === page ? <PageDeClasse /> : <Redirect href={chemin} />;
}

function PageDeClasse() {
  const { t, i18n } = useTranslation();
  const { couleurs } = useTheme();
  const router = useRouter();
  const [creer, setCreer] = useState(false);
  const classe = useClasse();
  const { eleves, annonces, publiable, questions, sondages, devoirs } = useResumeClasse(classe);
  const { cle, espace } = classe;
  const groupe = espace?.classe?.nom_groupe;

  const ouvrir = (partie) => () => router.push(cheminDePartie(cle, partie));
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
      <Appui onPress={() => setCreer(true)} accessibilityRole="button" accessibilityLabel={t('app.classes.creerPour', { classe: groupe })} className="mx-4 mb-4 min-h-12 flex-row items-center justify-center gap-2 rounded-petit bg-accent px-4 py-2">
        <Icone de={Plus} taille={20} couleur={couleurs.surAccent} />
        <Text className="font-demi text-base text-sur-accent">{t('app.classes.creer')}</Text>
      </Appui>
      <View className="pb-10">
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
          {sondages ? (
            <LignePartie
              key="sondages"
              icone={ChartColumn}
              titre={t('app.classes.parties.sondages')}
              nombre={sondages.nombre}
              phrase={sondages.ouverts ? t('app.classes.sondagesOuverts', { count: sondages.ouverts }) : null}
              onPress={() => router.push(cheminDesSondages(cle, nomClasse(espace)))}
            />
          ) : null}
        </Groupe>
      </View>
      <FeuilleCreer visible={creer} fermer={() => setCreer(false)} classe={{ cle, idGroupe: classe.idGroupe, groupe, nom: nomClasse(espace), publiable, sondages }} />
    </EcranClasse>
  );
}
