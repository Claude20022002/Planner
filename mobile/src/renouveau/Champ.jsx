// Rôle : champ de saisie du renouveau : libellé au-dessus, bord d'un pixel (3:1), rayon 10, 48 px de haut,
// aide et message d'erreur sous le champ. `secret` masque la saisie et propose de l'afficher.
import { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import Texte from './Texte';
import { ICONES } from './icones';
import { ESPACES, HAUTEURS, POLICES, RAYONS, TRAITS } from './jetons';
import { useTheme } from './Theme';

/**
 * `libelle` : le nom du champ (traduit) ; `aide` : une précision sous le champ ; `erreur` : le message
 * d'erreur (traduit) ; `secret` : un mot de passe ; `afficher` et `masquer` : les noms accessibles du
 * bouton qui montre ou cache la saisie.
 */
export default function Champ({ libelle, aide, erreur, secret = false, afficher, masquer, style, ...props }) {
  const theme = useTheme();
  const [visible, setVisible] = useState(false);
  const [focus, setFocus] = useState(false);
  const bord = erreur ? theme.statuts.annule.texte : focus ? theme.focus : theme.bord;
  const Oeil = visible ? ICONES.oeilBarre : ICONES.oeil;
  return (
    <View style={[{ gap: ESPACES[1] }, style]}>
      <Texte variante="secondaire" role="lettreDouce">
        {libelle}
      </Texte>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          minHeight: HAUTEURS.champ,
          paddingHorizontal: ESPACES[3],
          borderWidth: TRAITS.bord,
          borderColor: bord,
          borderRadius: RAYONS.commande,
          backgroundColor: theme.fiche,
        }}
      >
        <TextInput
          style={{ flex: 1, paddingVertical: ESPACES[2], fontFamily: POLICES.normale, fontSize: 16, color: theme.lettre }}
          secureTextEntry={secret && !visible}
          placeholderTextColor={theme.lettreDouce}
          onFocus={() => setFocus(true)}
          onBlur={() => setFocus(false)}
          accessibilityLabel={libelle}
          {...props}
        />
        {secret ? (
          <Pressable
            onPress={() => setVisible((avant) => !avant)}
            accessibilityRole="button"
            accessibilityLabel={visible ? masquer : afficher}
            style={{
              minWidth: HAUTEURS.cibleSecondaire,
              minHeight: HAUTEURS.cibleSecondaire,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Oeil size={20} color={theme.lettreDouce} accessibilityElementsHidden importantForAccessibility="no" />
          </Pressable>
        ) : null}
      </View>
      {erreur ? (
        <Texte variante="legende" teinte={theme.statuts.annule.texte}>
          {erreur}
        </Texte>
      ) : null}
      {!erreur && aide ? (
        <Texte variante="legende" role="lettreDouce">
          {aide}
        </Texte>
      ) : null}
    </View>
  );
}
