// Rôle : groupe Carrière du Compte. CV en PDF et profil LinkedIn, les deux sur le téléphone.
import { useEffect, useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '../theme';
import Appui from '../ui/Appui';
import {
  ajouterCv,
  enregistrerLinkedin,
  lireCv,
  lireLinkedin,
  ouvrirLinkedin,
  retirerCv,
  retirerLinkedin,
} from './carriere';

const dateLisibe = (iso, langue) => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const locale = (langue || '').startsWith('en') ? 'en-GB' : 'fr-FR';
  return date.toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' });
};

const Filet = () => <View className="ml-4 h-px bg-filet" />;

/** Deux actions côte à côte. `exterieur` place chaque zone dans la rangée. */
function Actions({ gauche, droite, surGauche, surDroite, danger = false }) {
  return (
    <View className="flex-row">
      <Appui exterieur="flex-1" onPress={surGauche} accessibilityRole="button" accessibilityLabel={gauche} className="min-h-12 items-center justify-center">
        <Text className="font-demi text-base text-accent">{gauche}</Text>
      </Appui>
      <Appui exterieur="flex-1" onPress={surDroite} accessibilityRole="button" accessibilityLabel={droite} className="min-h-12 items-center justify-center">
        <Text className={danger ? 'font-demi text-base text-annule' : 'font-texte text-base text-lettre-attenuee'}>{droite}</Text>
      </Appui>
    </View>
  );
}

/** Le groupe s'arrête au CV et au profil LinkedIn. */
export default function GroupeCarriere({ idUser, textes, langue }) {
  const { couleurs } = useTheme();
  const router = useRouter();
  const [cv, setCv] = useState(null);
  const [linkedin, setLinkedin] = useState(null);
  const [saisie, setSaisie] = useState(false);
  const [brouillon, setBrouillon] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    let vivant = true;
    Promise.all([lireCv(idUser), lireLinkedin(idUser)]).then(([fiche, adresse]) => {
      if (!vivant) return;
      setCv(fiche);
      setLinkedin(adresse);
    });
    return () => {
      vivant = false;
    };
  }, [idUser]);

  const dire = (raison) => {
    if (raison === 'pas-pdf') return textes.cvPasPdf;
    if (raison === 'trop-gros') return textes.cvTropGros;
    if (raison === 'invalide') return textes.linkedinInvalide;
    if (raison === 'echec') return textes.carriereEchec;
    return '';
  };

  const choisirCv = async () => {
    setMessage('');
    const resultat = await ajouterCv(idUser);
    if (resultat.ok) setCv(resultat.fiche);
    else setMessage(dire(resultat.raison));
  };

  const ouvrirLeChamp = () => {
    setBrouillon(linkedin || '');
    setSaisie(true);
    setMessage('');
  };

  const garderLien = async () => {
    const resultat = await enregistrerLinkedin(idUser, brouillon);
    if (!resultat.ok) {
      setMessage(dire(resultat.raison));
      return;
    }
    setLinkedin(resultat.adresse);
    setSaisie(false);
    setMessage('');
  };

  return (
    <View className="mx-4 mt-6 overflow-hidden rounded-petit bg-cellule">
      <Text className="px-4 pt-3 font-texte text-sm text-lettre-attenuee">{textes.carriere}</Text>
      <Appui onPress={() => router.push('/stage/moi')} accessibilityRole="button" accessibilityLabel={textes.monStage} className="min-h-12 justify-center px-4 py-3">
        <Text className="font-texte text-base text-lettre">{textes.monStage}</Text>
      </Appui>
      <Filet />
      <Appui onPress={() => router.push('/stage/anciens')} accessibilityRole="button" accessibilityLabel={textes.anciens} className="min-h-12 justify-center px-4 py-3">
        <Text className="font-texte text-base text-lettre">{textes.anciens}</Text>
      </Appui>
      <Filet />
      {cv ? (
        <View>
          <Appui
            onPress={() => router.push({ pathname: '/apercu', params: { source: 'local', uri: cv.uri, titre: cv.nom, nom: cv.nom, mime: 'application/pdf' } })}
            accessibilityRole="button"
            accessibilityLabel={cv.nom}
            className="min-h-12 px-4 py-3"
          >
            <Text className="font-texte text-base text-lettre">{cv.nom}</Text>
            <Text className="mt-0.5 font-texte text-sm text-lettre-attenuee">{textes.ajouteLe} {dateLisibe(cv.ajouteLe, langue)}</Text>
          </Appui>
          <Filet />
          <Actions
            gauche={textes.remplacer}
            droite={textes.retirer}
            danger
            surGauche={choisirCv}
            surDroite={async () => {
              await retirerCv(idUser);
              setCv(null);
              setMessage('');
            }}
          />
        </View>
      ) : (
        <Appui onPress={choisirCv} accessibilityRole="button" accessibilityLabel={textes.ajouterCv} className="min-h-12 justify-center px-4 py-3">
          <Text className="font-texte text-base text-lettre">{textes.ajouterCv}</Text>
        </Appui>
      )}
      <Filet />
      {linkedin && !saisie ? (
        <View>
          <Appui onPress={() => ouvrirLinkedin(linkedin)} accessibilityRole="link" accessibilityLabel={linkedin} className="min-h-12 px-4 py-3">
            <Text className="font-texte text-base text-lettre" numberOfLines={1}>{linkedin}</Text>
          </Appui>
          <Filet />
          <Actions
            gauche={textes.modifier}
            droite={textes.retirer}
            danger
            surGauche={ouvrirLeChamp}
            surDroite={async () => {
              await retirerLinkedin(idUser);
              setLinkedin(null);
              setBrouillon('');
              setMessage('');
            }}
          />
        </View>
      ) : null}
      {!linkedin && !saisie ? (
        <Appui onPress={ouvrirLeChamp} accessibilityRole="button" accessibilityLabel={textes.ajouterLinkedin} className="min-h-12 justify-center px-4 py-3">
          <Text className="font-texte text-base text-lettre">{textes.ajouterLinkedin}</Text>
        </Appui>
      ) : null}
      {saisie ? (
        <View className="px-4 py-3">
          <TextInput
            value={brouillon}
            onChangeText={setBrouillon}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            placeholder={textes.linkedinExemple}
            placeholderTextColor={couleurs.lettreAttenuee}
            accessibilityLabel={textes.ajouterLinkedin}
            className="min-h-12 rounded-petit border border-filet px-3 font-texte text-base text-lettre"
          />
          <Actions gauche={textes.enregistrer} droite={textes.annuler} surGauche={garderLien} surDroite={() => { setSaisie(false); setMessage(''); }} />
        </View>
      ) : null}
      {message ? <Text className="px-4 pb-3 font-texte text-sm text-lettre-attenuee">{message}</Text> : null}
    </View>
  );
}
