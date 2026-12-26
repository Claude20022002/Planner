// Rôle : carte d'une séance du Planning (avenant 2, § 10) : teinte légère de la couleur du cours, cours, lieu et enseignant, heures à droite ; l'état seulement s'il sort de l'ordinaire. Pour l'enseignant, un bouton ouvre les actions de la séance (MOB-16, lot 1b) sans changer le parcours étudiant : il est à côté de la zone touchable de la carte, dans la même rangée et le même cadre, pour que le lecteur d'écran l'atteigne.
import { useState } from 'react';
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import EllipsisVertical from 'lucide-react-native/icons/ellipsis-vertical';
import MapPin from 'lucide-react-native/icons/map-pin';
import UserRound from 'lucide-react-native/icons/user-round';
import { estChangee } from '../../../shared/session.js';
import { useAuth } from '../auth/AuthContext';
import ActionsSeance from '../enseignant/seance/ActionsSeance';
import { textesSeance, titreSeance } from '../enseignant/seance/textes';
import { deA, heure } from '../quand';
import useMaintenant from '../hooks/useMaintenant';
import { CIBLE_TACTILE, couleurStatut, fondStatut, fondTeinte, lineColor, useTheme } from '../theme';
import Appui from '../ui/Appui';
import Icone from '../ui/Icone';
import { estEnCours, lieuSeance, nAPasLieu } from './lieu';

/**
 * La séance en cours est cernée de la couleur d'action et porte une pastille « En cours » ; une
 * séance qui n'a pas lieu à sa date est grisée et dite « Reportée », ni barrée ni rouge (chef, 26 déc.). `groupee` : une ligne d'un Groupe (accueil), qui porte l'arrondi et les filets ;
 * la pastille dit seule « En cours », et la teinte du cours est plus légère pour laisser la vedette en premier (avenant 5,
 * § 3.3). Le texte de l'étiquette d'accessibilité dit tout, l'état compris.
 */
/** Opacité de la teinte du cours, en hexadécimal : plus légère dans un Groupe de l'accueil, où la vedette doit dominer */
const teinte = (sombre, groupee) => {
  if (groupee) return sombre ? '1A' : '0C';
  return sombre ? '33' : '18';
};

export default function CarteSeance({ seance: s, onPress, groupee = false }) {
  const { t, i18n } = useTranslation();
  const theme = useTheme();
  const { couleurs } = theme;
  const { role } = useAuth() ?? {};
  const enseignant = role === 'enseignant';
  const tx = textesSeance(i18n.language);
  const [actions, setActions] = useState(false);
  const grisee = nAPasLieu(s);
  // La pastille d'une carte grisée est neutre ; celle d'un report à une date connue garde sa couleur
  const couleurPastille = grisee ? couleurs.lettreAttenuee : couleurStatut(theme, s.status);
  const fondPastille = grisee ? couleurs.cellule : fondStatut(theme, s.status);
  const special = estChangee(s.status);
  const enCours = estEnCours(s, useMaintenant([s]));
  const lieu = lieuSeance(s, t);
  // Le cadre (teinte, filet, arrondi) porte la rangée ; la marge intérieure est dans la zone touchable de la carte
  const cadre = groupee ? '' : `mx-4 mb-2 rounded-petit border ${enCours ? 'border-accent' : 'border-transparent'}`;
  const marge = groupee ? 'px-4 py-3' : 'p-3';
  const etat = special ? t(`status.${s.status}`) : enCours ? t('app.semaine.enCours') : null;
  return (
    <>
    <View className={`flex-row items-center ${cadre}`} style={{ borderCurve: 'continuous', backgroundColor: grisee ? fondTeinte(theme, couleurs.lettreAttenuee) : `${lineColor(s.courseCode)}${teinte(theme.sombre, groupee)}` }}>
    <Appui
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${deA(s.startLabel, s.endLabel, i18n.language, { majuscule: true })}, ${s.course}${s.courseType ? `, ${s.courseType}` : ''}${lieu ? `, ${lieu}` : ''}${s.teacher ? `, ${s.teacher}` : ''}${etat ? `, ${etat}` : ''}`}
      exterieur="flex-1"
      className={`min-h-[72px] flex-row items-center gap-3 ${marge}`}
    >
      <View className="flex-1 gap-1">
        <Text className={grisee ? 'font-demi text-base text-lettre-attenuee' : 'font-demi text-base text-lettre'} numberOfLines={2}>
          {s.course}
        </Text>
        {s.courseType ? <Text className="font-texte text-sm text-lettre-attenuee">{s.courseType}</Text> : null}
        {lieu ? <Ligne icone={MapPin} texte={lieu} couleur={couleurs.lettreAttenuee} /> : null}
        {s.teacher ? <Ligne icone={UserRound} texte={s.teacher} couleur={couleurs.lettreAttenuee} /> : null}
      </View>
      {/* Heures à droite (chef, 9 déc.), l'état éventuel dessous */}
      <View className="items-end self-start gap-1">
        <Text className={grisee ? 'font-gras text-base text-lettre-attenuee' : 'font-gras text-base text-lettre'} style={{ fontVariant: ['tabular-nums'] }}>{heure(s.startLabel, i18n.language)}</Text>
        <Text className="font-texte text-sm text-lettre-attenuee" style={{ fontVariant: ['tabular-nums'] }}>{heure(s.endLabel, i18n.language)}</Text>
        {etat ? (
          <View className={special ? 'mt-1 rounded-pilule px-2 py-1' : 'mt-1 rounded-pilule bg-accent px-2 py-1'} style={special ? { backgroundColor: fondPastille } : null}>
            <Text className={special ? 'font-demi text-xs' : 'font-demi text-xs text-sur-accent'} style={special ? { color: couleurPastille } : null} maxFontSizeMultiplier={1.3}>
              {etat}
            </Text>
          </View>
        ) : null}
      </View>
    </Appui>
      {/* Actions de la séance (MOB-16, lot 1b) : un bouton nommé, à côté de la zone de la carte et non dedans (M1) */}
      {enseignant ? (
        <Appui
          onPress={() => setActions(true)}
          accessibilityRole="button"
          accessibilityLabel={`${tx.actions}, ${titreSeance(s)}`}
          style={{ width: CIBLE_TACTILE, height: CIBLE_TACTILE }}
          className="items-center justify-center rounded-pilule"
          exterieur="me-1"
        >
          <Icone de={EllipsisVertical} taille={20} couleur={couleurs.lettreAttenuee} />
        </Appui>
      ) : null}
    </View>
    {enseignant && actions ? <ActionsSeance seance={s} fermer={() => setActions(false)} /> : null}
    </>
  );
}

function Ligne({ icone, texte, couleur }) {
  return (
    <View className="flex-row items-center gap-1">
      <Icone de={icone} taille={14} couleur={couleur} />
      <Text className="flex-1 font-texte text-sm text-lettre-attenuee" numberOfLines={1}>{texte}</Text>
    </View>
  );
}
