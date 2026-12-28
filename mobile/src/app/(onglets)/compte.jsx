// Rôle : onglet Compte (avenant 5, § 3.1) : photo locale, réglages, sites web, carrière de l'étudiant (CV et LinkedIn) ou fiche du prof, absences si elles sont ouvertes, mot de passe, déconnexion.
import { useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'expo-router';
import Constants from 'expo-constants';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import Ecran from '../../board/Ecran';
import { useAuth } from '../../auth/AuthContext';
import GroupeAlertes from '../../compte/GroupeAlertes';
import GroupeCarriere from '../../compte/GroupeCarriere';
import GroupeReglages from '../../compte/GroupeReglages';
import GroupeSurLeWeb from '../../compte/GroupeSurLeWeb';
import { sonderAbsences } from '../../etudes/justificatifsC';
import PhotoProfil from '../../compte/PhotoProfil';
import { textesCompte } from '../../compte/textes';
import { textesFiche } from '../../compte/ficheTextes';
import { useTheme } from '../../theme';
import { ajouterAuCalendrier } from '../../agenda';
import Apparition, { useCascade } from '../../ui/Apparition';
import Appui from '../../ui/Appui';
import ErreurAnnoncee from '../../ui/ErreurAnnoncee';
import { Filet } from '../../ui/Groupe';
import Icone from '../../ui/Icone';
import confirmer from '../../ui/confirmer';
import { useMargeOnglets } from '../../verre/Verre';

const CASCADE = 'compte';

function Bloc({ rang, children }) {
  return <Apparition cle={CASCADE} rang={rang}>{children}</Apparition>;
}

function LigneLien({ titre, aide, onPress }) {
  const { couleurs } = useTheme();
  return (
    <Appui onPress={onPress} accessibilityRole="button" accessibilityLabel={aide ? `${titre}. ${aide}` : titre} className="min-h-12 flex-row items-center gap-3 px-4 py-3">
      <View className="flex-1">
        <Text className="font-texte text-base text-lettre">{titre}</Text>
        {aide ? <Text className="mt-1 font-texte text-sm text-lettre-attenuee">{aide}</Text> : null}
      </View>
      <Icone de={ChevronRight} taille={20} couleur={couleurs.lettreAttenuee} />
    </Appui>
  );
}

/** Compte, onglet de droite de la barre (avenant 5, § 3.1) : écran racine, les groupes apparaissent une fois. */
export default function Compte() {
  const { couleurs } = useTheme();
  const margeBas = useMargeOnglets();
  const { t, i18n } = useTranslation();
  const { utilisateur, deconnexion } = useAuth();
  const router = useRouter();
  const textes = textesCompte(i18n.language);
  const fiche = textesFiche(i18n.language);
  const [erreurAgenda, setErreurAgenda] = useState(false);
  const demanderDeconnexion = () => confirmer({
    titre: t('app.compte.deconnexionTitre'),
    message: t('app.compte.deconnexionMessage'),
    annuler: t('app.commun.annuler'),
    action: t('app.compte.deconnexion'),
    surAction: deconnexion,
  });
  const [absencesOuvertes, setAbsencesOuvertes] = useState(false);
  useCascade(CASCADE, true);

  useEffect(() => {
    if (utilisateur?.role !== 'etudiant') return undefined;
    let vivant = true;
    sonderAbsences().then((ouverte) => { if (vivant) setAbsencesOuvertes(ouverte); }).catch(() => {});
    return () => { vivant = false; };
  }, [utilisateur?.role]);

  return (
    <Ecran titre={t('app.onglets.compte')}>
      <ScrollView contentContainerStyle={{ paddingBottom: margeBas }} scrollIndicatorInsets={{ bottom: margeBas }}>
        <Bloc rang={0}>
          <PhotoProfil key={utilisateur?.id_user ?? 'aucun'} utilisateur={utilisateur} textes={textes} />
        </Bloc>

        <Bloc rang={1}>
          <GroupeAlertes>
            <Filet />
            <LigneLien titre={t('app.compte.telephone')} aide={t('app.compte.telephoneAide')} onPress={() => router.push('/telephone')} />
          </GroupeAlertes>
        </Bloc>

        <Bloc rang={2}>
          <GroupeReglages textes={textes} />
        </Bloc>

        <Bloc rang={3}>
          <GroupeSurLeWeb role={utilisateur?.role} textes={textes} langue={i18n.language} />
        </Bloc>
        {/* Le prof n'a que sa fiche, plus bas : elle a déjà son CV et son adresse LinkedIn */}
        {utilisateur?.role === 'etudiant' ? (
          <Bloc rang={4}>
            <GroupeCarriere key={utilisateur?.id_user ?? 'aucun'} idUser={utilisateur?.id_user} textes={textes} langue={i18n.language} />
          </Bloc>
        ) : null}

        {utilisateur?.role === 'enseignant' ? (
          <Bloc rang={5}>
            <View className="mx-4 mt-6 overflow-hidden rounded-petit bg-cellule">
              <LigneLien titre={fiche.compteTitre} aide={fiche.compteAide} onPress={() => router.push('/compte/fiche-enseignant')} />
            </View>
          </Bloc>
        ) : null}

        <Bloc rang={6}>
          {absencesOuvertes ? (
            <View className="mx-4 mt-6 overflow-hidden rounded-petit bg-cellule">
              <LigneLien titre={t('app.justificatifs.compteTitre')} aide={t('app.justificatifs.compteAide')} onPress={() => router.push('/etudes/absences')} />
            </View>
          ) : null}
        </Bloc>

        <Bloc rang={7}>
          <View className="mx-4 mt-6 overflow-hidden rounded-petit bg-cellule">
            <LigneLien
              titre={t('app.compte.agendaAjouter')}
              aide={t('app.compte.agendaAide')}
              onPress={() => { setErreurAgenda(false); ajouterAuCalendrier(couleurs).catch(() => setErreurAgenda(true)); }}
            />
            <ErreurAnnoncee classe="px-4 pb-3">{erreurAgenda ? t('app.compte.agendaErreur') : ''}</ErreurAnnoncee>
          </View>
        </Bloc>

        <Bloc rang={8}>
          <View className="mx-4 mt-6 overflow-hidden rounded-petit bg-cellule">
            <LigneLien titre={t('app.connexion.motDePasse')} aide={textes.motDePasseAide} onPress={() => router.push('/changer-mot-de-passe')} />
          </View>
        </Bloc>

        <Bloc rang={9}>
          <View className="mx-4 mt-6 overflow-hidden rounded-petit bg-cellule">
            <Appui onPress={demanderDeconnexion} accessibilityRole="button" accessibilityLabel={t('app.compte.deconnexion')} className="min-h-12 items-center justify-center px-4 py-3">
              <Text className="font-demi text-base text-annule">{t('app.compte.deconnexion')}</Text>
            </Appui>
          </View>
        </Bloc>
        <Text className="mb-2 mt-4 text-center font-texte text-sm text-lettre-attenuee">{t('app.compte.version', { version: Constants.expoConfig?.version ?? '1.0.0' })}</Text>
      </ScrollView>
    </Ecran>
  );
}
