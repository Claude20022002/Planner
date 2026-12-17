// Rôle : identité en tête du Compte (avenant 5, § 3.3) : rond de 88 px (initiales ou photo locale), nom, filière et niveau, et les lignes pour changer ou retirer la photo.
import { useEffect, useState } from 'react';
import { Image, Text, View } from 'react-native';
import Appui from '../ui/Appui';
import ErreurAnnoncee from '../ui/ErreurAnnoncee';
import confirmer from '../ui/confirmer';
import { choisirPhoto, initialesDe, lirePhoto, retirerPhoto } from './photo';
import { ligneParcours } from './parcours';

/** Diamètre du rond de la photo, en px */
const ROND = 88;

/** La photo reste sur ce téléphone. Changer de compte montre les initiales de l'autre étudiant. */
export default function PhotoProfil({ utilisateur, textes }) {
  const id = utilisateur?.id_user;
  const [uri, setUri] = useState(null);
  const [message, setMessage] = useState('');
  const nom = [utilisateur?.prenom, utilisateur?.nom].filter(Boolean).join(' ');
  const identifiant = utilisateur?.identifiant || utilisateur?.email;
  // Nom de la filière (sinon le code), puis l'année (lot 13u). Depuis #517, filiere est { code, nom } ou null.
  const parcours = ligneParcours(utilisateur?.filiere, utilisateur?.niveau);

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
        // Taille en style : la classe h-[88px] n'était pas produite par NativeWind sur l'émulateur (13 déc.)
        style={{ width: ROND, height: ROND, borderRadius: ROND / 2 }}
        className="items-center justify-center overflow-hidden bg-accent"
      >
        {uri ? (
          <Image source={{ uri }} style={{ width: ROND, height: ROND }} accessibilityIgnoresInvertColors />
        ) : (
          <Text className="font-demi text-2xl text-sur-accent">{initialesDe(utilisateur?.prenom, utilisateur?.nom)}</Text>
        )}
      </Appui>
      {nom ? <Text className="mt-3 text-center font-gras text-lg text-lettre" accessibilityRole="header">{nom}</Text> : null}
      {parcours ? <Text className="mt-1 font-moyen text-base text-lettre">{parcours}</Text> : null}
      {identifiant ? <Text className="mt-1 font-texte text-sm text-lettre-attenuee">{identifiant}</Text> : null}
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
