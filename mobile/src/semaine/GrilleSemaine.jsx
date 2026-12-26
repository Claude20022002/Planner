// Rôle : semaine en grille horaire du Planning (avenant 2, § 10) : une colonne par jour, blocs arrondis aux couleurs des cours, curseur « maintenant ».
import { Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { useTranslation } from 'react-i18next';
import { estChangee, toLocalISODate } from '../../../shared/session.js';
import { deA, douzeHeures, heure } from '../quand';
import useMaintenant from '../hooks/useMaintenant';
import { couleurStatut, fondTeinte, lineColor, useTheme } from '../theme';
import { useMargeOnglets } from '../verre/Verre';
import { abregerCours } from './abreger';
import { HEURE, LARGEUR_HEURES, LARGEUR_HEURES_12, MARGE_BLOC, disposer, hautDe, hauteurBloc, largeurJour, lettresParMot, lignesDetail, nombreJours, plageHeures, tailleTitre } from './disposition';
import { nAPasLieu } from './lieu';

/** Blocs de hauteur fixe (une heure = HEURE points) : le texte agrandi est plafonné, l'étiquette d'accessibilité reste complète */
const TEXTE_MAX = 1.2;

const decaler = (date, jours) => {
  const d = new Date(date);
  d.setDate(d.getDate() + jours);
  return d;
};

/**
 * Du lundi au vendredi, et le samedi s'il a une séance. Titres abrégés (abreger.js) selon la largeur
 * du bloc, pour qu'aucun mot ne soit coupé au milieu. Reportée à une date
 * connue, une séance prend la couleur de son statut ; si elle n'a pas lieu à sa date, son bloc est gris et porte
 * « Reportée ». Le curseur « maintenant » (trait et point d'action) n'est posé que sur aujourd'hui ; il avance à la prochaine borne, au plus tard chaque minute. Aucun mouvement : lecture seule.
 */
export default function GrilleSemaine({ lundi, seances, onSeance }) {
  const { t, i18n } = useTranslation();
  const theme = useTheme();
  const margeBas = useMargeOnglets();
  const { width: largeurEcran, fontScale } = useWindowDimensions();
  // Texte des blocs : agrandi comme le réglage du téléphone, jusqu'à 1,2 ; taille et interligne posées ici
  // (avec maxFontSizeMultiplier, Android agrandissait l'interligne sans plafond, et les mots se recoupaient)
  const echelle = Math.min(Math.max(fontScale || 1, 1), TEXTE_MAX);
  const maintenant = useMaintenant(seances);

  const valides = seances.filter((s) => s.start && s.end);
  const nbJours = nombreJours(valides);
  const largeurHeures = douzeHeures(i18n.language) ? LARGEUR_HEURES_12 : LARGEUR_HEURES;
  const colonneJour = largeurJour(largeurEcran, nbJours, largeurHeures);
  const jours = Array.from({ length: nbJours }, (_, i) => decaler(lundi, i));
  const aujourdhui = toLocalISODate(maintenant);
  const { debut, fin } = plageHeures(valides);
  const heures = Array.from({ length: fin - debut }, (_, i) => debut + i);
  const langue = i18n.language === 'en' ? 'en-GB' : 'fr-FR';

  return (
    <View className="flex-1">
      {/* En-tête des jours */}
      <View className="flex-row border-b border-filet pb-2">
        <View style={{ width: largeurHeures }} />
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

      {/* Marge du haut : le libellé de la première heure (« 8 h ») déborde de 7 points au-dessus de son trait */}
      <ScrollView contentContainerStyle={{ paddingTop: 8, paddingBottom: margeBas }} scrollIndicatorInsets={{ bottom: margeBas }}>
        <View className="flex-row" style={{ height: heures.length * HEURE }}>
          <View style={{ width: largeurHeures }}>
            {heures.map((h) => (
              <Text key={h} className="absolute end-1.5 font-texte text-xs text-lettre-attenuee" style={{ top: (h - debut) * HEURE - 7 }} maxFontSizeMultiplier={TEXTE_MAX}>{heure(`${h}:00`, i18n.language)}</Text>
            ))}
          </View>
          {jours.map((j) => {
            const iso = toLocalISODate(j);
            const duJour = disposer(valides.filter((s) => toLocalISODate(s.start) === iso));
            const maintenantIci = iso === aujourdhui && maintenant.getHours() >= debut && maintenant.getHours() < fin;
            return (
              <View key={iso} className={iso === aujourdhui ? 'flex-1 border-filet bg-accent/5' : 'flex-1 border-filet'} style={{ borderStartWidth: 1 }}>
                {heures.map((h) => (
                  <View key={h} className="absolute start-0 end-0 h-px bg-filet" style={{ top: (h - debut) * HEURE }} />
                ))}
                {duJour.map(({ s, colonne, colonnes }) => {
                  const statut = estChangee(s.status) ? s.status : null;
                  const grisee = nAPasLieu(s);
                  const couleur = statut ? couleurStatut(theme, statut) : lineColor(s.courseCode);
                  const hauteur = hauteurBloc(s);
                  const largeurBloc = colonneJour / colonnes;
                  const taille = tailleTitre(largeurBloc) * echelle;
                  const ligneTitre = taille + 3 * echelle;
                  const ligneDetail = 15 * echelle;
                  // Le type et la salle chacun sur sa ligne : un « G-AMPHI2 » trop long finit par « … », sans être coupé en deux
                  // Grisé, la mention prend leur place, dès qu'une ligne de titre tient au-dessus
                  const details = grisee
                    ? [t(`status.${statut}`)].slice(0, hauteur - 4 >= ligneTitre + ligneDetail ? 1 : 0)
                    : [s.distanciel ? null : s.room, s.courseType].filter(Boolean).slice(0, lignesDetail(hauteur, ligneTitre, ligneDetail));
                  const encre = grisee ? 'text-lettre-attenuee' : 'text-lettre';
                  return (
                    <Pressable
                      key={s.id}
                      onPress={() => onSeance(s)}
                      // Style fixe : le style-fonction d'un Pressable n'était pas appliqué sur téléphone (9 déc.)
                      style={{
                        position: 'absolute',
                        overflow: 'hidden',
                        paddingHorizontal: MARGE_BLOC,
                        paddingVertical: 2,
                        top: hautDe(s.start, debut) + 1,
                        height: hauteur,
                        start: `${(100 * colonne) / colonnes}%`,
                        width: `${100 / colonnes}%`,
                        backgroundColor: grisee ? fondTeinte(theme, theme.couleurs.lettreAttenuee) : `${couleur}${theme.sombre ? '40' : '24'}`,
                        borderRadius: 6,
                      }}
                      accessibilityRole="button"
                      accessibilityLabel={`${deA(s.startLabel, s.endLabel, i18n.language, { majuscule: true })}, ${s.course}${s.room ? `, ${s.room}` : ''}${statut ? `, ${t(`status.${statut}`)}` : ''}`}
                    >
                      <Text
                        className={`font-demi ${encre}`}
                        style={{ fontSize: taille, lineHeight: ligneTitre }}
                        numberOfLines={Math.max(1, Math.floor((hauteur - 4 - ligneDetail * details.length) / ligneTitre))}
                        textBreakStrategy="simple"
                        allowFontScaling={false}
                      >
                        {abregerCours(s.course, lettresParMot(largeurBloc, echelle))}
                      </Text>
                      {details.map((d) => (
                        <Text key={d} className={`mt-px font-texte ${encre}`} style={{ fontSize: 11 * echelle, lineHeight: 14 * echelle }} numberOfLines={1} allowFontScaling={false}>{d}</Text>
                      ))}
                    </Pressable>
                  );
                })}
                {maintenantIci ? (
                  <View className="absolute -start-1 end-0 flex-row items-center" style={{ top: hautDe(maintenant, debut) - 4 }} pointerEvents="none">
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
