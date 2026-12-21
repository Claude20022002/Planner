// Rôle : une ligne d'appel (MOB-02) : le nom, l'état écrit et sa couleur, puis trois choix au toucher (aucun glisser). Un statut se retouche.
import { useState } from 'react';
import { Text, View } from 'react-native';
import Check from 'lucide-react-native/icons/circle-check';
import CircleDashed from 'lucide-react-native/icons/circle-dashed';
import CircleX from 'lucide-react-native/icons/circle-x';
import Clock from 'lucide-react-native/icons/clock';
import ChevronDown from 'lucide-react-native/icons/chevron-down';
import ChevronUp from 'lucide-react-native/icons/chevron-up';
import { useTheme } from '../theme';
import Appui from '../ui/Appui';
import Icone from '../ui/Icone';
import { STATUTS_APPEL, statutDe } from './statuts';

// L'icône ne fait que renforcer l'état, toujours écrit à côté (leçon L2)
const ICONES = { present: Check, retard: Clock, absent: CircleX };

/**
 * La ligne entière est la cible : elle ouvre les trois choix, qui se referment sur le choix fait.
 * Le nom lu par le lecteur d'écran porte l'état (« Nom, Prénom, Présent »).
 *
 * Hors ligne (MOB-08), l'écran passe le statut lui-même : `null` veut dire « pas encore renseigné »,
 * ce qui n'est pas une absence (seule une absence touchée en est une).
 */
export default function LigneEtudiant({ etudiant, changer, statut: statutDonne, desactive = false, enAttente = false, provisoire = false, tx }) {
  const { couleurs } = useTheme();
  const [ouvert, setOuvert] = useState(false);
  const statut = statutDonne === undefined ? statutDe(etudiant) : statutDonne;
  const couleur = statut === 'present' ? couleurs.enCours : statut === 'retard' ? couleurs.reporte : statut === 'absent' ? couleurs.annule : couleurs.lettreAttenuee;
  const nom = `${etudiant.prenom ?? ''} ${etudiant.nom ?? ''}`.trim();
  const etat = statut === null ? tx.appel.aRenseigner : tx.appel.statuts[statut];
  const marque = provisoire ? tx.horsLigne?.provisoireTag : null;

  return (
    <View className="border-b border-filet">
      <Appui
        onPress={() => setOuvert((o) => !o)}
        disabled={desactive}
        className="min-h-14 flex-row items-center gap-3 ps-4 pe-3"
        accessibilityRole="button"
        accessibilityState={{ expanded: ouvert, disabled: desactive, busy: enAttente }}
        accessibilityLabel={`${nom}, ${etat}${marque ? `, ${marque}` : ''}`}
        accessibilityHint={tx.appel.ligneAide}
      >
        <Icone de={ICONES[statut] ?? CircleDashed} taille={22} couleur={couleur} />
        <View className="flex-1">
          <Text className="font-texte text-base text-lettre" numberOfLines={1} maxFontSizeMultiplier={1.4}>
            {nom}
          </Text>
          {marque ? (
            <Text className="font-demi text-xs" style={{ color: couleurs.reporte }} maxFontSizeMultiplier={1.4}>
              {marque}
            </Text>
          ) : null}
        </View>
        <Text className="font-demi text-xs" style={{ color: couleur }} maxFontSizeMultiplier={1.4}>
          {etat}
        </Text>
        <Icone de={ouvert ? ChevronUp : ChevronDown} taille={20} couleur={couleurs.lettreAttenuee} />
      </Appui>
      {ouvert ? (
        <View className="flex-row gap-2 ps-4 pe-3 pb-3" accessibilityRole="radiogroup" accessibilityLabel={nom}>
          {STATUTS_APPEL.map((choix) => (
            <Appui
              key={choix}
              exterieur="flex-1"
              onPress={() => {
                setOuvert(false);
                if (choix !== statut) changer(choix);
              }}
              disabled={desactive}
              className={
                choix === statut
                  ? 'min-h-12 items-center justify-center rounded-petit border border-accent bg-accent px-2'
                  : 'min-h-12 items-center justify-center rounded-petit border border-filet px-2'
              }
              accessibilityRole="radio"
              accessibilityState={{ checked: choix === statut, disabled: desactive }}
              accessibilityLabel={tx.appel.marquer(tx.appel.statuts[choix])}
            >
              <Text className={choix === statut ? 'font-demi text-sm text-sur-accent' : 'font-demi text-sm text-lettre'}>
                {tx.appel.statuts[choix]}
              </Text>
            </Appui>
          ))}
        </View>
      ) : null}
    </View>
  );
}