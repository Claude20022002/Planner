import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Box, Button, Menu, MenuItem, Paper, Stack, Typography } from '@mui/material';
import { Add, AutoAwesome } from '@mui/icons-material';
import { questionInitiale, typeCompatible, typesSelonNature } from '../outils';
import { studioAPI } from '../../../services/studioApi';
import { appliquerGeste, cibleSautFautive, conserverOrdreSiRefus, destinationsQuestion, destinationsSection, grouperParSection } from './ordreEditeur';
import CommandeDeplacement from './CommandeDeplacement';
import EditeurQuestion from './EditeurQuestion';
import SectionEditeur from './SectionEditeur';

/**
 * Cartes de l'éditeur : une ouverte à la fois, brouillons en mémoire, sections et déplacements.
 */
export default function ListeQuestions(props) {
  return <ListeCartes {...props} />;
}

const cleCarte = (q) => (q.id_question ? `q-${q.id_question}` : q.cleLocale);

function ListeCartes({ quiz, medias = {}, dispo, onQuiz, onMediaMaj, onSale, onGenerer, iaDisponible }) {
  const { t } = useTranslation();
  const nature = quiz.nature ?? 'quiz';
  const anonyme = quiz.anonyme === true;
  const [ouverte, setOuverte] = useState(quiz.questions[0]?.id_question ? `q-${quiz.questions[0].id_question}` : null);
  const [brouillons, setBrouillons] = useState({});
  const [locales, setLocales] = useState([]);
  const [dernierType, setDernierType] = useState(null);
  const [annonce, setAnnonce] = useState('');
  const [refus, setRefus] = useState('');
  const [ajout, setAjout] = useState(null);
  const file = useRef(Promise.resolve());
  const glisse = useRef(null);
  const confirme = useRef({ questions: quiz.questions, sections: quiz.sections ?? [] });
  confirme.current = { questions: quiz.questions, sections: quiz.sections ?? [] };

  const groupes = useMemo(() => {
    const base = grouperParSection(quiz.sections ?? [], quiz.questions);
    if (!locales.length) return base;
    return base.map((g) => ({ ...g, questions: [...g.questions] }));
  }, [quiz, locales]);

  useEffect(() => {
    onSale?.(locales.length > 0 || Object.keys(brouillons).length > 0);
  }, [locales, brouillons, onSale]);

  const cartesDe = (groupe) => {
    const extras = locales.filter((c) => (c.id_section ?? null) === (groupe.id_section ?? null));
    const liste = [...groupe.questions];
    extras.forEach((c) => liste.splice(Math.min(c.positionSection ?? liste.length, liste.length), 0, c));
    return liste;
  };

  const ouvrir = (cle) => setOuverte(cle);
  const majBrouillon = (cle, valeur) => setBrouillons((b) => ({ ...b, [cle]: valeur }));

  const typeAjout = () => {
    const candidat = dernierType && typeCompatible(dernierType, nature, anonyme) ? dernierType : 'choix_unique';
    return typesSelonNature(nature, anonyme).includes(candidat) ? candidat : 'choix_unique';
  };

  const ajouterSous = (carte, groupe, index, typeForce) => {
    const type = typeForce && typeCompatible(typeForce, nature, anonyme) ? typeForce : typeAjout();
    const cle = `n-${Date.now()}`;
    const suivantes = (quiz.sections ?? []).filter((s) => groupe.id_section && s.ordre > (groupe.ordre ?? -1));
    const premiereSuivante = suivantes.length ? quiz.questions.find((q) => q.id_section === suivantes.sort((a, b) => a.ordre - b.ordre)[0].id_section) : null;
    const position = carte?.ordre != null ? carte.ordre + 1 : premiereSuivante ? premiereSuivante.ordre : quiz.questions.length;
    const neuve = { ...questionInitiale(type, nature), id_question: null, cleLocale: cle, id_section: groupe.id_section, positionSection: index + 1, position };
    setLocales((l) => [...l, neuve]);
    setBrouillons((b) => ({ ...b, [cle]: neuve }));
    setOuverte(cle);
    setDernierType(type);
  };

  const recharger = async () => {
    const detail = await studioAPI.detail(quiz.id_questionnaire);
    onQuiz(detail);
    return detail;
  };

  const ecrireOrdre = (travail) => {
    file.current = file.current.then(travail, travail);
    return file.current;
  };

  const deplacer = (geste) =>
    ecrireOrdre(async () => {
      const etat = confirme.current;
      const resultat = appliquerGeste(etat, geste);
      if (!resultat.ok) {
        setAnnonce(t('studio.editeur.cibleBloquee'));
        return;
      }
      onQuiz({ ...quiz, questions: resultat.questions, sections: resultat.sectionsListe ?? quiz.sections });
      let premiereFaite = false;
      try {
        if (geste.objet === 'section') {
          await studioAPI.reordonnerSections(quiz.id_questionnaire, resultat.idsSections);
          premiereFaite = true;
          if ((quiz.sections ?? []).length) await studioAPI.reordonner(quiz.id_questionnaire, resultat.ids, resultat.sections);
        } else {
          await studioAPI.reordonner(quiz.id_questionnaire, resultat.ids, (quiz.sections ?? []).length ? resultat.sections : undefined);
        }
        const detail = await recharger();
        confirme.current = { questions: detail.questions, sections: detail.sections ?? [] };
        setRefus('');
        setAnnonce(t('studio.editeur.deplace', { n: (resultat.ids.indexOf(geste.id) + 1) || geste.indexCible + 1 }));
        requestAnimationFrame(() => document.getElementById(`carte-${geste.id}`)?.focus());
      } catch (e) {
        const code = e.response?.data?.code;
        const message = e.response?.data?.message || e.message;
        if (!e.status || premiereFaite) {
          try {
            await recharger();
          } catch {
            /* l'état local confirmé reste */
          }
        } else {
          const garde = conserverOrdreSiRefus(confirme.current);
          onQuiz({ ...quiz, questions: garde.questions, sections: garde.sections });
        }
        const fautive = code === 'SAUT_EN_ARRIERE' || code === 'SAUT_INTERDIT' ? cibleSautFautive({ questions: resultat.questions, sections: resultat.sectionsListe ?? quiz.sections ?? [] }) : null;
        const texte = fautive
          ? fautive.genre === 'suite'
            ? t('studio.editeur.suiteRefusee', { section: fautive.section, titre: fautive.titre })
            : t('studio.editeur.sautRefuse', { question: fautive.question, titre: fautive.titre })
          : message;
        setRefus(texte);
        setAnnonce(texte);
      }
    });

  const libellesQuestion = (id) =>
    destinationsQuestion({ questions: quiz.questions, sections: quiz.sections ?? [], idQuestion: id }).map((d) => ({
      ...d,
      libelle: d.implicite ? t('studio.editeur.destinationRang', { n: d.rang }) : t('studio.editeur.destinationSection', { titre: d.titre, n: d.rang }),
    }));

  const libellesSection = (id) => destinationsSection({ sections: quiz.sections ?? [], idSection: id }).map((d) => ({ ...d, libelle: t('studio.editeur.destinationRang', { n: d.rang }) }));

  return (
    <Stack spacing={2}>
      <SectionEditeur premiere={(quiz.sections ?? []).length === 0} questionsAvant={quiz.questions.length} onCreer={async (data) => { await studioAPI.creerSection(quiz.id_questionnaire, data); await recharger(); }} />
      {groupes.map((groupe) => {
        const cartes = (
          <Stack spacing={1.5} onDragOver={(e) => e.preventDefault()} onDrop={() => {
            const g = glisse.current;
            if (g?.objet === 'question') deplacer({ id: g.id, idSectionCible: groupe.id_section, indexCible: cartesDe(groupe).filter((c) => c.id_question).length });
            if (g?.objet === 'section' && groupe.id_section) deplacer({ objet: 'section', id: g.id, indexCible: (quiz.sections ?? []).findIndex((s) => s.id_section === groupe.id_section) });
            glisse.current = null;
          }}>
            {cartesDe(groupe).map((carte, index) => {
              const cle = cleCarte(carte);
              const ouverteIci = ouverte === cle;
              const brouillon = brouillons[cle] ?? carte;
              return (
                <Box key={cle} id={carte.id_question ? `carte-${carte.id_question}` : undefined} tabIndex={-1} onDragOver={(e) => e.preventDefault()} onDrop={(e) => {
                  e.stopPropagation();
                  const g = glisse.current;
                  if (g?.objet === 'question' && carte.id_question) deplacer({ id: g.id, idSectionCible: groupe.id_section, indexCible: index });
                  glisse.current = null;
                }}>
                  <Paper variant="outlined" sx={{ borderRadius: 3, p: 1.5, borderInlineStart: 3, borderInlineStartColor: ouverteIci ? 'primary.main' : 'divider' }}>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Box sx={{ flex: 1, minWidth: 0, cursor: 'pointer' }} onClick={() => ouvrir(cle)}>
                        <Typography variant="body2" sx={{ fontWeight: 700 }} dir="auto">{brouillon.enonce || t('studio.editeur.carteVide')}</Typography>
                        <Typography variant="caption" color="text.secondary">{t(`studio.types.${brouillon.type}.nom`)}{brouillon.obligatoire ? ` · ${t('studio.question.obligatoire')}` : ''}</Typography>
                      </Box>
                      {carte.id_question && (
                        <CommandeDeplacement
                          nom={brouillon.enonce || t(`studio.types.${brouillon.type}.nom`)}
                          destinations={libellesQuestion(carte.id_question)}
                          onDestination={(d) => deplacer({ id: carte.id_question, idSectionCible: d.idSectionCible, indexCible: d.indexCible })}
                          onAlt={(sens) => deplacer({ id: carte.id_question, sens })}
                          onGlisserDebut={() => { glisse.current = { objet: 'question', id: carte.id_question }; }}
                        />
                      )}
                    </Stack>
                    {ouverteIci && (
                      <Box sx={{ mt: 1.5 }}>
                        <EditeurQuestion
                          idQuestionnaire={quiz.id_questionnaire}
                          question={carte}
                          numero={index + 1}
                          medias={medias}
                          dispo={dispo}
                          nature={nature}
                          anonyme={anonyme}
                          sections={quiz.sections ?? []}
                          brouillonExterne={brouillon}
                          onBrouillon={(v) => { majBrouillon(cle, v); setDernierType(v.type); }}
                          position={carte.position}
                          actif
                          onMediaMaj={onMediaMaj}
                          onEnregistree={async (q) => {
                            setLocales((l) => l.filter((c) => c.cleLocale !== cle));
                            setBrouillons((b) => { const n = { ...b }; delete n[cle]; return n; });
                            setDernierType(q.type);
                            await recharger();
                            setOuverte(`q-${q.id_question}`);
                          }}
                          onDupliquee={async () => { await recharger(); }}
                          onSupprimee={async () => { await recharger(); setOuverte(null); }}
                        />
                      </Box>
                    )}
                  </Paper>
                  <Button startIcon={<Add />} onClick={(e) => setAjout({ ancre: e.currentTarget, carte, groupe, index })} sx={{ mt: 0.5, minHeight: 44 }}>
                    {t('studio.editeur.ajouter')}
                  </Button>
                </Box>
              );
            })}
            {cartesDe(groupe).length === 0 && (
              <Button startIcon={<Add />} onClick={(e) => setAjout({ ancre: e.currentTarget, carte: null, groupe, index: -1 })} sx={{ minHeight: 44 }}>{t('studio.editeur.ajouter')}</Button>
            )}
          </Stack>
        );
        if (groupe.implicite) return <Box key="implicite">{cartes}</Box>;
        return (
          <SectionEditeur
            key={groupe.id_section}
            section={groupe}
            sections={quiz.sections ?? []}
            nature={nature}
            destinations={libellesSection(groupe.id_section)}
            onDestination={(d) => deplacer({ objet: 'section', id: groupe.id_section, indexCible: d.indexCible })}
            onAlt={(sens) => deplacer({ objet: 'section', id: groupe.id_section, sens })}
            onGlisserDebut={() => { glisse.current = { objet: 'section', id: groupe.id_section }; }}
            onModifier={async (data) => { await studioAPI.modifierSection(groupe.id_section, data); await recharger(); }}
            onSupprimer={async () => { await studioAPI.supprimerSection(groupe.id_section); await recharger(); }}
            enfants={cartes}
          />
        );
      })}
      {iaDisponible && (
        <Button startIcon={<AutoAwesome />} onClick={onGenerer} sx={{ minHeight: 44, alignSelf: 'flex-start' }}>
          {t('studio.editeur.generer')}
        </Button>
      )}
      {refus && <Typography role="alert" color="error">{refus}</Typography>}
      <Typography role="status" sx={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>{annonce}</Typography>
      <Menu anchorEl={ajout?.ancre} open={Boolean(ajout)} onClose={() => setAjout(null)} MenuListProps={{ 'aria-label': t('studio.editeur.choisirType') }}>
        {typesSelonNature(nature, anonyme).map((type) => (
          <MenuItem
            key={type}
            onClick={() => {
              ajouterSous(ajout.carte, ajout.groupe, ajout.index, type);
              setAjout(null);
            }}
          >
            {t(`studio.types.${type}.nom`)}
          </MenuItem>
        ))}
      </Menu>
    </Stack>
  );
}
