// Rôle : contrôles d'une simulation (grille, tableaux, champs), avec des cibles tactiles.
import { Text, TextInput, View } from 'react-native';
import { caseRobot, champsSimulation, resumeSimulation, tableauxSimulation } from '../../../shared/simulations/presentation.js';
import { useTheme } from '../theme';
import Appui from '../ui/Appui';
import { SAISIE } from '../ui/saisie';

export function BoutonSimulation({ children, onPress, disabled = false, selected = false }) {
  return (
    <Appui
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled, selected }}
      className={`min-h-12 min-w-12 justify-center rounded-commande border px-3 py-3 ${selected ? 'border-lettre bg-cellule' : 'border-filet'} ${disabled ? 'opacity-50' : ''}`}
    >
      <Text className="font-texte text-base leading-6 text-lettre">{children}</Text>
    </Appui>
  );
}

export default function AtelierSimulation({ jeu, defi, etat, session, t, texte = (v) => (typeof v === 'string' ? v : v?.fr ?? '') }) {
  const { couleurs } = useTheme();
  const { resultat, valeurs, occupe } = etat;
  const programme = valeurs.programme ?? '';
  return (
    <View className="gap-4">
      {jeu.moteur === 'robot' ? (
        <View>
          <Text className="mb-2 font-demi text-lg text-lettre" accessibilityRole="header">{t('grille')}</Text>
          {Array.from({ length: defi.taille }, (_, y) => (
            <View key={y} className="flex-row">
              {Array.from({ length: defi.taille }, (_, x) => {
                const c = caseRobot(defi, x, y, resultat, t);
                return (
                  <View key={x} accessible accessibilityLabel={c.label} className="min-h-11 flex-1 items-center justify-center border border-filet">
                    <Text className="font-texte text-base text-lettre">{c.symbole || '–'}</Text>
                  </View>
                );
              })}
            </View>
          ))}
          <Text className="font-texte text-base leading-6 text-lettre">{t('legende')}</Text>
        </View>
      ) : null}
      {jeu.moteur === 'stock' ? (
        <View>
          <Text className="font-texte text-base leading-6 text-lettre">{t('stockInfos', defi)}</Text>
          <Text className="font-texte text-base leading-6 text-lettre">{t('stockRegles')}</Text>
        </View>
      ) : null}
      {tableauxSimulation(jeu, defi, resultat, t, 'fr', texte).map((table) => (
        <View key={table.titre}>
          <Text className="mb-2 font-demi text-lg text-lettre" accessibilityRole="header">{table.titre}</Text>
          {table.lignes.map((ligne, i) => (
            <View key={i} className="gap-1 border-b border-filet py-2">
              {ligne.map((v, j) => (
                <Text key={table.colonnes[j]} className="font-texte text-base leading-6 text-lettre">{table.colonnes[j]}: {v}</Text>
              ))}
            </View>
          ))}
        </View>
      ))}
      {champsSimulation(jeu, defi, t, 'fr', texte).map((champ) => (
        <View key={champ.cle} className="gap-1">
          <Text className="font-texte text-base text-lettre">{champ.label}</Text>
          <TextInput
            accessibilityLabel={champ.label}
            value={valeurs[champ.cle] ?? ''}
            editable={!occupe}
            onChangeText={(v) => session.saisir(champ.cle, v)}
            className="min-h-12 rounded-commande border border-lettre-attenuee px-3 font-texte text-lettre"
            style={SAISIE}
            placeholderTextColor={couleurs.lettreAttenuee}
            inputMode={champ.texte ? 'text' : 'numeric'}
            maxLength={champ.texte ? 160 : 3}
            autoCapitalize={champ.texte ? 'characters' : 'none'}
            autoCorrect={false}
          />
          {(champ.aide || champ.texte) ? <Text className="font-texte text-base leading-6 text-lettre">{champ.aide ?? t('programmeAide')}</Text> : null}
        </View>
      ))}
      {jeu.moteur === 'robot' ? (
        <View className="flex-row flex-wrap gap-2">
          {['N', 'E', 'S', 'W'].map((d) => (
            <BoutonSimulation key={d} disabled={occupe || programme.replace(/\s/g, '').length >= 40} onPress={() => session.saisir('programme', `${programme}${d}`)}>{t(d)}</BoutonSimulation>
          ))}
          <BoutonSimulation disabled={occupe || !programme} onPress={() => session.saisir('programme', programme.trimEnd().slice(0, -1))}>{t('effacer')}</BoutonSimulation>
        </View>
      ) : null}
      {resultat ? <Text className="font-texte text-base leading-6 text-lettre">{resumeSimulation(jeu, defi, resultat, t)}</Text> : null}
    </View>
  );
}
