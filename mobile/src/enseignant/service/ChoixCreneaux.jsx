// Rôle : choisir les créneaux d'une déclaration (MOB-23) : les jours en cases, puis un bloc par jour coché avec « Toute la journée » et ses heures ; « Mêmes heures » recopie le premier jour rempli.
import { Text, View } from 'react-native';
import Check from 'lucide-react-native/icons/check';
import Minus from 'lucide-react-native/icons/minus';
import { Libelle } from '../../formulaire/ChampTexte';
import { deA } from '../../quand';
import { useTheme } from '../../theme';
import Appui from '../../ui/Appui';
import Icone from '../../ui/Icone';
import { basculerHeure, basculerJour, basculerJournee, etatJournee, jourModele, joursChoisis, recopierHeures } from './selection';

/** Une ligne à cocher. `etat` : true, false ou 'mixed' ; `mention` : pourquoi elle ne se coche pas. */
function Case({ nom, libelle, etat, mention, desactive = false, fort = false, onPress }) {
  const { couleurs } = useTheme();
  const plein = etat !== false;
  return (
    <Appui
      onPress={onPress}
      disabled={desactive}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: etat, disabled: desactive }}
      accessibilityLabel={[libelle, mention].filter(Boolean).join(', ')}
      className="min-h-12 flex-row items-center gap-3 px-3 py-2"
    >
      <View className="flex-1">
        <Text className={`${fort ? 'font-demi' : 'font-texte'} text-base ${desactive ? 'text-lettre-attenuee' : 'text-lettre'}`}>{nom}</Text>
        {mention ? <Text className="font-texte text-sm leading-5 text-lettre-attenuee">{mention}</Text> : null}
      </View>
      {desactive ? null : (
        <View className={`h-6 w-6 items-center justify-center rounded-petit border-2 ${plein ? 'border-accent bg-accent' : 'border-lettre'}`}>
          {plein ? <Icone de={etat === 'mixed' ? Minus : Check} taille={16} couleur={couleurs.surAccent} /> : null}
        </View>
      )}
    </Appui>
  );
}

function Jour({ nom, coche, onPress }) {
  const { couleurs } = useTheme();
  return (
    <Appui
      onPress={onPress}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: coche }}
      accessibilityLabel={nom}
      className={`min-h-12 flex-row items-center gap-2 rounded-pilule border px-3 ${coche ? 'border-accent bg-accent' : 'border-filet'}`}
    >
      {coche ? <Icone de={Check} taille={16} couleur={couleurs.surAccent} /> : null}
      <Text className={`font-demi text-sm ${coche ? 'text-sur-accent' : 'text-lettre'}`}>{nom}</Text>
    </Appui>
  );
}

/** « Déjà déclaré : disponible », « indisponible », ou le vœu */
const mentionDe = (existante, tx) => {
  if (!existante) return '';
  if (!existante.disponible) return tx.dejaDeclare(tx.indisponible);
  const voeu = existante.preference && existante.preference !== 'neutre' ? tx.voeux[existante.preference] : '';
  return tx.dejaDeclare([tx.disponible, voeu].filter(Boolean).join(', '));
};

/** `grille` : [{ jour, liste }] ; `pris` : { id_creneau: déclaration existante } ; `onChanger` reçoit la sélection entière. */
export default function ChoixCreneaux({ grille, selection, pris, tx, langue, onChanger }) {
  const choisis = joursChoisis(selection, grille);
  const modele = jourModele(selection, grille);
  const nomJour = (jour) => tx.jours[jour] ?? jour;
  return (
    <View className="gap-4">
      <View className="gap-1">
        <Libelle>{tx.joursChoix}</Libelle>
        <View className="flex-row flex-wrap gap-2">
          {grille.map((g) => <Jour key={g.jour} nom={nomJour(g.jour)} coche={selection.jours.includes(g.jour)} onPress={() => onChanger(basculerJour(selection, g))} />)}
        </View>
      </View>
      {choisis.map((g) => {
        const nom = nomJour(g.jour);
        const journee = etatJournee(selection, g, pris);
        return (
          <View key={g.jour} className="gap-1">
            <Text className="font-demi text-base text-lettre" accessibilityRole="header">{nom}</Text>
            <View className="rounded-commande border border-filet bg-cellule">
              {journee === null ? null : (
                <Case fort nom={tx.touteLaJournee} libelle={`${nom}, ${tx.touteLaJournee}`} etat={journee} onPress={() => onChanger(basculerJournee(selection, g, pris))} />
              )}
              {g.liste.map((c) => (
                <Case
                  key={c.id_creneau}
                  nom={deA(c.heure_debut, c.heure_fin, langue, { majuscule: true })}
                  libelle={`${nom}, ${deA(c.heure_debut, c.heure_fin, langue)}`}
                  etat={selection.heures.includes(c.id_creneau)}
                  mention={mentionDe(pris[c.id_creneau], tx)}
                  desactive={Boolean(pris[c.id_creneau])}
                  onPress={() => onChanger(basculerHeure(selection, g.jour, c.id_creneau))}
                />
              ))}
            </View>
            {(selection.manques[g.jour] ?? []).map((c) => (
              <Text key={c.id_creneau} className="font-texte text-sm leading-5 text-lettre-attenuee">{tx.pasDeCreneau(deA(c.heure_debut, c.heure_fin, langue), nom)}</Text>
            ))}
          </View>
        );
      })}
      {choisis.some((g) => g.liste.some((c) => pris[c.id_creneau])) ? <Text className="font-texte text-sm leading-5 text-lettre-attenuee">{tx.changerDeclaration}</Text> : null}
      {modele ? (
        <Appui onPress={() => onChanger(recopierHeures(selection, grille, pris))} accessibilityRole="button" accessibilityLabel={tx.memesHeures(nomJour(modele.jour))} className="min-h-12 items-center justify-center rounded-petit border border-filet px-4 py-2">
          <Text className="text-center font-demi text-base text-lettre">{tx.memesHeures(nomJour(modele.jour))}</Text>
        </Appui>
      ) : null}
    </View>
  );
}
