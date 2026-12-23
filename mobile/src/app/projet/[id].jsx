// Rôle : fiche d'un projet de filière (lot 13m) : titre, rattachement, encadrant, description en texte simple, jalons triés par date, pièces jointes ouvertes dans l'aperçu (règle des données mobiles de 13i) ; hors réseau, la fiche gardée.
import { useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import Flag from 'lucide-react-native/icons/flag';
import Paperclip from 'lucide-react-native/icons/paperclip';
import { toLocalISODate } from '../../../../shared/session.js';
import Ecran, { Message } from '../../board/Ecran';
import { PiecesJointes } from '../../evenement/AfficheEtPieces';
import { dateLongue, heureCourte } from '../../etudes/format';
import { chargerProjet } from '../../projets/api';
import { copieFichierProjet, routeApercuProjet } from '../../projets/fichiers';
import { libelleRattachement } from '../../projets/lire';
import BoutonEntete from '../../ui/BoutonEntete';
import EtatLecture, { classerLecture } from '../../ui/EtatLecture';
import Icone from '../../ui/Icone';

function Bloc({ icone, titre, children }) {
  return (
    <View className="gap-2 rounded-petit bg-cellule p-4">
      <View className="flex-row items-center gap-2">
        {icone ? <Icone de={icone} taille={20} /> : null}
        <Text className="font-demi text-sm text-lettre-attenuee" accessibilityRole="header">{titre}</Text>
      </View>
      {children}
    </View>
  );
}

/** Un jalon lu en une fois : date, titre, consigne ; un jalon passé est atténué et dit « passé ». */
function Jalon({ jalon, passe }) {
  const { t, i18n } = useTranslation();
  const date = dateLongue(jalon.date, i18n.language);
  return (
    <View accessible accessibilityLabel={[date, jalon.titre, jalon.consigne, passe ? t('app.projets.jalonPasse') : ''].filter(Boolean).join('. ')} className="gap-1 py-1">
      <Text className={passe ? 'font-texte text-sm text-lettre-attenuee' : 'font-demi text-sm text-accent'}>{date}</Text>
      <Text className={passe ? 'font-texte text-base text-lettre-attenuee' : 'font-demi text-base text-lettre'}>{jalon.titre}</Text>
      {jalon.consigne ? <Text className="font-texte text-sm text-lettre-attenuee">{jalon.consigne}</Text> : null}
    </View>
  );
}

/** Ce qui est lu vaut pour une seule adresse : une autre `id` repart du chargement */
const RIEN = { id: null, projet: undefined, garde: null, cause: null };

export default function Projet() {
  const { id } = useLocalSearchParams();
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const margeBas = useSafeAreaInsets().bottom;
  const [lecture, setLecture] = useState(RIEN);
  const [essai, setEssai] = useState(0);
  const { projet, garde, cause } = lecture.id === id ? lecture : RIEN;

  useEffect(() => {
    let actif = true;
    chargerProjet(id)
      .then((lu) => actif && setLecture({ id, projet: lu.projet, garde: lu.garde, cause: null }))
      .catch((erreur) => actif && setLecture({ id, projet: undefined, garde: null, cause: classerLecture(erreur) }));
    return () => {
      actif = false;
    };
  }, [id, essai]);

  const ouvrir = (route) => router.push(route);
  const aujourdhui = toLocalISODate();
  const rattachement = projet ? libelleRattachement(projet.rattachement, t) : '';
  const encadrant = projet?.encadrant ? [projet.encadrant.prenom, projet.encadrant.nom].filter(Boolean).join(' ') : '';

  return (
    <Ecran titre={t('app.projets.fiche')} espaces={false} retour={<BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => router.back()} />}>
      {projet === undefined && !cause ? <EtatLecture etat="chargement" libelleChargement={t('app.commun.chargement')} /> : null}
      {cause ? (
        <EtatLecture
          etat={cause === 'horsLigne' ? 'horsLigne' : 'echec'}
          phrase={t(cause === 'horsLigne' ? 'app.projets.horsLigneFiche' : 'app.projets.echecFiche')}
          libelleReessayer={t('app.tableau.reessayer')}
          onReessayer={() => {
            setLecture(RIEN);
            setEssai((n) => n + 1);
          }}
        />
      ) : null}
      {projet === null ? <EtatLecture etat="vide" phrase={t('app.projets.introuvable')} /> : null}
      {projet ? (
        <ScrollView contentContainerStyle={{ paddingBottom: 16 + margeBas }}>
          <View className="gap-4 px-4 pt-4">
            {garde ? <Message discret>{t('app.projets.garde', { heure: heureCourte(garde, i18n.language) })}</Message> : null}
            {rattachement ? <Text className="font-demi text-sm text-accent">{rattachement}</Text> : null}
            <Text className="font-demi text-2xl leading-8 text-lettre" accessibilityRole="header">{projet.titre}</Text>
            {encadrant ? <Text className="font-texte text-base text-lettre">{t('app.projets.encadrant', { nom: encadrant })}</Text> : null}
            {projet.description ? (
              <Bloc titre={t('app.projets.description')}>
                <Text className="font-texte text-base leading-6 text-lettre">{projet.description}</Text>
              </Bloc>
            ) : null}
            {projet.jalons.length ? (
              <Bloc icone={Flag} titre={t('app.projets.jalons')}>
                {projet.jalons.map((jalon) => <Jalon key={jalon.id} jalon={jalon} passe={jalon.date < aujourdhui} />)}
              </Bloc>
            ) : null}
            {projet.pieces.length ? (
              <Bloc icone={Paperclip} titre={t('app.projets.pieces')}>
                <PiecesJointes
                  pieces={projet.pieces}
                  aide={t('app.projets.pieceAide')}
                  ouvrir={ouvrir}
                  copie={(piece) => copieFichierProjet(projet.id, piece.rang, piece.taille, piece.type)}
                  route={(piece) => routeApercuProjet(projet.id, piece)}
                />
              </Bloc>
            ) : null}
          </View>
        </ScrollView>
      ) : null}
    </Ecran>
  );
}
