// Rôle : documents à reprendre et grille de couvertures de la Bibliothèque.
import { ScrollView, Text, useWindowDimensions, View } from 'react-native';
import CarteDocument from './CarteDocument';

const MARGE = 16;
const ECART = 16;

function Titre({ children }) {
  return <Text className="px-4 pb-2 font-gras text-lg text-lettre" accessibilityRole="header">{children}</Text>;
}

export function Reprendre({ documents, onOuvrir, t }) {
  if (!documents.length) return null;
  return (
    <View className="mt-4">
      <Titre>{t('app.bibliotheque.reprendre')}</Titre>
      <ScrollView horizontal contentContainerStyle={{ gap: ECART, paddingHorizontal: MARGE, paddingBottom: 4 }} keyboardShouldPersistTaps="handled">
        {documents.map((document) => (
          <View key={document.uid} className="w-44">
            <CarteDocument document={document} onOuvrir={() => onOuvrir(document)} t={t} />
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

export default function GrilleDocuments({ documents, titre, retrait, onOuvrir, onRetirer, t }) {
  const { width } = useWindowDimensions();
  const colonnes = width > 600 ? 3 : 2;
  const largeurCarte = Math.floor((width - 2 * MARGE - (colonnes - 1) * ECART) / colonnes);

  if (!documents.length) return null;
  return (
    <View className="mt-4">
      {titre ? <Titre>{titre}</Titre> : null}
      <View className="flex-row flex-wrap" style={{ gap: ECART, paddingHorizontal: MARGE }}>
        {documents.map((document) => (
          <View key={document.uid} style={{ width: largeurCarte }}>
            <CarteDocument
              document={document}
              onOuvrir={() => onOuvrir(document)}
              onRetirer={() => onRetirer(document)}
              retrait={retrait.enCours === document.uid}
              echec={retrait.echec === document.uid}
              t={t}
            />
          </View>
        ))}
      </View>
    </View>
  );
}
