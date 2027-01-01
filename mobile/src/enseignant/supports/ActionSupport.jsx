// Rôle : présenter les actions secondaires des supports avec les mêmes cibles tactiles.
import { Text } from 'react-native';
import Appui from '../../ui/Appui';

export default function ActionSupport({ titre, nom = titre, onPress, ...props }) {
  return (
    <Appui
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={nom}
      exterieur="self-start max-w-full"
      className="min-h-12 justify-center rounded-petit border border-filet px-4 py-2"
      {...props}
    >
      <Text className="font-demi text-base text-lettre">{titre}</Text>
    </Appui>
  );
}
