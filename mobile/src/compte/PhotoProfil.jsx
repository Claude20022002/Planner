// Rôle : rond de 72 px en tête du Compte (initiales ou photo locale) et les lignes pour la changer ou la retirer.
import { useEffect, useState } from 'react';
import { Image, Text, View } from 'react-native';
import Appui from '../ui/Appui';
import ErreurAnnoncee from '../ui/ErreurAnnoncee';
import confirmer from '../ui/confirmer';
import { choisirPhoto, initialesDe, lirePhoto, retirerPhoto } from './photo';

/** La photo reste sur ce téléphone. Changer de compte montre les initiales de l'autre étudiant. */
export default function PhotoProfil({ utilisateur, textes }) {
  const id = utilisateur?.id_user;
  const [uri, setUri] = useState(null);
  const [message, setMessage] = useState('');
  const nom = [utilisateur?.prenom, utilisateur?.nom].filter(Boolean).join(' ');
  const identifiant = utilisateur?.identifiant || utilisateur?.email;

  useEffect(() => {
    let vivant = true;
    lirePhoto(id).then((chemin) => {
      if (vivant) setUri(chemin);
    });
    return () => {
      vivant = false;
    };
  }, [id]);

  const choisir = async () => {
    setMessage('');
    const resultat = await choisirPhoto(id);
    if (resultat.ok) setUri(resultat.uri);
    else if (resultat.raison === 'permission') setMessage(textes.photoRefusee);
    else if (resultat.raison === 'echec') setMessage(textes.photoEchec);
  };

  const retirer = async () => {
    await retirerPhoto(id);
    setUri(null);
    setMessage('');
  };

  const demanderRetrait = () => confirmer({
    titre: textes.retirerPhotoQuoi,
    message: textes.retirerPhotoSuite,
    annuler: textes.annuler,
    action: textes.retirer,
    surAction: retirer,
  });

  return (
    <View className="items-center px-4 pb-2 pt-4">
      <Appui
        onPress={choisir}
        accessibilityRole="button"
        accessibilityLabel={textes.photoLabel}
        className="h-[72px] w-[72px] items-center justify-center overflow-hidden rounded-pilule bg-accent"
      >
        {uri ? (
          <Image source={{ uri }} style={{ width: 72, height: 72 }} accessibilityIgnoresInvertColors />
        ) : (
          <Text className="font-demi text-xl text-sur-accent">{initialesDe(utilisateur?.prenom, utilisateur?.nom)}</Text>
        )}
      </Appui>
      {nom ? <Text className="mt-3 font-demi text-base text-lettre">{nom}</Text> : null}
      {identifiant ? <Text className="mt-0.5 font-texte text-sm text-lettre-attenuee">{identifiant}</Text> : null}
      {utilisateur?.niveau ? <Text className="mt-0.5 font-texte text-sm text-lettre-attenuee">{utilisateur.niveau}</Text> : null}
      <View className="mt-1 flex-row flex-wrap justify-center">
        <Appui onPress={choisir} accessibilityRole="button" className="min-h-12 items-center justify-center px-4">
          <Text className="font-demi text-base text-accent">{uri ? textes.changerPhoto : textes.ajouterPhoto}</Text>
        </Appui>
        {uri ? (
          <Appui onPress={demanderRetrait} accessibilityRole="button" accessibilityLabel={textes.retirerPhoto} className="min-h-12 items-center justify-center px-4">
            <Text className="font-texte text-base text-annule">{textes.retirer}</Text>
          </Appui>
        ) : null}
      </View>
      <ErreurAnnoncee classe="mt-1" centre>{message}</ErreurAnnoncee>
    </View>
  );
}
