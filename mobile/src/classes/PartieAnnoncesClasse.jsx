// Rôle : onglet Annonces d'une classe (MOB-23, lot 1 ; MOB-16, lot 2) : liste et lectures, plafond des courriels, « Nouvelle annonce » si le serveur propose le groupe, reçu de publication.
import { useState } from 'react';
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import FormulaireAnnonce from './FormulaireAnnonce';
import EtatLecture from '../ui/EtatLecture';
import Groupe from '../ui/Groupe';
import Appui from '../ui/Appui';
import { annoncer } from '../ui/annoncer';

/**
 * `groupe` : `{ nom }` si le serveur propose ce groupe, `null` s'il ne le propose pas, `undefined` si les
 * cibles n'ont pas pu être lues (le bouton reste, le serveur tranche à l'envoi) ; `nomGroupe` : celui de la
 * fiche, en secours ; `ouvertAuDepart` : arrivée par « Écrire au groupe », formulaire ouvert.
 */
export default function PartieAnnoncesClasse({ idGroupe, groupe, nomGroupe, ouvertAuDepart = false, annonces, lecture, resteCourriels, onReessayer, onEnvoyee }) {
  const { t } = useTranslation();
  const refuse = groupe === null;
  const [ouvert, setOuvert] = useState(Boolean(ouvertAuDepart));
  const [recu, setRecu] = useState('');
  const nom = groupe?.nom || nomGroupe || '';

  const publiee = () => {
    const phrase = t('app.classes.annoncePubliee', { groupe: nom });
    setOuvert(false);
    setRecu(phrase);
    annoncer(phrase);
    onEnvoyee?.();
  };

  if (lecture) return <EtatLecture etat={lecture} phrase={t('app.classes.echec')} libelleReessayer={t('app.tableau.reessayer')} onReessayer={onReessayer} />;

  return (
    <View className="gap-3 pb-6">
      {resteCourriels != null && resteCourriels < 5 && !refuse ? (
        <Text className="px-4 font-texte text-sm text-lettre">{t('app.classes.resteCourriels', { count: resteCourriels })}</Text>
      ) : null}
      {recu ? <Text className="px-4 font-demi text-base text-lettre" accessibilityLiveRegion="polite">{recu}</Text> : null}
      {refuse ? <Text className="px-4 font-texte text-base text-lettre">{t('app.classes.refusGroupe')}</Text> : null}
      {!refuse && !ouvert ? (
        <Appui
          onPress={() => {
            setRecu('');
            setOuvert(true);
          }}
          accessibilityRole="button"
          accessibilityLabel={t('app.classes.nouvelleAnnonce')}
          className="mx-4 min-h-12 items-center justify-center rounded-petit bg-accent px-4"
        >
          <Text className="font-demi text-base text-sur-accent">{t('app.classes.nouvelleAnnonce')}</Text>
        </Appui>
      ) : null}
      {!refuse && ouvert ? (
        <View className="px-4">
          <FormulaireAnnonce idGroupe={idGroupe} nomGroupe={nom} onPubliee={publiee} />
        </View>
      ) : null}
      {!(annonces ?? []).length && !ouvert ? <EtatLecture etat="vide" phrase={t('app.classes.aucuneAnnonce')} /> : null}
      <Groupe>
        {(annonces ?? []).map((a) => (
          <View key={a.id} className="gap-1 px-4 py-3">
            <Text className="font-demi text-base text-lettre">{a.titre}</Text>
            <Text className="font-texte text-sm text-lettre-attenuee">{t('app.classes.lectures', { lus: a.lus ?? 0, total: a.destinataires ?? 0 })}</Text>
          </View>
        ))}
      </Groupe>
    </View>
  );
}
