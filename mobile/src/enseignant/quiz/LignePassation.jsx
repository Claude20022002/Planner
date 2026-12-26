// Rôle : un quiz donné à une classe (MOB-25, lot A) : en cours, ou dans l'historique avec « Relancer ».
import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import { jour, jourEtHeure } from '../../quand';
import Appui from '../../ui/Appui';
import Icone from '../../ui/Icone';
import { compte } from './compte';
import { cheminPassation, cheminRelance, estDirect } from './historique';
import { pourcent } from './passation';

const AVEC_ANNEE = { day: 'numeric', month: 'short', year: 'numeric' };
const jourPasse = (iso, langue) => jour(iso, langue, new Date(iso).getFullYear() === new Date().getFullYear() ? undefined : AVEC_ANNEE);
const joindre = (morceaux) => morceaux.filter(Boolean).join(', ');

/** Le direct n'a pas de copies : le serveur ne compte que celles des quiz faits seul, on ne dit donc pas « 0 copie ». */
const copies = (p, t, { surEffectif = false } = {}) => {
  const n = p.copies_rendues ?? 0;
  if (!n) return t('app.quizProf.aucuneCopieCourt');
  return surEffectif && p.effectif ? compte(t, 'app.quizProf.copiesSur', n, { total: p.effectif }) : compte(t, 'app.quizProf.copies', n);
};

function Texte({ titre, details }) {
  return (
    <>
      <Text className="font-demi text-base text-lettre">{titre}</Text>
      {details.filter(Boolean).map((d) => <Text key={d} className="font-texte text-sm text-lettre-attenuee">{d}</Text>)}
    </>
  );
}

export function LigneEnCours({ passation: p }) {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const details = [
    joindre([p.classe, estDirect(p) ? t('app.quizProf.enDirect') : copies(p, t, { surEffectif: true })]),
    p.fermeture ? t('app.quizProf.ouvertJusqua', { date: jourEtHeure(p.fermeture, i18n.language) }) : null,
  ];
  return (
    <Appui onPress={() => router.push(cheminPassation(p))} accessibilityRole="button" accessibilityLabel={joindre([p.titre, ...details])} className="min-h-[64px] flex-row items-center gap-3 px-4 py-3">
      <View className="flex-1"><Texte titre={p.titre} details={details} /></View>
      <Icone de={ChevronRight} taille={20} />
    </Appui>
  );
}

/** Le texte ouvre les résultats ; « Relancer » est une zone à part, sous le texte quand la place manque. */
export function LigneDonnee({ passation: p }) {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const direct = estDirect(p);
  const reussite = p.moyenne === null || p.moyenne === undefined ? null : t('app.quizProf.tauxReussite', { valeur: pourcent(p.moyenne, i18n.language) });
  const details = [joindre([p.classe, jourPasse(p.cree_le, i18n.language)]), direct ? t('app.quizProf.enDirect') : joindre([copies(p, t), reussite])];
  const lu = joindre([p.titre, ...details]);
  return (
    <View className="flex-row flex-wrap items-center">
      {direct ? (
        <View accessible accessibilityLabel={lu} className="min-h-[64px] grow basis-48 justify-center px-4 py-3"><Texte titre={p.titre} details={details} /></View>
      ) : (
        <Appui onPress={() => router.push(cheminPassation(p))} accessibilityRole="button" accessibilityLabel={lu} accessibilityHint={t('app.quizProf.voirResultats')} exterieur="grow basis-48" className="min-h-[64px] justify-center px-4 py-3">
          <Texte titre={p.titre} details={details} />
        </Appui>
      )}
      {p.relancable ? (
        <Appui onPress={() => router.push(cheminRelance(p))} accessibilityRole="button" accessibilityLabel={`${t('app.quizProf.relancer')}, ${joindre([p.titre, p.classe])}`} exterieur="ms-auto" className="min-h-12 justify-center px-4">
          <Text className="font-demi text-base text-accent">{t('app.quizProf.relancer')}</Text>
        </Appui>
      ) : null}
    </View>
  );
}
