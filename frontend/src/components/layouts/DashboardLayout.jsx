/** Assemble la navigation, la barre d’outils et le contenu des pages connectées. */
import { useEffect, useMemo, useState } from 'react';
import { Link as RouterLink, useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  AppBar,
  Button,
  Breadcrumbs,
  Link,
  Badge,
  Box,
  Drawer,
  IconButton,
  Toolbar,
  Tooltip,
  Typography,
  useMediaQuery,
} from '@mui/material';
import { Apps, Notifications, Search, Menu as MenuIcon } from '@mui/icons-material';
import { alpha } from '@mui/material/styles';
import { ds } from '../../design-system/tokens';
import useFaviconPlanner from '../common/useFaviconPlanner';
import GlobalSearch from '../common/GlobalSearch';
import MarquePlanner from '../common/MarquePlanner';
import SelecteurEspaces from '../espaces/SelecteurEspaces';
import Aide from '../aide/Aide';
import LienEvitement, { ID_CONTENU } from './LienEvitement';
import OngletsDuBas from './OngletsDuBas';
import MenuApplication from '../applications/MenuApplication';
import CompteApplications from '../applications/CompteApplications';
import fondApplications from '../applications/fond-applications.webp';
import { construireApplications, trouverApplication } from '../applications/catalogue';
import { bottomTabsFor, cleDuTitre, navigationFor } from './navigation';
import { useAuth } from '../../contexts/AuthContext';
import { notificationAPI } from '../../services/api';
import useTitreOnglet from '../../hooks/useTitreOnglet';

const RAIL_WIDTH = 248;
const NUAGES_APPLICATIONS = [
  'radial-gradient(ellipse 17% var(--hauteur-nuage) at 9% 27%, var(--nuage-applications) 18%, transparent)',
  'radial-gradient(ellipse 8% var(--hauteur-lobe) at 7% calc(27% - var(--ecart-nuage)), var(--nuage-applications) 12%, transparent)',
  'radial-gradient(ellipse 6% var(--hauteur-nuage) at 16% calc(27% - var(--ecart-nuage)), var(--nuage-applications) 12%, transparent)',
  'radial-gradient(ellipse 15% var(--hauteur-nuage) at 91% 28%, var(--nuage-applications) 18%, transparent)',
  'radial-gradient(ellipse 7% var(--hauteur-lobe) at 88% calc(28% - var(--ecart-nuage)), var(--nuage-applications) 12%, transparent)',
  'radial-gradient(ellipse 16% var(--hauteur-nuage) at 30% 55%, var(--nuage-applications) 18%, transparent)',
  'radial-gradient(ellipse 8% var(--hauteur-lobe) at 26% calc(55% - var(--ecart-nuage)), var(--nuage-applications) 12%, transparent)',
  'radial-gradient(ellipse 14% var(--hauteur-nuage) at 71% 73%, var(--nuage-applications) 18%, transparent)',
  'radial-gradient(ellipse 7% var(--hauteur-lobe) at 75% calc(73% - var(--ecart-nuage)), var(--nuage-applications) 12%, transparent)',
  'radial-gradient(ellipse 16% var(--hauteur-nuage) at 10% 87%, var(--nuage-applications) 18%, transparent)',
  'radial-gradient(ellipse 8% var(--hauteur-lobe) at 12% calc(87% - var(--ecart-nuage)), var(--nuage-applications) 12%, transparent)',
].join(', ');

/** Coquille commune : barre d’outils, accueil des applications et menu du module courant. */
export default function DashboardLayout({ children }) {
  const { pathname } = useLocation();
  // Favicon générique du kit sur les pages passées les premières à la nouvelle interface (UIX-06a) ;
  // le thème est le même partout depuis UIX-10b, le favicon change pour toutes en UIX-10c
  const pilote = pathname === '/applications' || [
    '/gestion/utilisateurs',
    '/gestion/enseignants',
    '/gestion/etudiants',
    '/gestion/filieres',
    '/gestion/groupes',
    '/gestion/cours',
    '/gestion/enseignements',
  ].includes(pathname);
  useFaviconPlanner(pilote);
  return <ContenuDashboard>{children}</ContenuDashboard>;
}

function ContenuDashboard({ children }) {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isDesktop = useMediaQuery('(min-width:900px)');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const [searchOpen, setSearchOpen] = useState(false);

  const role = user?.role;
  const navigation = useMemo(() => navigationFor(user), [user]);
  const applications = useMemo(() => construireApplications(navigation), [navigation]);
  const application = trouverApplication(applications, location.pathname);
  const accueilApplications = location.pathname === '/applications';
  const afficherNavigationAdmin = role === 'admin' && (accueilApplications || location.pathname === '/dashboard/admin');
  const bottomTabs = useMemo(() => bottomTabsFor(role), [role]);
  const showBottomTabs = !accueilApplications && !isDesktop && (role === 'etudiant' || role === 'enseignant');

  useEffect(() => {
    if (!user?.id_user) return undefined;
    const load = async () => {
      try {
        const data = await notificationAPI.getNonLues(user.id_user);
        const nonLues = data?.data || data || [];
        setUnread(nonLues.length);
      } catch {
        setUnread(0);
      }
    };
    load();
    const id = setInterval(load, 30000);
    return () => clearInterval(id);
  }, [user?.id_user, user?.role]);

  const handleLogout = async () => {
    if (!await logout()) return;
    navigate('/connexion');
  };

  const go = (path) => {
    // La bibliothèque (StudyLib) est une autre application sur la même origine : navigation complète
    if (path.startsWith('/biblio')) {
      window.location.assign(path);
      return;
    }
    navigate(path);
    setDrawerOpen(false);
  };

  const title = t(accueilApplications ? 'applications.titre' : cleDuTitre(location.pathname));
  useTitreOnglet(title);
  const rail = <MenuApplication application={application} sections={navigation} chemin={location.pathname} aller={go} deconnecter={handleLogout} />;

  const libelleNotifications = t(accueilApplications ? 'applications.notifications' : 'nav.notifications');
  const allerAuxNotifications = () => go('/notifications');
  const cloche = <Badge badgeContent={unread} color="secondary"><Notifications /></Badge>;
  const notifications = accueilApplications ? (
    <Button color="inherit" startIcon={cloche} onClick={allerAuxNotifications}>{libelleNotifications}</Button>
  ) : !showBottomTabs && (
    <Tooltip title={libelleNotifications}>
      <IconButton onClick={allerAuxNotifications} aria-label={libelleNotifications} sx={{ color: 'inherit' }}>
        {cloche}
      </IconButton>
    </Tooltip>
  );

  return (
    <Box data-fond-applications={accueilApplications ? '' : undefined} sx={(theme) => ({
      display: 'flex',
      minHeight: '100vh',
      bgcolor: 'background.default',
      ...(accueilApplications && {
        '--nuage-applications': alpha(ds.brand.navyNight, theme.palette.mode === 'light' ? 0.22 : 0.09),
        '--hauteur-nuage': '6%',
        '--hauteur-lobe': '7%',
        '--ecart-nuage': '4%',
        '@media (orientation: portrait)': {
          '--hauteur-nuage': '6vw',
          '--hauteur-lobe': '7vw',
          '--ecart-nuage': '4vw',
        },
        backgroundImage: theme.palette.mode === 'light'
          ? `${NUAGES_APPLICATIONS}, linear-gradient(135deg, ${theme.palette.background.default}, ${theme.palette.background.paper})`
          : NUAGES_APPLICATIONS,
      }),
    })}>
      <LienEvitement />
      {!accueilApplications && (isDesktop ? (
        <Box sx={{ width: RAIL_WIDTH, flexShrink: 0 }}>
          <Box sx={{ position: 'fixed', top: 0, bottom: 0, insetInlineStart: 0, width: RAIL_WIDTH }}>{rail}</Box>
        </Box>
      ) : (
        <Drawer
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          ModalProps={{ keepMounted: true }}
          PaperProps={{ sx: { width: RAIL_WIDTH, bgcolor: 'background.paper' } }}
        >
          {rail}
        </Drawer>
      ))}

      <Box sx={{ flexGrow: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <AppBar
          position={accueilApplications ? 'static' : 'sticky'}
          sx={{
            top: 0,
            zIndex: (theme) => theme.zIndex.appBar,
            bgcolor: 'background.paper',
            color: 'text.primary',
            borderBottomColor: 'divider',
          }}
        >
          <Toolbar sx={{
            minHeight: { xs: 56, md: 64 },
            px: { xs: 1, sm: 2, md: 3 },
            gap: accueilApplications ? 0.5 : afficherNavigationAdmin ? { xs: 0, md: 0.5 } : 0.5,
            flexWrap: 'wrap',
            py: accueilApplications ? 0.5 : { xs: 0.5, md: 0 },
          }}>
            {!isDesktop && !accueilApplications && (
              <IconButton aria-label={t('nav.menu')} onClick={() => setDrawerOpen(true)} sx={{ color: 'inherit' }}>
                <MenuIcon />
              </IconButton>
            )}
            {!accueilApplications && !afficherNavigationAdmin && (
              <Tooltip title={t('applications.retour')}>
                <IconButton component={RouterLink} to="/applications" aria-label={t('applications.retour')} sx={{ color: 'inherit', minWidth: 44, minHeight: 44 }}><Apps /></IconButton>
              </Tooltip>
            )}
            <Box sx={accueilApplications ? {
              flexGrow: 1,
              flexBasis: { xs: '100%', md: 'auto' },
              minInlineSize: 0,
              display: 'flex',
              alignItems: 'center',
              flexWrap: 'wrap',
              columnGap: 2,
              paddingInline: 1,
            } : { flexGrow: 1, minWidth: afficherNavigationAdmin ? { xs: 0, md: 80 } : 80, marginInlineStart: 1 }}>
              {accueilApplications && <MarquePlanner hauteur={24} />}
              {application && <Breadcrumbs aria-label={t('applications.titre')} sx={{ fontSize: 12, display: { xs: 'none', sm: 'block' } }}>
                <Link component={RouterLink} to="/applications" color="inherit" underline="hover">{t('applications.titre')}</Link>
                <Link component={RouterLink} to={application.chemin} color="inherit" underline="hover">{t(`applications.${application.id}.titre`)}</Link>
              </Breadcrumbs>}
              <Typography component="h1" noWrap={!accueilApplications} sx={{ fontFamily: accueilApplications ? 'inherit' : 'Inter, system-ui, sans-serif', fontWeight: 600, fontSize: { xs: 16, md: 18 }, overflowWrap: accueilApplications ? 'anywhere' : undefined }}>{title}</Typography>
            </Box>
            {accueilApplications && notifications}
            {accueilApplications && <CompteApplications aller={go} deconnecter={handleLogout} avecLibelle />}
            <Aide aller={go} avecLibelle={accueilApplications} />
            <SelecteurEspaces role={role} avecLibelle={accueilApplications} />
            {!accueilApplications && <CompteApplications aller={go} deconnecter={handleLogout} />}
            {accueilApplications && (role === 'etudiant' || role === 'enseignant') && (
              <Button component={RouterLink} to={`/dashboard/${role}`}>{t('applications.tableauDeBord')}</Button>
            )}
            {role === 'admin' && (accueilApplications ? (
              <Button color="inherit" onClick={() => setSearchOpen(true)}>{t('applications.rechercheGlobale')}</Button>
            ) : (
              <Tooltip title={t('nav.search')}>
                <IconButton onClick={() => setSearchOpen(true)} aria-label={t('nav.search')} sx={{ color: 'inherit' }}>
                  <Search />
                </IconButton>
              </Tooltip>
            ))}
            {!accueilApplications && notifications}
            {afficherNavigationAdmin && (
              <Box component="nav" aria-label={t(accueilApplications ? 'applications.navigationAdmin' : 'tableauDeBord.navigationAdmin')} sx={{
                display: 'flex',
                flexBasis: accueilApplications ? 'auto' : { xs: '100%', md: 'auto' },
                order: accueilApplications ? 0 : { xs: 1, md: 0 },
                '& a': { minHeight: 44, px: 1.5, textTransform: 'none' },
              }}>
                <Button component={RouterLink} to={accueilApplications ? '/dashboard/admin' : '/applications'}>
                  {t(accueilApplications ? 'applications.tableauDeBord' : 'applications.titre')}
                </Button>
              </Box>
            )}
          </Toolbar>
        </AppBar>

        <Box
          component="main"
          id={ID_CONTENU}
          tabIndex={-1}
          sx={{
            outline: 'none',
            flexGrow: 1,
            px: { xs: 1.5, sm: 2, md: 3 },
            pt: { xs: 1.5, md: 3 },
            pb: showBottomTabs ? 'calc(72px + env(safe-area-inset-bottom))' : { xs: 2, md: 4 },
            width: '100%',
            maxWidth: 1480,
            mx: 'auto',
          }}
        >
          {children}
        </Box>
        {accueilApplications && (
          <Box
            component="img"
            src={fondApplications}
            alt=""
            width={640}
            height={427}
            fetchPriority="low"
            decoding="async"
            data-illustration-applications=""
            sx={(theme) => ({
              alignSelf: 'flex-end',
              inlineSize: { xs: 'min(48vw, 12rem)', sm: 'min(36vw, 25rem)', lg: 'min(35vw, 31rem)' },
              blockSize: 'auto',
              marginInlineEnd: { xs: 2, md: 4 },
              marginBlockEnd: { xs: 2, md: 3 },
              opacity: theme.palette.mode === 'dark' ? 0.32 : 0.72,
              pointerEvents: 'none',
            })}
          />
        )}
      </Box>

      {showBottomTabs && <OngletsDuBas onglets={bottomTabs} nonLues={unread} aller={go} />}

      {role === 'admin' && <GlobalSearch open={searchOpen} onClose={() => setSearchOpen(false)} />}
    </Box>
  );
}
