import { Outlet, Navigate, Link, useNavigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import {
  LayoutDashboard,
  Briefcase,
  FileText,
  Settings,
  LogOut,
  User as UserIcon,
  ClipboardCheck,
  GraduationCap,
  Search,
  Menu,
  Calendar,
  Activity,
  UserPlus,
  Users,
  LayoutGrid,
  Heart,
  Key,
  Send,
  UserCheck,
  Clock,
  ShieldCheck,
  Lock,
  HelpCircle,
  Sun,
  Moon,
  ScrollText
} from 'lucide-react';

import useAuthStore from '../store/authStore';
import useLayoutStore from '../store/layoutStore';
import NotificationBar from '../components/NotificationBar';
import './DashboardLayout.css';

const pageVariants = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit:    { opacity: 0, y: -8 },
};

const pageTransition = {
  duration: 0.22,
  ease: [0.4, 0, 0.2, 1],
};

const NavLink = ({ to, icon: Icon, children }) => {
  const location = useLocation();
  const isActive = location.pathname === to;

  return (
    <Link
      to={to}
      className={`nav-link ${isActive ? 'active' : ''}`}
    >
      {Icon && <Icon size={18} strokeWidth={isActive ? 2.5 : 2} />}
      <span>{children}</span>
    </Link>
  );
};

const DashboardLayout = () => {
  const { isAuthenticated, user, logout } = useAuthStore();
  const { isDarkMode, isSidebarOpen, toggleDarkMode, toggleSidebar } = useLayoutStore();
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();

  const isRTL = i18n.language === 'ar';

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const displayName = user?.profil_etudiant
    ? `${user.profil_etudiant.prenom} ${user.profil_etudiant.nom}`.trim()
    : user?.profil_entreprise
    ? user.profil_entreprise.nom
    : user?.profil_chef
    ? `${user.profil_chef.prenom} ${user.profil_chef.nom}`.trim()
    : user?.courriel || 'Utilisateur';

  const avatarLetter = (
    user?.profil_etudiant?.prenom?.[0] ||
    user?.profil_entreprise?.nom?.[0] ||
    user?.profil_chef?.prenom?.[0] ||
    user?.courriel?.[0] ||
    'U'
  ).toUpperCase();

  const sidebarTransform = isSidebarOpen
    ? 'translateX(0)'
    : isRTL ? 'translateX(100%)' : 'translateX(-100%)';

  const mainMargin = isSidebarOpen
    ? isRTL ? { marginRight: '264px', marginLeft: 0 } : { marginLeft: '264px', marginRight: 0 }
    : { marginLeft: 0, marginRight: 0 };

  return (
    <div className="dashboard-container">
      {/* ── Sidebar ── */}
      <aside
        className={`sidebar${isRTL ? ' sidebar-rtl' : ''}`}
        style={{ transform: sidebarTransform }}
      >
        <div className="sidebar-logo">
          <div className="logo-icon">
            <GraduationCap color="white" size={20} />
          </div>
          <h2 className="logo-text">internHub</h2>
        </div>

        <nav className="nav-container">
          {user?.role === 'Étudiant' && (
            <>
              <p className="nav-section-label">{t('nav.principal')}</p>
              <NavLink to="/espace/profil" icon={UserIcon}>{t('nav.student.profile')}</NavLink>
              <NavLink to="/espace/offres" icon={Search}>{t('nav.student.offers')}</NavLink>
              <NavLink to="/espace/candidatures" icon={FileText}>{t('nav.student.applications')}</NavLink>
              <NavLink to="/espace/mon-stage" icon={Briefcase}>{t('nav.student.internship')}</NavLink>
              <NavLink to="/espace/favoris" icon={Heart}>{t('nav.student.favorites')}</NavLink>
              <NavLink to="/espace/evaluations" icon={ClipboardCheck}>{t('nav.student.evaluations')}</NavLink>
              <div className="nav-section-divider">
                <p className="nav-section-label">{t('nav.compte')}</p>
                <NavLink to="/espace/settings" icon={Lock}>{t('nav.student.security')}</NavLink>
                <NavLink to="/espace/help" icon={HelpCircle}>{t('nav.student.help')}</NavLink>
                <div onClick={handleLogout} style={{ cursor: 'pointer' }}>
                  <NavLink to="#" icon={LogOut}>{t('common.logout')}</NavLink>
                </div>
              </div>
            </>
          )}

          {user?.role === 'Entreprise' && (
            <>
              <p className="nav-section-label">{t('nav.gestion')}</p>
              <NavLink to="/espace/entreprise/profil" icon={UserIcon}>{t('nav.company.profile')}</NavLink>
              <NavLink to="/espace/entreprise/offres" icon={Briefcase}>{t('nav.company.offers')}</NavLink>
              <NavLink to="/espace/entreprise/candidatures" icon={Users}>{t('nav.company.applications')}</NavLink>
              <NavLink to="/espace/entreprise/mes-stagiaires" icon={UserCheck}>{t('nav.company.interns')}</NavLink>
              <NavLink to="/espace/entreprise/absences" icon={Clock}>{t('nav.company.absences')}</NavLink>
              <NavLink to="/espace/entreprise/conventions" icon={FileText}>{t('nav.company.conventions')}</NavLink>
              <NavLink to="/espace/entreprise/evaluations" icon={ShieldCheck}>{t('nav.company.evaluations')}</NavLink>
              <div className="nav-section-divider">
                <p className="nav-section-label">{t('nav.compte')}</p>
                <NavLink to="/espace/entreprise/password" icon={Lock}>{t('nav.company.password')}</NavLink>
                <div onClick={handleLogout} style={{ cursor: 'pointer' }}>
                  <NavLink to="#" icon={LogOut}>{t('common.logout')}</NavLink>
                </div>
              </div>
            </>
          )}

          {user?.role === 'Chef_Departement' && (
            <>
              <p className="nav-section-label">{t('nav.supervision')}</p>
              <NavLink to="/espace/chef/analytics" icon={Activity}>{t('nav.chief.overview')}</NavLink>
              <NavLink to="/espace/chef/conventions" icon={FileText}>{t('nav.chief.conventions')}</NavLink>
              <NavLink to="/espace/chef/stagiaires" icon={Users}>{t('nav.chief.interns')}</NavLink>
              <NavLink to="/espace/chef/rapports" icon={ClipboardCheck}>{t('nav.chief.reports')}</NavLink>
              <NavLink to="/espace/chef/absences" icon={Calendar}>{t('nav.chief.absences')}</NavLink>
              <div className="nav-section-divider">
                <p className="nav-section-label">{t('nav.compte')}</p>
                <NavLink to="/espace/chef/guide" icon={HelpCircle}>{t('nav.chief.guide')}</NavLink>
                <NavLink to="/espace/profil" icon={Settings}>{t('nav.chief.profile')}</NavLink>
                <div onClick={handleLogout} style={{ cursor: 'pointer' }}>
                  <NavLink to="#" icon={LogOut}>{t('common.logout')}</NavLink>
                </div>
              </div>
            </>
          )}

          {user?.role === 'Admin' && (
            <>
              <p className="nav-section-label">{t('nav.administration')}</p>
              <NavLink to="/espace/admin/analytics" icon={Activity}>{t('nav.admin.overview')}</NavLink>
              <NavLink to="/espace/admin/chefs" icon={UserPlus}>{t('nav.admin.chiefs')}</NavLink>
              <NavLink to="/espace/admin/utilisateurs" icon={Users}>{t('nav.admin.users')}</NavLink>
              <NavLink to="/espace/admin/offres" icon={Briefcase}>{t('nav.admin.offers')}</NavLink>
              <NavLink to="/espace/admin/evaluations" icon={ClipboardCheck}>{t('nav.admin.evaluations')}</NavLink>
              <NavLink to="/espace/admin/logs" icon={ScrollText}>{t('nav.admin.logs')}</NavLink>
              <div className="nav-section-divider">
                <p className="nav-section-label">{t('nav.compte')}</p>
                <NavLink to="/espace/profil" icon={Settings}>{t('nav.admin.settings')}</NavLink>
                <div onClick={handleLogout} style={{ cursor: 'pointer' }}>
                  <NavLink to="#" icon={LogOut}>{t('common.logout')}</NavLink>
                </div>
              </div>
            </>
          )}
        </nav>

        {/* User footer */}
        <div className="sidebar-user">
          <div className="sidebar-user-avatar">{avatarLetter}</div>
          <div className="sidebar-user-info">
            <div className="sidebar-user-name">{displayName}</div>
            <div className="sidebar-user-role">{user?.role?.replace('_', ' ')}</div>
          </div>
        </div>
      </aside>

      {/* ── Main Content ── */}
      <div
        className="main-content"
        style={mainMargin}
      >
        {/* Topbar */}
        <header className="topbar">
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <button
              onClick={toggleSidebar}
              className="icon-button"
              aria-label={t('common.toggleSidebar')}
            >
              <Menu size={20} />
            </button>
          </div>

          <div className="topbar-actions">
            <div className="search-container">
              <Search size={15} className="search-icon" />
              <input
                type="text"
                placeholder={t('common.search')}
                className="search-input"
              />
            </div>

            <button
              onClick={toggleDarkMode}
              className="icon-button"
              title={t('common.darkMode')}
            >
              {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            <NotificationBar />

            <div className="role-badge">
              {user?.role === 'Étudiant' ? 'Étudiant' : user?.role?.replace('_', ' ')}
            </div>

            <button
              onClick={handleLogout}
              className="icon-button logout-button"
              title={t('common.logout')}
            >
              <LogOut size={18} />
            </button>
          </div>
        </header>

        {/* Page Content */}
        <AnimatePresence mode="wait" initial={false}>
          <motion.main
            key={location.pathname}
            className="page-main"
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={pageTransition}
          >
            <Outlet />
          </motion.main>
        </AnimatePresence>
      </div>
    </div>
  );
};

export default DashboardLayout;
