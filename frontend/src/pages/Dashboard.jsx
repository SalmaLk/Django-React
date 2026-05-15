import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ClipboardCheck,
  Briefcase,
  TrendingUp,
  Activity,
  ArrowUpRight,
  Clock,
  CheckCircle2,
  UserPlus,
  Calendar,
  AlertCircle,
  Zap,
  Star,
  ShieldCheck,
  ChevronRight,
  Heart
} from 'lucide-react';
import useAuthStore from '../store/authStore';
import api from '../services/api';
import './Dashboard.css';

const StatCard = ({ title, value, subtext, icon: Icon, color, delay, link }) => {
  const navigate = useNavigate();
  return (
    <div
      className="glass-panel stat-card-modern"
      onClick={link ? () => navigate(link) : undefined}
      style={{ animationDelay: `${delay}ms`, padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem', position: 'relative', overflow: 'hidden', cursor: link ? 'pointer' : 'default' }}
    >
      <div style={{ position: 'absolute', top: '-10px', right: '-10px', width: '80px', height: '80px', backgroundColor: `var(--${color})`, opacity: 0.05, borderRadius: '50%', filter: 'blur(20px)' }} />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ width: '48px', height: '48px', borderRadius: '14px', backgroundColor: `var(--${color}-light)`, color: `var(--${color})`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon size={24} />
        </div>
        <div style={{ color: link ? `var(--${color})` : 'var(--text-muted)' }}>
          <ArrowUpRight size={20} />
        </div>
      </div>
      <div>
        <div style={{ fontSize: '0.8rem', fontWeight: '800', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.5rem' }}>{title}</div>
        <div style={{ fontSize: '2.5rem', fontWeight: '950', color: 'var(--text-main)', lineHeight: 1 }}>{value}</div>
        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <TrendingUp size={14} color={`var(--${color})`} />
          {subtext}
        </div>
      </div>
    </div>
  );
};

const Dashboard = () => {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const role = user?.role || 'Étudiant';

  const { data: statsData, isLoading: isLoadingStats } = useQuery({
    queryKey: ['dashboard-stats', role],
    queryFn: async () => {
      let endpoint = 'candidatures/';
      if (role === 'Entreprise') endpoint = 'offres/mes-offres/';
      if (role === 'Chef_Departement') endpoint = 'conventions/';
      if (role === 'Admin') endpoint = 'admin/chefs/';
      const response = await api.get(endpoint);
      return response.data;
    }
  });

  const displayName = useMemo(() => {
    if (user?.profil_entreprise?.nom) return user.profil_entreprise.nom;
    if (user?.profil_etudiant?.prenom) return user.profil_etudiant.prenom;
    return user?.courriel?.split('@')[0] ?? 'vous';
  }, [user]);

  const greeting = useMemo(() => {
    const h = new Date().getHours();
    if (h < 12) return t('dashboard.morning');
    if (h < 18) return t('dashboard.afternoon');
    return t('dashboard.evening');
  }, [t]);

  const getConfig = () => {
    const results = Array.isArray(statsData) ? statsData : (statsData?.results || []);

    switch (role) {
      case 'Entreprise': {
        return {
          subtitle: t('dashboard.company.subtitle'),
          stats: [
            { title: t('dashboard.company.stats.offers'), value: results.length, subtext: t('dashboard.company.stats.offersSubtext'), icon: Briefcase, color: 'primary', link: '/espace/entreprise/offres' },
            { title: t('dashboard.company.stats.applications'), value: results.reduce((acc, curr) => acc + (curr.candidatures_count || 0), 0), subtext: t('dashboard.company.stats.applicationsSubtext'), icon: ClipboardCheck, color: 'success', link: '/espace/entreprise/candidatures' },
            { title: t('dashboard.company.stats.toReview'), value: results.reduce((acc, curr) => acc + (curr.pending_count || 0), 0), subtext: t('dashboard.company.stats.toReviewSubtext'), icon: Clock, color: 'accent', link: '/espace/entreprise/candidatures' }
          ],
          activityTitle: t('dashboard.company.activityTitle'),
          nextSteps: [
            { label: t('dashboard.company.steps.publishOffer'), done: results.length > 0, link: '/espace/entreprise/creer-offre' },
            { label: t('dashboard.company.steps.reviewApplications'), done: results.every(o => (o.pending_count || 0) === 0), link: '/espace/entreprise/candidatures' },
            { label: t('dashboard.company.steps.checkProfile'), done: !!user?.profil_entreprise?.logo, link: '/espace/entreprise/profil' }
          ]
        };
      }
      case 'Chef_Departement': {
        return {
          subtitle: t('dashboard.chief.subtitle'),
          stats: [
            { title: t('dashboard.chief.stats.conventions'), value: results.length, subtext: t('dashboard.chief.stats.conventionsSubtext'), icon: ClipboardCheck, color: 'primary', link: '/espace/chef/conventions' },
            { title: t('dashboard.chief.stats.pending'), value: results.filter(c => c.statut === 'En_attente_validation').length, subtext: t('dashboard.chief.stats.pendingSubtext'), icon: Clock, color: 'accent', link: '/espace/chef/conventions' },
            { title: t('dashboard.chief.stats.active'), value: results.filter(c => c.statut === 'Validée').length, subtext: t('dashboard.chief.stats.activeSubtext'), icon: CheckCircle2, color: 'success', link: '/espace/chef/conventions' }
          ],
          activityTitle: t('dashboard.chief.activityTitle'),
          nextSteps: [
            { label: t('dashboard.chief.steps.validateConventions'), done: results.filter(c => c.statut === 'En_attente_validation').length === 0, link: '/espace/chef/conventions' },
            { label: t('dashboard.chief.steps.reviewReports'), done: false, link: '/espace/chef/rapports' },
            { label: t('dashboard.chief.steps.checkStats'), done: true, link: '/espace/chef/analytics' }
          ]
        };
      }
      case 'Admin': {
        return {
          subtitle: t('dashboard.admin.subtitle'),
          stats: [
            { title: t('dashboard.admin.stats.chiefs'), value: results.length, subtext: t('dashboard.admin.stats.chiefsSubtext'), icon: UserPlus, color: 'primary', link: '/espace/admin/chefs' },
            { title: t('dashboard.admin.stats.moderation'), value: '0', subtext: t('dashboard.admin.stats.moderationSubtext'), icon: Clock, color: 'accent', link: '/espace/admin/offres' },
            { title: t('dashboard.admin.stats.users'), value: '128', subtext: t('dashboard.admin.stats.usersSubtext'), icon: CheckCircle2, color: 'success', link: '/espace/admin/utilisateurs' }
          ],
          activityTitle: t('dashboard.admin.activityTitle'),
          nextSteps: [
            { label: t('dashboard.admin.steps.manageChiefs'), done: results.length > 0, link: '/espace/admin/chefs' },
            { label: t('dashboard.admin.steps.moderateOffers'), done: true, link: '/espace/admin/offres' },
            { label: t('dashboard.admin.steps.globalConfig'), done: false, link: '/espace/profil' }
          ]
        };
      }
      default: { // Étudiant
        const hasCV = !!user?.profil_etudiant?.cv;
        const hasApplied = results.length > 0;
        const profileComplete = !!user?.profil_etudiant?.telephone;
        return {
          subtitle: t('dashboard.student.subtitle'),
          stats: [
            { title: t('dashboard.student.stats.applications'), value: results.length, subtext: t('dashboard.student.stats.applicationsSubtext'), icon: ClipboardCheck, color: 'primary', link: '/espace/candidatures' },
            { title: t('dashboard.student.stats.favorites'), value: user?.favoris_count || '0', subtext: t('dashboard.student.stats.favoritesSubtext'), icon: Heart, color: 'warning', link: '/espace/favoris' },
            { title: t('dashboard.student.stats.profile'), value: `${hasCV ? 100 : 50}%`, subtext: t('dashboard.student.stats.profileSubtext'), icon: Zap, color: 'accent', link: '/espace/profil' }
          ],
          activityTitle: t('dashboard.student.activityTitle'),
          nextSteps: [
            { label: t('dashboard.student.steps.uploadCV'), done: hasCV, link: '/espace/profil' },
            { label: t('dashboard.student.steps.applyOffers'), done: hasApplied, link: '/espace/offres' },
            { label: t('dashboard.student.steps.completeProfile'), done: profileComplete, link: '/espace/profil' }
          ]
        };
      }
    }
  };

  const config = getConfig();
  const results = Array.isArray(statsData) ? statsData : (statsData?.results || []);

  const spaceLabel =
    role === 'Entreprise' ? t('dashboard.spaces.company') :
    role === 'Étudiant'   ? t('dashboard.spaces.student') :
    role === 'Chef_Departement' ? t('dashboard.spaces.chief') :
    t('dashboard.spaces.admin');

  return (
    <div className="animate-fade-in" style={{ maxWidth: '1400px', margin: '0 auto' }}>
      <div style={{ marginBottom: '3rem' }}>
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
          color: 'var(--primary)', fontWeight: '700', textTransform: 'uppercase',
          fontSize: '0.68rem', letterSpacing: '0.15em', marginBottom: '0.75rem',
          padding: '0.3rem 0.75rem', backgroundColor: 'var(--primary-light)',
          borderRadius: '6px', border: '1px solid rgba(127,86,217,.2)',
        }}>
          <Activity size={12} />
          {spaceLabel}
        </div>

        <h1 style={{ fontSize: 'clamp(2rem, 4vw, 2.75rem)', fontWeight: '900', color: 'var(--text-main)', letterSpacing: '-0.03em', margin: 0, lineHeight: 1.1 }}>
          {greeting},{' '}
          <span className="gradient-text">{displayName}</span>
          {' '}👋
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1rem', marginTop: '0.6rem', lineHeight: 1.6 }}>
          {config.subtitle}
        </p>
      </div>

      <div className="grid-page-3col" style={{ marginBottom: '4rem' }}>
        {config.stats.map((stat, i) => (
          <StatCard key={i} {...stat} value={isLoadingStats ? '...' : stat.value} delay={i * 100} />
        ))}
      </div>

      <div className="grid-page-2col-lg">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
            <div style={{ padding: '0.5rem', backgroundColor: 'var(--primary-light)', borderRadius: '10px', color: 'var(--primary)' }}><Activity size={20} /></div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: '900', margin: 0 }}>{config.activityTitle}</h2>
          </div>

          <div className="glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
            {results.length === 0 ? (
              <div style={{ padding: '6rem 2rem', textAlign: 'center' }}>
                <div style={{ width: '64px', height: '64px', borderRadius: '50%', backgroundColor: 'var(--surface-hover)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem', color: 'var(--text-muted)' }}>
                  <AlertCircle size={32} />
                </div>
                <p style={{ color: 'var(--text-muted)', fontWeight: '600' }}>{t('dashboard.noRecords')}</p>
                <button className="secondary" style={{ marginTop: '1.5rem', borderRadius: '12px' }} onClick={() => navigate('/espace/offres')}>{t('dashboard.explore')}</button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                {results.slice(0, 5).map((record, i) => (
                  <div key={i} style={{
                    padding: '1.5rem 2.5rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    borderBottom: i === 4 || i === results.length - 1 ? 'none' : '1px solid var(--surface-border)',
                    transition: 'background-color 0.2s'
                  }}
                  className="hover-bg-surface"
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                      <div style={{
                        width: '44px', height: '44px', borderRadius: '12px',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        background: record.statut === 'Acceptée' || record.statut === 'Validée' ? 'var(--success-light)' : 'var(--primary-light)',
                        color: record.statut === 'Acceptée' || record.statut === 'Validée' ? 'var(--success)' : 'var(--primary)',
                        border: '1px solid currentColor'
                      }}>
                        {record.statut === 'Acceptée' || record.statut === 'Validée' ? <CheckCircle2 size={22} /> : <Clock size={22} />}
                      </div>
                      <div>
                        <div style={{ fontWeight: '800', fontSize: '1.05rem', color: 'var(--text-main)' }}>
                          {record.titre || record.offre_titre || record.numero_convention || `Mise à jour #${record.id}`}
                        </div>
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: '600', marginTop: '0.2rem' }}>
                          <Calendar size={12} style={{ display: 'inline', marginRight: '6px' }} />
                          {new Date(record.postule_le || record.cree_le || record.publie_le || Date.now()).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}
                        </div>
                      </div>
                    </div>
                    <span style={{
                      padding: '0.5rem 1rem', borderRadius: '10px', fontSize: '0.7rem', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '0.1em',
                      background: record.statut === 'Acceptée' || record.statut === 'Validée' ? 'var(--success-light)' : 'var(--surface-hover)',
                      color: record.statut === 'Acceptée' || record.statut === 'Validée' ? 'var(--success)' : 'var(--text-muted)',
                      border: '1px solid currentColor'
                    }}>
                      {record.statut?.replace('_', ' ') || 'EN ATTENTE'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <aside style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
            <div style={{ padding: '0.5rem', backgroundColor: 'var(--success-light)', borderRadius: '10px', color: 'var(--success)' }}><ShieldCheck size={20} /></div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: '900', margin: 0 }}>{t('dashboard.nextSteps')}</h2>
          </div>

          <div className="glass-panel" style={{ padding: '2.5rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {config.nextSteps.map((task, i) => (
                <div
                  key={i}
                  onClick={() => task.link !== '#' && navigate(task.link)}
                  style={{
                    display: 'flex', alignItems: 'center', padding: '1.25rem', borderRadius: '18px',
                    background: task.done ? 'var(--success-light)' : 'var(--surface-hover)',
                    border: `1px solid ${task.done ? 'var(--success)33' : 'var(--surface-border)'}`,
                    cursor: 'pointer', transition: 'all 0.3s ease',
                    color: task.done ? 'var(--success)' : 'var(--text-main)',
                    position: 'relative'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.02)'}
                  onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                >
                  <div style={{ marginRight: '1.25rem' }}>
                    {task.done ? <CheckCircle2 size={26} /> : <div style={{ width: '26px', height: '26px', borderRadius: '50%', border: '2px solid var(--surface-border)', backgroundColor: 'var(--surface-card)' }} />}
                  </div>
                  <span style={{ fontWeight: '800', flex: 1, fontSize: '0.95rem' }}>{task.label}</span>
                  <ChevronRight size={20} style={{ opacity: 0.4 }} />
                </div>
              ))}
            </div>

            <div style={{ marginTop: '3rem', padding: '1.5rem', backgroundColor: 'var(--primary-light)', borderRadius: '16px', border: '1px solid var(--primary)33' }}>
              <h4 style={{ margin: '0 0 0.5rem 0', color: 'var(--primary)', fontWeight: '900', fontSize: '1rem' }}>{t('dashboard.tip')}</h4>
              <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: '1.5', fontWeight: '500' }}>
                {t('dashboard.tipText')}
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default Dashboard;
