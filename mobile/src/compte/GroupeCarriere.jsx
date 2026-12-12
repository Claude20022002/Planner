// Rôle : groupe Carrière du Compte. CV en PDF et profil LinkedIn, les deux sur le téléphone.
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import ChampTexte from '../formulaire/ChampTexte';
import Appui from '../ui/Appui';
import ErreurAnnoncee from '../ui/ErreurAnnoncee';
import { annoncer } from '../ui/annoncer';
import confirmer from '../ui/confirmer';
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

const Filet = () => <View className="ms-4 h-px bg-filet" />;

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
  const router = useRouter();
  const [cv, setCv] = useState(null);
  const [linkedin, setLinkedin] = useState(null);
  const [saisie, setSaisie] = useState(false);
  const [brouillon, setBrouillon] = useState('');
  const [message, setMessage] = useState('');
  const [erreurLien, setErreurLien] = useState('');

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

  /** Rien n'est effacé du téléphone avant la confirmation (RI-07) */
  const demander = (titre, message, surAction) => confirmer({ titre, message, annuler: textes.annuler, action: textes.retirer, surAction });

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
    setErreurLien('');
  };

  const garderLien = async () => {
    const resultat = await enregistrerLinkedin(idUser, brouillon);
    if (!resultat.ok) {
      setErreurLien(dire(resultat.raison));
      annoncer(dire(resultat.raison));
      return;
    }
    setLinkedin(resultat.adresse);
    setSaisie(false);
    setMessage('');
  };

  return (
    <View className="mx-4 mt-6 overflow-hidden rounded-petit bg-cellule">
      <Text className="px-4 pt-3 font-texte text-sm text-lettre-attenuee" accessibilityRole="header">{textes.carriere}</Text>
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
            surDroite={() => demander(textes.retirerCvQuoi(cv.nom), textes.retirerCvSuite, async () => {
              await retirerCv(idUser);
              setCv(null);
              setMessage('');
            })}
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
            surDroite={() => demander(textes.retirerLinkedinQuoi, textes.retirerLinkedinSuite, async () => {
              await retirerLinkedin(idUser);
              setLinkedin(null);
              setBrouillon('');
              setMessage('');
            })}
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
          <ChampTexte
            libelle={textes.linkedin}
            aide={textes.linkedinExemple}
            erreur={erreurLien}
            value={brouillon}
            onChangeText={(v) => { setBrouillon(v); setErreurLien(''); }}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
          />
          <Actions gauche={textes.enregistrer} droite={textes.annuler} surGauche={garderLien} surDroite={() => { setSaisie(false); setMessage(''); }} />
        </View>
      ) : null}
      <ErreurAnnoncee classe="px-4 pb-3">{message}</ErreurAnnoncee>
    </View>
  );
}
