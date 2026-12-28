// Rôle : les sondages d'une classe (MOB-23 lot 5, EC-9) : nouveau sondage, statistiques de chacun, clôture.
import { useCallback, useState } from 'react';
import { RefreshControl, ScrollView, Text } from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import Ecran from '../../board/Ecran';
import { clore, lireSondages } from '../../enseignant/formulaires/api';
import CarteSondage from '../../enseignant/formulaires/CarteSondage';
import NouveauSondage from '../../enseignant/formulaires/NouveauSondage';
import { phraseRefus } from '../../refus/phrase';
import { useTheme } from '../../theme';
import Appui from '../../ui/Appui';
import BoutonEntete from '../../ui/BoutonEntete';
import EnvoiReussi from '../../ui/EnvoiReussi';
import confirmer from '../../ui/confirmer';
import EtatLecture, { classerLecture } from '../../ui/EtatLecture';
import { couleursRoue } from '../../ui/rafraichir';

const idsDe = (classe) => {
  const [cours, groupe] = String(classe ?? '').split('-').map(Number);
  return { idCours: cours, idGroupe: groupe };
};

export default function FormulairesClasse() {
  const { t } = useTranslation();
  const { couleurs } = useTheme();
  const router = useRouter();
  const { classe, nom } = useLocalSearchParams();
  const { idCours, idGroupe } = idsDe(classe);
  const [etat, setEtat] = useState(null);
  const [lecture, setLecture] = useState(null);
  const [nouveau, setNouveau] = useState(false);
  const [occupe, setOccupe] = useState(null);
  const [refus, setRefus] = useState('');
  const [recu, setRecu] = useState('');
  const [rafraichit, setRafraichit] = useState(false);

  const charger = useCallback(() => {
    if (!idCours || !idGroupe) {
      setLecture('introuvable');
      return Promise.resolve();
    }
    setLecture(null);
    return lireSondages(idCours, idGroupe).then(setEtat, (e) => setLecture(classerLecture(e)));
  }, [idCours, idGroupe]);
  useFocusEffect(useCallback(() => { charger(); }, [charger]));

  const rafraichir = async () => {
    setRafraichit(true);
    await charger();
    setRafraichit(false);
  };

  const demanderClore = (s) =>
    confirmer({
      titre: t('app.formulairesProf.cloreTitre'),
      message: t('app.formulairesProf.cloreTexte'),
      annuler: t('app.formulairesProf.annuler'),
      action: t('app.formulairesProf.clore'),
      surAction: async () => {
        setRefus('');
        setOccupe(s.id_sondage);
        try {
          await clore(s.id_sondage);
          await charger();
        } catch (e) {
          setRefus(phraseRefus(t, e, 'app.formulairesProf.cloreEchec'));
        } finally {
          setOccupe(null);
        }
      },
    });

  const peutEcrire = etat?.actif && etat?.gere;
  return (
    <Ecran titre={nom || t('app.formulairesProf.titre')} espaces={false} retour={<BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => router.back()} />}>
      {lecture ? <EtatLecture etat={lecture} phrase={t('app.formulairesProf.echec')} libelleReessayer={t('app.tableau.reessayer')} onReessayer={charger} /> : null}
      {etat ? (
        <ScrollView keyboardShouldPersistTaps="handled" refreshControl={<RefreshControl refreshing={rafraichit} onRefresh={rafraichir} {...couleursRoue(couleurs)} />}>
          {!etat.actif ? <Text className="px-4 pt-4 font-texte text-base text-lettre">{t('app.formulairesProf.fermes')}</Text> : null}
          {etat.actif && !etat.gere ? <Text className="px-4 pt-4 font-texte text-base text-lettre">{t('app.formulairesProf.nonGeree')}</Text> : null}
          {peutEcrire && !nouveau ? (
            <Appui onPress={() => { setRecu(''); setNouveau(true); }} accessibilityRole="button" className="mx-4 my-3 min-h-12 items-center justify-center rounded-petit bg-accent px-4">
              <Text className="font-demi text-base text-sur-accent">{t('app.formulairesProf.nouveau')}</Text>
            </Appui>
          ) : null}
          {peutEcrire && nouveau ? (
            <NouveauSondage
              idCours={idCours}
              idGroupe={idGroupe}
              onAnnuler={() => setNouveau(false)}
              onEnvoye={() => {
                setNouveau(false);
                setRecu(t('app.formulairesProf.envoye'));
                charger();
              }}
            />
          ) : null}
          <EnvoiReussi classe="px-4 pb-2">{recu}</EnvoiReussi>
          {refus ? <Text className="px-4 pb-2 font-texte text-sm text-lettre" accessibilityLiveRegion="polite">{refus}</Text> : null}
          {etat.actif && !etat.sondages.length && !nouveau ? <EtatLecture etat="vide" phrase={t('app.formulairesProf.aucun')} /> : null}
          {etat.sondages.map((s) => (
            <CarteSondage key={s.id_sondage} sondage={s} occupe={occupe === s.id_sondage} onClore={() => demanderClore(s)} />
          ))}
        </ScrollView>
      ) : null}
    </Ecran>
  );
}
