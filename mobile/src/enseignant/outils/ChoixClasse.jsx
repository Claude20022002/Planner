// Rôle : choisir la classe d'un outil (MOB-30), et dire pourquoi elle ne se charge pas ; `children` attend les étudiants.
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';
import ListeChoix from '../../formulaire/ListeChoix';
import EtatLecture from '../../ui/EtatLecture';

/** `outil` : ce que rend useClasseOutils */
export default function ChoixClasse({ outil, tx, children }) {
  const { t } = useTranslation();
  const { classes, classe, eleves, lecture, charger, choisir } = outil;
  const etat = () => {
    if (lecture) return <EtatLecture etat={lecture} phrase={lecture === 'horsLigne' ? tx.horsLigne : tx.echec} libelleReessayer={t('app.tableau.reessayer')} onReessayer={charger} />;
    if (!classes || (classe && !eleves)) return <EtatLecture etat="chargement" />;
    if (!classes.length) return <EtatLecture etat="vide" phrase={tx.aucuneClasse} />;
    if (!classe) return <EtatLecture etat="vide" phrase={tx.choisirClasse} />;
    if (!eleves.length) return <EtatLecture etat="vide" phrase={tx.classeVide} />;
    return children;
  };
  return (
    <>
      {classes?.length ? <View className="px-4"><ListeChoix libelle={tx.classe} options={classes} valeur={classe?.id} onChoisir={choisir} /></View> : null}
      {etat()}
    </>
  );
}
