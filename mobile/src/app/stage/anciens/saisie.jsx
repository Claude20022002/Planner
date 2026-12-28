// Rôle : publier ou reprendre sa fiche d'ancien. Hors connexion, le formulaire ne part pas.
import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Network from 'expo-network';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import Ecran from '../../../board/Ecran';
import { chargerFilieres, chargerMaFiche, enregistrerMaFiche } from '../../../api/donnees';
import BoutonEnvoi from '../../../formulaire/BoutonEnvoi';
import ChampTexte from '../../../formulaire/ChampTexte';
import ListeChoix from '../../../formulaire/ListeChoix';
import Interrupteur from '../../../formulaire/Interrupteur';
import RappelErreurs from '../../../formulaire/RappelErreurs';
import useErreursChamps from '../../../formulaire/useErreursChamps';
import { SITUATIONS, cleEchecAncien, erreursFiche, preparerFiche } from '../../../stage/ancien';
import ErreurAnnoncee from '../../../ui/ErreurAnnoncee';
import BoutonEntete from '../../../ui/BoutonEntete';
import { laisserMessage } from '../../../ui/messageLaisse';
import { Squelette } from '../../../ui/Squelette';

const VIDE = { promotion: '', id_filiere: '', niveau_atteint: '', situation: '', entreprise: '', ville: '', secteur: '', presentation: '', lien_externe: '', nom_complet: false, consent: false };

const depuis = (reponse) => {
  const fiche = reponse?.fiche;
  if (!fiche) return VIDE;
  return {
    promotion: fiche.promotion ? String(fiche.promotion) : '',
    id_filiere: fiche.id_filiere ?? '',
    niveau_atteint: fiche.niveau_atteint ?? '',
    situation: fiche.situation ?? '',
    entreprise: fiche.entreprise ?? '',
    ville: fiche.ville ?? '',
    secteur: fiche.secteur ?? '',
    presentation: fiche.presentation ?? '',
    lien_externe: fiche.lien_externe ?? '',
    nom_complet: Boolean(reponse.nom_complet),
    consent: false,
  };
};

export default function SaisieAncien() {
  const { t } = useTranslation();
  const router = useRouter();
  const margeBas = useSafeAreaInsets().bottom;
  const [champs, setChamps] = useState(VIDE);
  const [filieres, setFilieres] = useState([]);
  const [existe, setExiste] = useState(false);
  const [etat, setEtat] = useState({ envoi: false, cle: null, chargement: true });
  const { erreurs, nombre, montrer, corriger, placer, defile } = useErreursChamps();

  useEffect(() => {
    let vivant = true;
    Promise.all([chargerMaFiche().catch(() => null), chargerFilieres().catch(() => [])])
      .then(([moi, liste]) => {
        if (!vivant) return;
        if (moi) setChamps(depuis(moi));
        setExiste(Boolean(moi?.fiche));
        setFilieres(liste);
      })
      .finally(() => vivant && setEtat((e) => ({ ...e, chargement: false })));
    return () => { vivant = false; };
  }, []);

  const maj = (cle) => (valeur) => {
    setChamps((c) => ({ ...c, [cle]: valeur }));
    corriger(cle);
  };

  const envoyer = async () => {
    const trouvees = Object.entries(erreursFiche(champs));
    montrer(Object.fromEntries(trouvees.map(([nom, cle]) => [nom, t(`app.anciens.champs.${cle}`)])), t('app.formulaire.aCorriger', { count: trouvees.length }));
    if (trouvees.length) {
      setEtat({ envoi: false, cle: null, chargement: false });
      return;
    }
    setEtat({ envoi: true, cle: null, chargement: false });
    const reseau = await Network.getNetworkStateAsync().catch(() => ({ isConnected: false }));
    const prepare = preparerFiche(champs, reseau);
    if (!prepare.envoi) {
      setEtat({ envoi: false, cle: 'enregistrementHorsLigne', chargement: false });
      return;
    }
    try {
      await enregistrerMaFiche(prepare.corps);
      laisserMessage('anciens', t('app.anciens.merci'));
      router.back();
    } catch (erreur) {
      setEtat({ envoi: false, cle: cleEchecAncien(erreur) === 'horsLigne' ? 'enregistrementHorsLigne' : 'enregistrementErreur', chargement: false });
    }
  };

  const suivi = (cle) => ({ erreur: erreurs[cle], surPlace: placer(cle) });
  const champ = (cle, props) => <ChampTexte value={champs[cle]} onChangeText={maj(cle)} {...suivi(cle)} {...props} />;
  const optionsFilieres = [{ id: '', nom: t('app.anciens.filiereAucune') }, ...filieres.map((f) => ({ id: f.id, nom: f.nom || f.code }))];
  const optionsSituations = SITUATIONS.map((id) => ({ id, nom: t(`app.anciens.situations.${id}`) }));

  return (
    <Ecran titre={t(existe ? 'app.anciens.modifierFiche' : 'app.anciens.paraitre')} espaces={false} retour={<BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => router.back()} />}>
      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView ref={defile} contentContainerStyle={{ paddingBottom: margeBas + 24 }} keyboardShouldPersistTaps="handled">
          {etat.chargement ? <View className="px-4 pt-4"><Squelette className="h-40 w-full" /></View> : (
            <View className="gap-3 px-4 pt-4">
              <RappelErreurs nombre={nombre} />
              {champ('promotion', { libelle: t('app.anciens.promotion'), aide: t('app.anciens.promotionAide'), maxLength: 4, keyboardType: 'number-pad' })}
              <ListeChoix libelle={t('app.anciens.filiere')} options={optionsFilieres} valeur={champs.id_filiere} onChoisir={maj('id_filiere')} {...suivi('id_filiere')} />
              {champ('niveau_atteint', { libelle: t('app.anciens.niveau'), maxLength: 50 })}
              <ListeChoix libelle={t('app.anciens.situation')} options={optionsSituations} valeur={champs.situation} onChoisir={maj('situation')} {...suivi('situation')} />
              {champ('entreprise', { libelle: t('app.anciens.entreprise'), maxLength: 150 })}
              {champ('ville', { libelle: t('app.anciens.ville'), maxLength: 100 })}
              {champ('secteur', { libelle: t('app.anciens.secteur'), maxLength: 100 })}
              {champ('presentation', { libelle: t('app.anciens.presentation'), maxLength: 1000, multiline: true, compteur: true })}
              {champ('lien_externe', { libelle: t('app.anciens.lien'), maxLength: 500, keyboardType: 'url', autoCapitalize: 'none', autoCorrect: false })}
              <Interrupteur libelle={t('app.anciens.nomComplet')} valeur={champs.nom_complet} onChanger={maj('nom_complet')} />
              <Interrupteur libelle={t('app.anciens.consentement')} valeur={champs.consent} onChanger={maj('consent')} {...suivi('consent')} />
              <ErreurAnnoncee>{etat.cle ? t(`app.anciens.${etat.cle}`) : ''}</ErreurAnnoncee>
              <BoutonEnvoi titre={t('app.anciens.enregistrer')} onPress={envoyer} envoi={etat.envoi} />
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </Ecran>
  );
}
