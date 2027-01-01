// Rôle : choisir le jour et l’heure d’un devoir, de la fin des dépôts ou du délai d’un étudiant.
import { useRef, useState } from 'react';
import { Keyboard, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import Clock from 'lucide-react-native/icons/clock';
import { aujourdhui } from '../../../../shared/dates.js';
import BoutonEnvoi from '../../formulaire/BoutonEnvoi';
import ChampDate from '../../formulaire/ChampDate';
import { SousChamp } from '../../formulaire/ChampTexte';
import BandeRoues from '../../formulaire/BandeRoues';
import Choix from '../../formulaire/Choix';
import Roue from '../../formulaire/Roue';
import { useRegistreRoues } from '../../formulaire/rouesEnCours';
import { heure as ecrireHeure } from '../../quand';
import { useTheme } from '../../theme';
import Appui from '../../ui/Appui';
import Icone from '../../ui/Icone';
import Defilement from '../../verre/Defilement';
import Feuille from '../../verre/Feuille';
import { HEURES_COURANTES, HEURE_PAR_DEFAUT, heureLisible } from '../choixDate';
import { textesHeure } from './textesHeure';

// « min », et la même place pour « h » : les deux colonnes restent égales
const LARGEUR_UNITE = 34;
const deux = (n) => String(n).padStart(2, '0');

function FeuilleHeure({ titre, heure, langue, fermer, valider }) {
  const tx = textesHeure(langue);
  const roues = useRegistreRoues();
  const [projet, setProjet] = useState(() => heureLisible(heure) ? heure : HEURE_PAR_DEFAUT);
  // Le dernier réglage, lisible tout de suite : « Valider » peut arrêter une roue et la lire dans le même geste
  const dernier = useRef(projet);
  const regler = (suivant) => {
    dernier.current = suivant;
    setProjet(suivant);
  };
  const validerAffiche = () => {
    roues.poser();
    valider(dernier.current);
  };
  const [h, m] = projet.split(':').map(Number);
  // `clavier` : seul l'en-tête se glisse, sinon tourner une roue vers le bas ferait descendre la feuille
  return (
    <Feuille titre={titre} fermer={fermer} clavier style={{ maxHeight: '92%' }}>
      <Defilement style={{ flexShrink: 1 }} contentContainerStyle={{ gap: 16, padding: 16 }} keyboardShouldPersistTaps="handled">
        <BandeRoues registre={roues}>
          <Roue unite={() => tx.h} largeurUnite={LARGEUR_UNITE} libelle={tx.heures} max={23} valeur={h} afficher={deux} onChanger={(n) => regler(`${deux(n)}:${dernier.current.slice(3)}`)} />
          <Roue unite={() => tx.min} largeurUnite={LARGEUR_UNITE} libelle={tx.minutes} max={59} valeur={m} afficher={deux} onChanger={(n) => regler(`${dernier.current.slice(0, 2)}:${deux(n)}`)} />
        </BandeRoues>
        <Choix libelle={tx.raccourcis} options={HEURES_COURANTES.map((id) => ({ id, nom: ecrireHeure(id, langue) }))} valeur={projet} onChoisir={regler} />
        <BoutonEnvoi titre={tx.valider} onPress={validerAffiche} />
      </Defilement>
    </Feuille>
  );
}

/**
 * `valeur` : `{ jour, heure }` ; `onChanger` reçoit la valeur entière. `erreur` : une seule phrase, déjà traduite.
 * Le jour est contrôlé d'abord : jour rempli et heure illisible, elle parle de l'heure ; sinon, de la date.
 */
export default function ChoixEcheance({ libelle, libelleHeure, valeur, erreur, onChanger }) {
  const { i18n } = useTranslation();
  const { couleurs } = useTheme();
  const [ouvert, setOuvert] = useState(false);
  const langue = i18n.language;
  const tx = textesHeure(langue);
  const lisible = heureLisible(valeur.heure);
  const erreurHeure = valeur.jour && !lisible ? erreur : '';
  const ecrite = lisible ? ecrireHeure(valeur.heure, langue) : tx.choisir;
  const ouvrir = () => {
    Keyboard.dismiss();
    setOuvert(true);
  };
  const fermer = () => setOuvert(false);
  const valider = (heure) => {
    onChanger({ ...valeur, heure });
    fermer();
  };
  return (
    <>
      <ChampDate
        libelle={libelle}
        valeur={valeur.jour}
        min={aujourdhui()}
        erreur={erreurHeure ? '' : erreur}
        onChoisir={(jour) => onChanger({ ...valeur, jour })}
      />
      <View className="gap-1">
        <Appui
          onPress={ouvrir}
          accessibilityRole="button"
          accessibilityLabel={`${libelleHeure}, ${ecrite}`}
          accessibilityHint={erreurHeure || undefined}
          className={`min-h-12 flex-row items-center gap-3 rounded-commande border bg-cellule px-3 py-2 ${erreurHeure ? 'border-annule' : 'border-filet'}`}
        >
          <View className="flex-1 flex-row flex-wrap items-center justify-between gap-2">
            <Text className="shrink font-demi text-base text-lettre">{libelleHeure}</Text>
            <Text className="font-texte text-base text-lettre">{ecrite}</Text>
          </View>
          <Icone de={Clock} taille={20} couleur={couleurs.lettreAttenuee} />
        </Appui>
        <SousChamp erreur={erreurHeure} />
      </View>
      {ouvert ? <FeuilleHeure titre={libelleHeure} heure={valeur.heure} langue={langue} fermer={fermer} valider={valider} /> : null}
    </>
  );
}
