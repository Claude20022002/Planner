// Rôle : vue Mois du Planning (avenant 2, § 10) : calendrier à points de couleur sous chaque jour, bilan du mois, puis le détail du jour choisi.
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import CalendarCheck from 'lucide-react-native/icons/calendar-check';
import Flag from 'lucide-react-native/icons/flag';
import School from 'lucide-react-native/icons/school';
import TreePalm from 'lucide-react-native/icons/tree-palm';
import { couleurDeType } from '../etudes/couleursFrise';
import { estChangee, toLocalISODate } from '../../../shared/session.js';
import { maintenantEcole } from '../../../shared/dates.js';
import { couleurStatut, lineColor, useTheme } from '../theme';
import Appui from '../ui/Appui';
import Icone from '../ui/Icone';
import DetailJour from './DetailJour';
import { evenementsDuJour as evenementsDe, examensDuJour as examensDe } from './jour';
import { nAPasLieu } from './lieu';
import { MARGE_CALENDRIER, TYPES_LIBRES, bilanMois, joursGrilleMois, pointsDuJour } from './mois';

/** Jours sans cours : une icône par type, dans la case comme dans la légende (RI-20) ; teinte à 15 % */
const ICONE_LIBRE = { vacances: TreePalm, ferie: Flag };
const teinteLibre = (type) => `${couleurDeType(type)}26`;

/**
 * Chaque jour montre un point par cours (à la couleur du cours, du statut s'il est reporté, gris s'il n'a pas lieu),
 * un anneau s'il y a un examen ; vacances et jours fériés ajoutent un fond teinté et une icône. Toucher un jour
 * l'ouvre dessous. Choisir un jour est un geste répété : aucun mouvement.
 */
export default function VueMois({ mois, chargement = false, seances, evenements = [], examens = [], jourChoisi, choisir, onSeance }) {
  const { t, i18n } = useTranslation();
  const theme = useTheme();
  const langue = i18n.language === 'en' ? 'en-GB' : 'fr-FR';
  const jours = joursGrilleMois(mois);
  const aujourdhui = toLocalISODate(maintenantEcole());

  const parJour = new Map();
  for (const s of seances) {
    if (!s.start) continue;
    const iso = toLocalISODate(s.start);
    parJour.set(iso, [...(parJour.get(iso) ?? []), s]);
  }
  const bilan = bilanMois({ mois, seances, examens, evenements });
  const nomsJours = jours.slice(0, 7).map((j) => j.toLocaleDateString(langue, { weekday: 'narrow' }));
  const couleurSeance = (s) => (nAPasLieu(s) ? theme.couleurs.lettreAttenuee : estChangee(s.status) ? couleurStatut(theme, s.status) : lineColor(s.courseCode));

  return (
    <View>
      <View className="rounded-carte bg-cellule pb-2" style={{ marginHorizontal: MARGE_CALENDRIER }}>
        <View className="flex-row">
          {nomsJours.map((n, i) => (
            <Text key={i} className="flex-1 py-2 text-center font-demi text-xs text-lettre-attenuee" maxFontSizeMultiplier={1.2}>{n}</Text>
          ))}
        </View>
        {Array.from({ length: 6 }, (_, rang) => (
          <View key={rang} className="flex-row">
            {jours.slice(rang * 7, rang * 7 + 7).map((j) => {
              const iso = toLocalISODate(j);
              const horsMois = j.getMonth() !== mois.getMonth();
              const choisi = iso === jourChoisi;
              const ceJour = iso === aujourdhui;
              const liste = parJour.get(iso) ?? [];
              const nbExamens = examensDe(examens, iso).length;
              const evts = evenementsDe(evenements, iso);
              const libreDe = evts.find((e) => TYPES_LIBRES.has(e.type));
              const points = pointsDuJour(liste, nbExamens, Boolean(libreDe));
              const resume = [t('app.semaine.nbSeances', { count: liste.length }), nbExamens ? t('app.mois.nbExamens', { count: nbExamens }) : null, ...evts.map((e) => e.titre)].filter(Boolean);
              return (
                <Appui
                  key={iso}
                  exterieur="flex-1"
                  onPress={() => choisir(iso)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: choisi }}
                  accessibilityLabel={`${j.toLocaleDateString(langue, { weekday: 'long', day: 'numeric', month: 'long' })}, ${resume.join(', ')}`}
                  className={`m-px min-h-[54px] items-center rounded-petit py-1 ${horsMois ? 'opacity-40' : ''}`}
                  style={libreDe ? { backgroundColor: teinteLibre(libreDe.type) } : undefined}
                >
                  <View className={choisi ? 'h-8 w-8 items-center justify-center rounded-pilule bg-accent' : ceJour ? 'h-8 w-8 items-center justify-center rounded-pilule border border-accent' : 'h-8 w-8 items-center justify-center rounded-pilule'}>
                    <Text className={choisi ? 'font-gras text-sm text-sur-accent' : ceJour ? 'font-gras text-sm text-accent' : 'font-texte text-sm text-lettre'} style={{ fontVariant: ['tabular-nums'] }} maxFontSizeMultiplier={1.2}>{j.getDate()}</Text>
                  </View>
                  <View className="mt-1 h-4 flex-row items-center justify-center gap-1">
                    {libreDe ? <Icone de={ICONE_LIBRE[libreDe.type]} taille={12} couleur={theme.couleurs.lettre} /> : null}
                    {points.examen ? <View testID="anneau-examen" className="h-1.5 w-1.5 rounded-pilule border border-lettre" /> : null}
                    {points.cours.map((s) => (
                      <View key={s.id} testID="point-cours" className="h-1.5 w-1.5 rounded-pilule" style={{ backgroundColor: couleurSeance(s) }} />
                    ))}
                    {points.reste > 0 ? <Text className="font-demi text-xs text-lettre-attenuee" maxFontSizeMultiplier={1.2}>+{points.reste}</Text> : null}
                  </View>
                </Appui>
              );
            })}
          </View>
        ))}
      </View>

      <View className="flex-row flex-wrap gap-x-4 gap-y-1 px-4 pt-2">
        {Object.keys(ICONE_LIBRE).map((type) => (
          <View key={type} className="flex-row items-center gap-2">
            <View className="h-6 w-6 items-center justify-center rounded-petit" style={{ backgroundColor: teinteLibre(type) }}>
              <Icone de={ICONE_LIBRE[type]} taille={14} couleur={theme.couleurs.lettre} />
            </View>
            <Text className="font-texte text-sm text-lettre">{t(`app.mois.types.${type}`)}</Text>
          </View>
        ))}
      </View>

      {/* Bilan du mois : pendant le chargement, un tiret plutôt qu'un zéro trompeur */}
      <View className="flex-row gap-2 px-4 pt-3">
        <Bilan icone={CalendarCheck} valeur={chargement ? '–' : bilan.seances} libelle={t('app.mois.seances', { count: bilan.seances })} />
        <Bilan icone={School} valeur={chargement ? '–' : bilan.examens} libelle={t('app.mois.examens', { count: bilan.examens })} />
        <Bilan icone={TreePalm} valeur={chargement ? '–' : bilan.joursLibres} libelle={t('app.mois.joursLibres', { count: bilan.joursLibres })} />
      </View>

      <DetailJour jour={jourChoisi} seances={seances} evenements={evenements} examens={examens} onSeance={onSeance} />
    </View>
  );
}

function Bilan({ icone, valeur, libelle }) {
  const { couleurs } = useTheme();
  return (
    <View className="flex-1 items-center rounded-petit bg-cellule py-3" accessible accessibilityLabel={`${valeur} ${libelle}`}>
      <Icone de={icone} taille={18} couleur={couleurs.lettreAttenuee} />
      <Text className="mt-1 font-gras text-2xl text-lettre" style={{ fontVariant: ['tabular-nums'] }} maxFontSizeMultiplier={1.3}>{valeur}</Text>
      <Text className="font-texte text-xs text-lettre-attenuee" numberOfLines={1} maxFontSizeMultiplier={1.3}>{libelle}</Text>
    </View>
  );
}
