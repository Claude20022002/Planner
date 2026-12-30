// Rôle : un choix unique en liste déroulante : le champ montre la valeur, une feuille ouvre les choix (essai du 28 déc.). Mêmes réglages que `Choix`, en pastilles.
import { useState } from 'react';
import { Keyboard } from 'react-native';
import { useTranslation } from 'react-i18next';
import FeuilleChoix from '../etudes/FeuilleChoix';
import ChampListe from '../ui/ChampListe';

/**
 * `options` : [{ id, nom }]. Dans une feuille, ce champ se place **dans** son contenu, jamais à côté :
 * la seconde fenêtre part alors de la première, et choisir ne ferme que la seconde.
 */
export default function ListeChoix({ libelle, options, valeur, onChoisir, erreur, surPlace }) {
  const { t } = useTranslation();
  const [ouverte, setOuverte] = useState(false);
  const estChoisi = ({ id }) => String(id ?? '') === String(valeur ?? '');
  const ouvrir = () => {
    Keyboard.dismiss();
    setOuverte(true);
  };
  return (
    <>
      <ChampListe
        libelle={libelle}
        valeur={options.find(estChoisi)?.nom ?? ''}
        placeholder={t('app.formulaire.choisir')}
        listeLibelle={t('app.formulaire.liste')}
        onPress={ouvrir}
        erreur={erreur}
        surPlace={surPlace}
      />
      <FeuilleChoix
        visible={ouverte}
        titre={libelle}
        fermer={() => setOuverte(false)}
        options={options.map((option) => ({ cle: String(option.id ?? 'aucun'), libelle: option.nom, choisi: estChoisi(option), onPress: () => onChoisir(option.id) }))}
      />
    </>
  );
}
