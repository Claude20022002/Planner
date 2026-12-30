// Rôle : l'enseignant remplit sur le téléphone la fiche que ses étudiants lisent (MOB-22).
import { useCallback, useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import Ecran from '../../board/Ecran';
import { TITRES_ENSEIGNANT } from '../../../../shared/titresEnseignant.js';
import { Champ, Bouton } from '../../auth/Formulaire';
import { SousChamp } from '../../formulaire/ChampTexte';
import Choix from '../../formulaire/Choix';
import { ecrireMaFiche, lireMaFiche } from '../../api/ficheCours';
import CvCompte from '../../compte/CvCompte';
import { cvDepuisServeur } from '../../compte/cvFiche';
import { cleErreurFiche, corpsEnvoi, depuisServeur, ficheVide } from '../../compte/ficheEnseignant';
import { textesFiche } from '../../compte/ficheTextes';
import Interrupteur from '../../formulaire/Interrupteur';
import BoutonEntete from '../../ui/BoutonEntete';
import EnvoiReussi from '../../ui/EnvoiReussi';
import ErreurAnnoncee from '../../ui/ErreurAnnoncee';

export default function FicheEnseignantCompte() {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const margeBas = useSafeAreaInsets().bottom;
  const tx = textesFiche(i18n.language);
  const [valeurs, setValeurs] = useState(ficheVide);
  const [cv, setCv] = useState(null);
  const [etat, setEtat] = useState('chargement');
  const [erreur, setErreur] = useState('');
  const [succes, setSucces] = useState('');
  const [envoi, setEnvoi] = useState(false);

  const charger = useCallback(() => {
    lireMaFiche().then(
      (fiche) => { setValeurs(depuisServeur(fiche)); setCv(cvDepuisServeur(fiche)); setErreur(''); setEtat('pret'); },
      () => { setEtat('echec'); setErreur(tx.erreurs.lecture); },
    );
  }, [tx.erreurs.lecture]);

  const reessayer = () => {
    setEtat('chargement');
    setErreur('');
    charger();
  };

  useEffect(() => { charger(); }, [charger]);

  const changer = (champ) => (valeur) => setValeurs((c) => ({ ...c, [champ]: valeur }));

  const enregistrer = async () => {
    setEnvoi(true);
    setErreur('');
    setSucces('');
    try {
      const fiche = await ecrireMaFiche(corpsEnvoi(valeurs));
      setValeurs(depuisServeur(fiche));
      setCv(cvDepuisServeur(fiche));
      setSucces(tx.succes);
    } catch (e) {
      setErreur(tx.erreurs[cleErreurFiche(e)] ?? tx.erreurs.echec);
    } finally {
      setEnvoi(false);
    }
  };

  const retour = <BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => (router.canGoBack() ? router.back() : router.replace('/compte'))} />;

  return (
    <Ecran titre={tx.titre} retour={retour}>
      <ScrollView contentContainerStyle={{ paddingBottom: margeBas + 24, paddingHorizontal: 16 }} keyboardShouldPersistTaps="handled">
        <Text className="mb-3 font-texte text-base leading-6 text-lettre-attenuee">{tx.intro}</Text>
        {etat === 'chargement' ? <Text className="font-texte text-base text-lettre">{tx.chargement}</Text> : null}
        {etat === 'echec' ? (
          <View className="gap-2">
            <ErreurAnnoncee>{erreur}</ErreurAnnoncee>
            <Bouton titre={tx.reessayer} onPress={reessayer} />
          </View>
        ) : null}
        {etat === 'pret' ? (
          <View>
            <View className="mb-3 gap-1">
              <Choix libelle={tx.titreNom} options={[{ id: '', nom: tx.titreAucun }, ...TITRES_ENSEIGNANT.map((id) => ({ id, nom: id }))]} valeur={valeurs.titre} onChoisir={changer('titre')} />
              <SousChamp aide={tx.titreNomAide} />
            </View>
            <Champ libelle={tx.email} value={valeurs.email_contact} onChangeText={changer('email_contact')} autoCapitalize="none" keyboardType="email-address" />
            <Champ libelle={tx.linkedin} value={valeurs.lien_linkedin} onChangeText={changer('lien_linkedin')} autoCapitalize="none" />
            <Champ libelle={tx.site} value={valeurs.lien_site} onChangeText={changer('lien_site')} autoCapitalize="none" />
            <Champ libelle={tx.presentation} aide={tx.presentationAide} value={valeurs.presentation} onChangeText={changer('presentation')} multiline />
            <Champ libelle={tx.bureau} value={valeurs.bureau} onChangeText={changer('bureau')} />
            <Champ libelle={tx.horaires} value={valeurs.horaires_reception} onChangeText={changer('horaires_reception')} />
            <View className="mt-4">
              <Interrupteur libelle={tx.photo} valeur={valeurs.photo_visible} onChanger={changer('photo_visible')} />
            </View>
            <CvCompte cv={cv} langue={i18n.language} tx={tx} onCv={setCv} />
            {erreur ? <ErreurAnnoncee classe="mt-2">{erreur}</ErreurAnnoncee> : null}
            <EnvoiReussi classe="mt-2">{succes}</EnvoiReussi>
            <Bouton titre={tx.enregistrer} onPress={enregistrer} envoi={envoi} />
          </View>
        ) : null}
      </ScrollView>
    </Ecran>
  );
}
