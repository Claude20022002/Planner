// Rôle : un événement (invitation, forum, journée banalisée) : date, horaires, lieu, programme et inscription tirés de sa description.
import { useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Calendar from 'lucide-react-native/icons/calendar';
import Clock from 'lucide-react-native/icons/clock';
import ExternalLink from 'lucide-react-native/icons/external-link';
import ListChecks from 'lucide-react-native/icons/list-checks';
import MapPin from 'lucide-react-native/icons/map-pin';
import X from 'lucide-react-native/icons/x';
import Ecran from '../../board/Ecran';
import { planner } from '../../api/client';
import { estInvitation, etatInscription, lireDescription } from '../../evenement/lire';
import { textesEvenement } from '../../evenement/textes';
import { ouvrirAdresse } from '../../espaces/ouvrir';
import { useTheme } from '../../theme';
import Appui from '../../ui/Appui';
import BoutonEntete from '../../ui/BoutonEntete';
import Icone from '../../ui/Icone';
import EtatLecture, { classerLecture } from '../../ui/EtatLecture';

const locale = (langue) => (langue === 'en' ? 'en-GB' : 'fr-FR');
const enDate = (iso) => {
  const [a, m, j] = String(iso).slice(0, 10).split('-').map(Number);
  return new Date(a, m - 1, j);
};
// « 14 h 00 » en français, « 14:00 » en anglais
const heure = (h, langue) => (h ? (langue === 'en' ? String(h).slice(0, 5) : String(h).slice(0, 5).replace(':', ' h ')) : null);

/** « mercredi 2 décembre » ou « du 21 au 25 décembre » */
const libelleDates = (e, langue) => {
  const format = { weekday: 'long', day: 'numeric', month: 'long' };
  const debut = enDate(e.date_debut).toLocaleDateString(locale(langue), format);
  if (!e.date_fin || String(e.date_fin).slice(0, 10) === String(e.date_debut).slice(0, 10)) return debut;
  return `${debut} – ${enDate(e.date_fin).toLocaleDateString(locale(langue), format)}`;
};

const libelleHoraires = (e, tx, langue) => {
  if (e.heure_debut && e.heure_fin) return tx.deA.replace('{{debut}}', heure(e.heure_debut, langue)).replace('{{fin}}', heure(e.heure_fin, langue));
  if (e.heure_debut) return tx.aPartirDe.replace('{{debut}}', heure(e.heure_debut, langue));
  return tx.toutLaJournee;
};

function Ligne({ icone, titre, children }) {
  return (
    <View className="flex-row gap-3 rounded-petit bg-cellule p-4">
      <Icone de={icone} taille={20} />
      <View className="flex-1 gap-0.5">
        <Text className="font-demi text-sm text-lettre-attenuee">{titre}</Text>
        {children}
      </View>
    </View>
  );
}

/** Ce qui est lu vaut pour une seule adresse : une autre `id` repart du chargement */
const RIEN = { id: null, evenement: null, cause: null };

export default function Evenement() {
  const { id } = useLocalSearchParams();
  const { couleurs } = useTheme();
  const { t, i18n } = useTranslation();
  const tx = textesEvenement(i18n.language);
  const router = useRouter();
  const margeBas = useSafeAreaInsets().bottom;
  const [lecture, setLecture] = useState(RIEN);
  const [essai, setEssai] = useState(0);
  const { evenement, cause } = lecture.id === id ? lecture : RIEN;

  useEffect(() => {
    let actif = true;
    planner(`/evenements/${encodeURIComponent(id)}`)
      .then((e) => actif && setLecture({ id, evenement: e, cause: null }))
      .catch((erreur) => actif && setLecture({ id, evenement: null, cause: classerLecture(erreur) }));
    return () => {
      actif = false;
    };
  }, [id, essai]);

  const reessayer = () => {
    setLecture(RIEN);
    setEssai((n) => n + 1);
  };

  const retour = (
    <BoutonEntete icone={X} libelle={t('app.commun.fermer')} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
  );
  const lu = evenement ? lireDescription(evenement.description) : null;
  const inscription = lu ? etatInscription(lu) : null;
  const dateLimite = lu?.dateLimite
    ? [enDate(lu.dateLimite.date).toLocaleDateString(locale(i18n.language), { weekday: 'long', day: 'numeric', month: 'long' }), heure(lu.dateLimite.heure, i18n.language)].filter(Boolean).join(', ')
    : null;
  const type = evenement ? (estInvitation(evenement) ? 'evenement' : evenement.type_evenement) : null;

  return (
    <Ecran titre={tx.titre} retour={retour} espaces={false}>
      {cause === 'introuvable' ? <EtatLecture etat="introuvable" phrase={tx.introuvable} /> : null}
      {cause === 'horsLigne' ? <EtatLecture etat="horsLigne" phrase={tx.horsLigne} libelleReessayer={t('app.tableau.reessayer')} onReessayer={reessayer} /> : null}
      {cause === 'echec' ? <EtatLecture etat="echec" phrase={tx.erreur} libelleReessayer={t('app.tableau.reessayer')} onReessayer={reessayer} /> : null}
      {!evenement && !cause ? <EtatLecture etat="chargement" libelleChargement={t('app.commun.chargement')} /> : null}
      {evenement ? (
        <ScrollView contentContainerStyle={{ paddingBottom: margeBas + 24 }}>
          <View className="gap-3 px-4 pt-4">
            <Text className="font-moyen text-sm uppercase text-accent">{tx.types[type] ?? tx.types.evenement}</Text>
            <Text className="font-demi text-2xl leading-8 text-lettre" accessibilityRole="header">{evenement.titre}</Text>
            {lu.texte.map((p) => <Text key={p} className="font-texte text-base leading-6 text-lettre" selectable>{p}</Text>)}

            <Ligne icone={Calendar} titre={tx.quand}>
              <Text className="font-demi text-base text-lettre">{evenement.date_confirmee === false ? tx.dateAConfirmer : libelleDates(evenement, i18n.language)}</Text>
              <Text className="font-texte text-sm text-lettre-attenuee">{libelleHoraires(evenement, tx, i18n.language)}</Text>
              {evenement.bloque_affectations && type !== 'evenement' ? <Text className="font-texte text-sm text-lettre-attenuee">{tx.pasDeCours}</Text> : null}
            </Ligne>

            {lu.lieu ? (
              <Ligne icone={MapPin} titre={tx.lieu}>
                <Text className="font-texte text-base text-lettre" selectable>{lu.lieu}</Text>
              </Ligne>
            ) : null}

            {lu.programme.length > 0 ? (
              <Ligne icone={ListChecks} titre={tx.programme}>
                {lu.programme.map((point) => (
                  <View key={point} className="mt-1 flex-row gap-2">
                    <Text className="font-texte text-base text-accent">•</Text>
                    <Text className="flex-1 font-texte text-base leading-6 text-lettre">{point}</Text>
                  </View>
                ))}
              </Ligne>
            ) : null}

            {dateLimite ? (
              <Ligne icone={Clock} titre={inscription === 'close' ? tx.close.replace('{{date}}', dateLimite) : tx.limite.replace('{{date}}', dateLimite)} />
            ) : null}

            {lu.lien && inscription === 'ouverte' ? (
              <Appui
                onPress={() => ouvrirAdresse(lu.lien, couleurs)}
                accessibilityRole="link"
                accessibilityHint={tx.sInscrireAide}
                className="mt-1 min-h-12 flex-row items-center justify-center gap-2 rounded-pilule bg-accent px-5 py-3"
              >
                <Text className="font-demi text-base text-sur-accent">{tx.sInscrire}</Text>
                <Icone de={ExternalLink} taille={18} couleur={couleurs.surAccent} />
              </Appui>
            ) : null}
          </View>
        </ScrollView>
      ) : null}
    </Ecran>
  );
}
