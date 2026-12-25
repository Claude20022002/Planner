// Rôle : une ligne de Mes services (MOB-23, lot 2), comme sur le site : module et type, co-enseignement, repères, groupes, heures et effectif ; « Accepter » et « Refuser » pour un service proposé seulement.
import { Text, View } from 'react-native';
import Appui from '../../ui/Appui';
import { effectifService, groupesService, heuresService, nomService, repereService, typeService } from './regles';

export const nombreCourt = (n, langue) => String(Math.round(Number(n || 0) * 10) / 10).replace('.', (langue || '').startsWith('en') ? '.' : ',');

const BOUTON = 'min-h-12 min-w-12 items-center justify-center rounded-petit px-4';

export default function CarteService({ service, tx, langue, empile, envoi, onAccepter, onRefuser }) {
  const nom = nomService(service);
  const type = typeService(service);
  const quoi = [nom, type].filter(Boolean).join(', ');
  const propose = service?.statut_service === 'propose';
  const groupes = groupesService(service);
  return (
    <View className="gap-2 border-b border-filet px-4 py-3">
      <View className="flex-row flex-wrap items-center gap-2">
        <Text className="font-demi text-base text-lettre">{nom}</Text>
        {type ? <Text className="font-gras text-base text-lettre">{type}</Text> : null}
        {service?.role === 'co_enseignant' ? <Text className="rounded-pilule bg-cellule px-2 py-1 font-texte text-sm text-lettre">{tx.co}</Text> : null}
      </View>
      {repereService(service) ? <Text className="font-texte text-sm text-lettre-attenuee">{repereService(service)}</Text> : null}
      {groupes ? <Text className="font-texte text-base text-lettre">{groupes}</Text> : null}
      <Text className="font-texte text-sm text-lettre-attenuee">
        {`${tx.heures(nombreCourt(heuresService(service), langue))} · ${tx.etudiants(effectifService(service))}`}
      </Text>
      {service?.statut_service === 'refuse' && service?.motif_refus ? (
        <Text className="font-texte text-sm text-lettre-attenuee">{tx.refusParce(service.motif_refus)}</Text>
      ) : null}
      {propose ? (
        <View className={empile ? 'gap-2' : 'flex-row gap-2'}>
          <Appui
            onPress={onRefuser}
            disabled={envoi}
            accessibilityRole="button"
            accessibilityLabel={tx.refuserQuoi(quoi)}
            accessibilityState={{ disabled: envoi }}
            className={`${BOUTON} border border-filet`}
          >
            <Text className="font-demi text-base text-lettre">{tx.refuser}</Text>
          </Appui>
          <Appui
            onPress={onAccepter}
            disabled={envoi}
            haptique
            accessibilityRole="button"
            accessibilityLabel={tx.accepterQuoi(quoi)}
            accessibilityState={{ disabled: envoi, busy: envoi }}
            className={`${BOUTON} bg-accent`}
          >
            <Text className="font-demi text-base text-sur-accent">{tx.accepter}</Text>
          </Appui>
        </View>
      ) : null}
    </View>
  );
}
