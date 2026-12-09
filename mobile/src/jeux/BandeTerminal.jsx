// Rôle : console du jeu Terminal, toujours aux couleurs sombres de la charte.
import { Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { THEMES } from '../theme';

const MONO = Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' });
const NUIT = THEMES.sombre.couleurs;

const TOUCHES = [
  { libelle: 'Tab', action: 'tab' },
  { libelle: '|', texte: ' | ' },
  { libelle: '>', texte: ' > ' },
  { libelle: '~', texte: '~' },
  { libelle: '/', texte: '/' },
  { libelle: '↑', action: 'derniere' },
];

const ligne = (couleur, extra) => ({ color: couleur, fontFamily: MONO, fontSize: 13, lineHeight: 19, ...extra });

/** Touches de raccourci et saisie. Les touches se répètent : pas d'animation à l'appui. */
export default function BandeTerminal({ lignes, invite, saisie, onSaisie, onExecuter, champ, ecran, onTouche, margeBas, selection, libelleSaisie, libelleDerniere }) {
  return (
    <View className="p-1.5" style={{ backgroundColor: NUIT.cellule, paddingBottom: margeBas + 6 }}>
      <ScrollView
        ref={ecran}
        style={{ height: 220, backgroundColor: NUIT.fond, paddingHorizontal: 10, paddingVertical: 8 }}
        className="rounded-commande"
        onContentSizeChange={() => ecran.current?.scrollToEnd({ animated: false })}
        keyboardShouldPersistTaps="handled"
        accessibilityLiveRegion="polite"
      >
        {lignes.map((l, i) => (
          <Text key={i} selectable style={ligne(l.type === 'erreur' ? NUIT.lettreAttenuee : NUIT.lettre, l.type === 'erreur' ? { fontStyle: 'italic' } : undefined)}>
            {l.type === 'commande' ? <Text style={ligne(NUIT.lettreAttenuee)}>{`${l.invite} `}</Text> : null}
            {l.texte}
          </Text>
        ))}
        <View className="flex-row items-center gap-1.5">
          <Text numberOfLines={1} style={ligne(NUIT.lettreAttenuee)}>{invite}</Text>
          <TextInput
            ref={champ}
            value={saisie}
            onChangeText={onSaisie}
            onSubmitEditing={onExecuter}
            submitBehavior="submit"
            returnKeyType="send"
            autoCapitalize="none"
            autoCorrect={false}
            spellCheck={false}
            style={[ligne(NUIT.lettre), { flex: 1, padding: 0, minHeight: 32 }]}
            selectionColor={selection}
            accessibilityLabel={libelleSaisie}
          />
        </View>
      </ScrollView>
      <View className="flex-row gap-1.5 pt-1.5">
        {TOUCHES.map((touche) => (
          <Pressable
            key={touche.libelle}
            onPress={() => onTouche(touche)}
            className="h-10 flex-1 items-center justify-center rounded-commande"
            style={{ backgroundColor: NUIT.cellule }}
            accessibilityRole="button"
            accessibilityLabel={touche.action === 'derniere' ? libelleDerniere : touche.libelle}
          >
            <Text style={{ color: NUIT.lettre, fontFamily: MONO, fontSize: 15 }}>{touche.libelle}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
