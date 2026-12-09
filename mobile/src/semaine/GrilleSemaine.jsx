// Rôle : semaine en grille horaire du Planning (avenant 2, § 10) : une colonne par jour, blocs arrondis aux couleurs des cours, curseur « maintenant ».
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { estChangee, toLocalISODate } from '../../../shared/session.js';
import { maintenantEcole } from '../../../shared/dates.js';
import { couleurStatut, lineColor, useTheme } from '../theme';
import { useMargeOnglets } from '../verre/Verre';
import { abregerCours } from './abreger';
import { HEURE, disposer, hautDe, hauteurBloc, plageHeures } from './disposition';

const JOURS = 6; // du lundi au samedi
const LARGEUR_HEURES = 40;
/** Blocs de hauteur fixe (une heure = HEURE points) : le texte agrandi est plafonné, l'étiquette d'accessibilité reste complète */
const TEXTE_MAX = 1.2;

const decaler = (date, jours) => {
  const d = new Date(date);
  d.setDate(d.getDate() + jours);
  return d;
};

/**
 * Titres abrégés (abreger.js) : la colonne est trop étroite pour un mot long. Reportée ou annulée,
 * une séance prend la couleur de son statut. Le curseur « maintenant » (trait et point d'action) n'est
 * posé que sur aujourd'hui ; il avance toutes les minutes. Aucun mouvement : lecture seule.
 */
export default function GrilleSemaine({ lundi, seances, onSeance }) {
  const { i18n } = useTranslation();
  const theme = useTheme();
  const margeBas = useMargeOnglets();
  const [maintenant, setMaintenant] = useState(() => maintenantEcole());
  useEffect(() => {
    const id = setInterval(() => setMaintenant(maintenantEcole()), 60_000);
    return () => clearInterval(id);
  }, []);

  const jours = Array.from({ length: JOURS }, (_, i) => decaler(lundi, i));
  const aujourdhui = toLocalISODate(maintenant);
  const valides = seances.filter((s) => s.start && s.end);
  const { debut, fin } = plageHeures(valides);
  const heures = Array.from({ length: fin - debut }, (_, i) => debut + i);
  const langue = i18n.language === 'en' ? 'en-GB' : 'fr-FR';

  return (
    <View className="flex-1">
      {/* En-tête des jours */}
      <View className="flex-row border-b border-filet pb-2">
        <View style={{ width: LARGEUR_HEURES }} />
        {jours.map((j) => {
          const iso = toLocalISODate(j);
          const ceJour = iso === aujourdhui;
          return (
            <View key={iso} className="flex-1 items-center gap-1" accessible accessibilityLabel={j.toLocaleDateString(langue, { weekday: 'long', day: 'numeric', month: 'long' })}>
              <Text className={ceJour ? 'font-demi text-xs capitalize text-lettre' : 'font-texte text-xs capitalize text-lettre-attenuee'} maxFontSizeMultiplier={1.2}>
                {j.toLocaleDateString(langue, { weekday: 'short' }).replace('.', '')}
              </Text>
              <View className={ceJour ? 'h-8 w-8 items-center justify-center rounded-pilule bg-accent' : 'h-8 w-8 items-center justify-center rounded-pilule'}>
                <Text className={ceJour ? 'font-gras text-base text-sur-accent' : 'font-gras text-base text-lettre'} maxFontSizeMultiplier={1.2}>{j.getDate()}</Text>
              </View>
            </View>
          );
        })}
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: margeBas }} scrollIndicatorInsets={{ bottom: margeBas }}>
        <View className="flex-row" style={{ height: heures.length * HEURE }}>
          <View style={{ width: LARGEUR_HEURES }}>
            {heures.map((h) => (
              <Text key={h} className="absolute right-1.5 font-texte text-[11px] text-lettre-attenuee" style={{ top: (h - debut) * HEURE - 7 }} maxFontSizeMultiplier={TEXTE_MAX}>{`${h}h`}</Text>
            ))}
          </View>
          {jours.map((j) => {
            const iso = toLocalISODate(j);
            const duJour = disposer(valides.filter((s) => toLocalISODate(s.start) === iso));
            const maintenantIci = iso === aujourdhui && maintenant.getHours() >= debut && maintenant.getHours() < fin;
            return (
              <View key={iso} className={iso === aujourdhui ? 'flex-1 border-l border-filet bg-accent/5' : 'flex-1 border-l border-filet'}>
                {heures.map((h) => (
                  <View key={h} className="absolute left-0 right-0 h-px bg-filet" style={{ top: (h - debut) * HEURE }} />
                ))}
                {duJour.map(({ s, colonne, colonnes }) => {
                  const statut = estChangee(s.status) ? s.status : null;
                  const couleur = statut ? couleurStatut(theme, statut) : lineColor(s.courseCode);
                  const hauteur = hauteurBloc(s);
                  return (
                    <Pressable
                      key={s.id}
                      onPress={() => onSeance(s)}
                      // Style fixe : le style-fonction d'un Pressable n'était pas appliqué sur téléphone (9 déc.)
                      style={{
                        position: 'absolute',
                        overflow: 'hidden',
                        paddingHorizontal: 4,
                        paddingVertical: 2,
                        top: hautDe(s.start, debut) + 1,
                        height: hauteur,
                        left: `${(100 * colonne) / colonnes}%`,
                        width: `${100 / colonnes}%`,
                        backgroundColor: `${couleur}${theme.sombre ? '40' : '24'}`,
                        borderLeftWidth: 3,
                        borderLeftColor: couleur,
                        borderRadius: 6,
                        opacity: statut === 'annule' ? 0.55 : 1,
                      }}
                      accessibilityRole="button"
                      accessibilityLabel={`${s.startLabel}–${s.endLabel}, ${s.course}${s.room ? `, ${s.room}` : ''}`}
                    >
                      <Text className={statut === 'annule' ? 'font-demi text-[11px] leading-[14px] text-lettre line-through' : 'font-demi text-[11px] leading-[14px] text-lettre'} numberOfLines={Math.max(1, Math.floor(hauteur / 15) - 1)} maxFontSizeMultiplier={TEXTE_MAX}>
                        {abregerCours(s.course)}
                      </Text>
                      {hauteur > 44 ? <Text className="mt-px font-texte text-[10px] leading-[13px] text-lettre" numberOfLines={2} maxFontSizeMultiplier={TEXTE_MAX}>{[s.courseType, s.distanciel ? null : s.room].filter(Boolean).join(', ')}</Text> : null}
                    </Pressable>
                  );
                })}
                {maintenantIci ? (
                  <View className="absolute -left-1 right-0 flex-row items-center" style={{ top: hautDe(maintenant, debut) - 4 }} pointerEvents="none">
                    <View className="h-2 w-2 rounded-pilule bg-accent" />
                    <View className="h-0.5 flex-1 bg-accent" />
                  </View>
                ) : null}
              </View>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}
