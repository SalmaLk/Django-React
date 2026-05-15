import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Users,
  Search,
  Filter,
  Shield,
  Building2,
  User as UserIcon,
  CheckCircle2,
  XCircle,
  ToggleLeft,
  ToggleRight,
  Mail,
  Calendar,
  Clock,
  KeyRound,
  ShieldAlert,
  ChevronRight,
  ChevronLeft,
  UserCheck,
  Zap,
  Pencil
} from 'lucide-react';
import api from '../../services/api';

const PAGE_SIZE = 15;

const UserManagement = () => {
  const queryClient = useQueryClient();
  const [searchInput, setSearchInput]     = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [roleFilter, setRoleFilter]       = useState('All');
  const [page, setPage]                   = useState(1);
  const [resetMessage, setResetMessage]   = useState('');
  const [editingUser, setEditingUser]     = useState(null);
  const [selectedRole, setSelectedRole]   = useState('');

  // Debounce search input — avoids a request on every keystroke
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchInput), 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Reset to page 1 whenever filters change
  useEffect(() => { setPage(1); }, [debouncedSearch, roleFilter]);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-users', { page, search: debouncedSearch, role: roleFilter }],
    queryFn: async () => {
      const params = new URLSearchParams({ page });
      if (debouncedSearch) params.set('search', debouncedSearch);
      if (roleFilter !== 'All') params.set('role', roleFilter);
      const response = await api.get(`admin/utilisateurs/?${params}`);
      return response.data; // { count, next, previous, results }
    },
    placeholderData: (prev) => prev,
  });

  const users      = data?.results ?? [];
  const totalCount = data?.count   ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  const toggleStatusMutation = useMutation({
    mutationFn: ({ id, is_active }) => api.patch(`admin/utilisateurs/${id}/`, { is_active }),
    onMutate: async ({ id, is_active }) => {
      await queryClient.cancelQueries({ queryKey: ['admin-users'] });
      const snapshot = queryClient.getQueriesData({ queryKey: ['admin-users'] });
      queryClient.setQueriesData({ queryKey: ['admin-users'] }, (old) => {
        if (!old?.results) return old;
        return { ...old, results: old.results.map(u => u.id_utilisateur === id ? { ...u, is_active } : u) };
      });
      return { snapshot };
    },
    onError: (_err, _vars, context) => {
      context?.snapshot?.forEach(([key, value]) => queryClient.setQueryData(key, value));
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['admin-users'] }),
  });

  const resetPasswordMutation = useMutation({
    mutationFn: (id) => api.post(`admin/utilisateurs/${id}/reset-password/`),
    onSuccess: () => {
      setResetMessage('Lien de réinitialisation envoyé avec succès !');
      setTimeout(() => setResetMessage(''), 3000);
    }
  });

  const changeRoleMutation = useMutation({
    mutationFn: ({ id, role }) => api.patch(`admin/utilisateurs/${id}/`, { role }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      setEditingUser(null);
    },
    onError: (err) => {
      alert(err.response?.data?.detail || err.response?.data?.error || err.message || 'Erreur lors du changement de rôle.');
    }
  });

  const getRoleBadge = (role) => {
    const styles = {
      'Étudiant':        { bg: 'var(--primary-light)', color: 'var(--primary)',   icon: UserIcon   },
      'Entreprise':      { bg: 'var(--success-light)', color: 'var(--success)',   icon: Building2  },
      'Chef_Departement':{ bg: 'var(--accent-light)',  color: 'var(--accent)',    icon: Shield     },
      'Admin':           { bg: 'var(--surface-hover)', color: 'var(--text-main)', icon: ShieldAlert}
    };
    const style = styles[role] || styles['Étudiant'];
    const Icon  = style.icon;
    return (
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.4rem 0.8rem', borderRadius: '10px', backgroundColor: style.bg, color: style.color, fontSize: '0.75rem', fontWeight: '800', border: `1px solid ${style.color}33`, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
        <Icon size={14} />
        {role.replace('_', ' ')}
      </div>
    );
  };

  // Build a compact page-number window: always show first, last, and up to 3 around current
  const pageNumbers = (() => {
    if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
    const delta  = 1;
    const left   = Math.max(2, page - delta);
    const right  = Math.min(totalPages - 1, page + delta);
    const pages  = [1];
    if (left > 2)            pages.push('...');
    for (let p = left; p <= right; p++) pages.push(p);
    if (right < totalPages - 1) pages.push('...');
    pages.push(totalPages);
    return pages;
  })();

  return (
    <div className="animate-fade-in" style={{ maxWidth: '1400px', margin: '0 auto' }}>
      <div style={{ marginBottom: '4rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', color: 'var(--primary)', fontWeight: '700', textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.15em', marginBottom: '1rem' }}>
          <UserCheck size={14} /> Contrôle d'Accès
        </div>
        <h1 style={{ fontSize: '3rem', fontWeight: '900', color: 'var(--text-main)', letterSpacing: '-0.02em', margin: 0 }}>
          Annuaire des <span className="gradient-text">Utilisateurs</span>
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', marginTop: '1rem' }}>Gérez les accès, modérez les comptes et supervisez l'ensemble des acteurs de la plateforme.</p>
      </div>

      {resetMessage && (
        <div style={{ backgroundColor: 'var(--success-light)', color: 'var(--success)', padding: '1.25rem 2rem', borderRadius: '16px', marginBottom: '2.5rem', fontWeight: '800', border: '1px solid var(--success)33', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <CheckCircle2 size={24} />
          {resetMessage}
        </div>
      )}

      {/* FILTERS & SEARCH */}
      <div className="glass-panel" style={{ marginBottom: '2.5rem', display: 'flex', gap: '2rem', alignItems: 'center', padding: '1.5rem 2.5rem' }}>
        <div style={{ position: 'relative', flex: 1 }}>
          <Search size={22} style={{ position: 'absolute', left: '1.25rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--primary)' }} />
          <input
            type="text"
            placeholder="Rechercher par courriel..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            style={{ width: '100%', padding: '1.1rem 1.1rem 1.1rem 4rem', borderRadius: '14px', border: '1px solid var(--border)', backgroundColor: 'var(--surface-card)', color: 'var(--text-main)', fontSize: '1rem', fontWeight: '600' }}
          />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Filter size={20} color="var(--text-muted)" />
            <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} style={{ padding: '0.8rem 2rem 0.8rem 1rem', borderRadius: '12px', border: '1px solid var(--border)', backgroundColor: 'var(--surface-card)', color: 'var(--text-main)', fontWeight: '700', appearance: 'none', cursor: 'pointer' }}>
              <option value="All">Tous les rôles</option>
              <option value="Étudiant">Étudiants</option>
              <option value="Entreprise">Entreprises</option>
              <option value="Chef_Departement">Chefs Dépt.</option>
              <option value="Admin">Administrateurs</option>
            </select>
          </div>
          {totalCount > 0 && (
            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: '700', whiteSpace: 'nowrap' }}>
              {totalCount} utilisateur{totalCount > 1 ? 's' : ''}
            </div>
          )}
        </div>
      </div>

      <div className="glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead style={{ backgroundColor: 'var(--surface-section)', borderBottom: '1px solid var(--surface-border)' }}>
              <tr>
                <th style={{ padding: '1.5rem 2.5rem', fontSize: '0.75rem', fontWeight: '900', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Informations de Compte</th>
                <th style={{ padding: '1.5rem 2.5rem', fontSize: '0.75rem', fontWeight: '900', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Rôle Système</th>
                <th style={{ padding: '1.5rem 2.5rem', fontSize: '0.75rem', fontWeight: '900', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Vérification</th>
                <th style={{ padding: '1.5rem 2.5rem', fontSize: '0.75rem', fontWeight: '900', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>État</th>
                <th style={{ padding: '1.5rem 2.5rem', fontSize: '0.75rem', fontWeight: '900', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                [1, 2, 3, 4, 5].map(i => (
                  <tr key={i}><td colSpan="5" style={{ padding: '1.5rem' }}><div style={{ height: '40px', backgroundColor: 'var(--surface-hover)', borderRadius: '12px', animation: 'pulse 2s infinite' }}></div></td></tr>
                ))
              ) : users.length === 0 ? (
                <tr><td colSpan="5" style={{ padding: '6rem 2rem', textAlign: 'center', color: 'var(--text-muted)', fontWeight: '600' }}>Aucun utilisateur trouvé.</td></tr>
              ) : users.map(user => (
                <tr key={user.id_utilisateur} style={{ borderBottom: '1px solid var(--surface-border)', transition: 'background-color 0.2s' }} className="hover-bg-surface">
                  <td style={{ padding: '1.5rem 2.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                      <div style={{ width: '44px', height: '44px', borderRadius: '12px', backgroundColor: 'var(--surface-hover)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--surface-border)', color: 'var(--primary)' }}>
                        <Mail size={20} />
                      </div>
                      <div>
                        <div style={{ fontWeight: '800', fontSize: '1.05rem', color: 'var(--text-main)' }}>{user.courriel}</div>
                        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.4rem', marginTop: '0.2rem', fontWeight: '600' }}>
                          <Calendar size={14} /> Créé le {new Date(user.cree_le).toLocaleDateString('fr-FR')}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '1.5rem 2.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      {getRoleBadge(user.role)}
                      <button
                        onClick={() => { setEditingUser(user); setSelectedRole(user.role); }}
                        title="Changer le rôle"
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: '0.3rem', borderRadius: '6px', display: 'flex', alignItems: 'center', transition: 'color 0.2s' }}
                        onMouseEnter={e => e.currentTarget.style.color = 'var(--primary)'}
                        onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
                      >
                        <Pencil size={14} />
                      </button>
                    </div>
                  </td>
                  <td style={{ padding: '1.5rem 2.5rem' }}>
                    {user.is_verified ? (
                      <div style={{ color: 'var(--success)', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', fontWeight: '800' }}>
                        <CheckCircle2 size={18} /> Vérifié
                      </div>
                    ) : (
                      <div style={{ color: 'var(--warning)', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', fontWeight: '800' }}>
                        <Clock size={18} /> En attente
                      </div>
                    )}
                  </td>
                  <td style={{ padding: '1.5rem 2.5rem' }}>
                    <div
                      onClick={() => toggleStatusMutation.mutate({ id: user.id_utilisateur, is_active: !user.is_active })}
                      style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.75rem', color: user.is_active ? 'var(--success)' : 'var(--error)', fontWeight: '850', fontSize: '0.9rem' }}
                    >
                      {user.is_active ? <ToggleRight size={32} /> : <ToggleLeft size={32} />}
                      <span style={{ minWidth: '70px' }}>{user.is_active ? 'ACTIF' : 'BANNI'}</span>
                    </div>
                  </td>
                  <td style={{ padding: '1.5rem 2.5rem', textAlign: 'right' }}>
                    <button
                      className="secondary"
                      onClick={() => resetPasswordMutation.mutate(user.id_utilisateur)}
                      disabled={resetPasswordMutation.isPending}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '0.6rem', padding: '0.75rem 1.25rem', fontSize: '0.85rem', borderRadius: '12px', fontWeight: '800', border: '1px solid var(--surface-border)' }}
                    >
                      <KeyRound size={16} />
                      Réinitialiser
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* PAGINATION CONTROLS */}
        {totalPages > 1 && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1.25rem 2.5rem', borderTop: '1px solid var(--surface-border)', backgroundColor: 'var(--surface-section)' }}>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: '700' }}>
              Page {page} sur {totalPages} — {totalCount} résultat{totalCount > 1 ? 's' : ''}
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <PageBtn onClick={() => setPage(p => p - 1)} disabled={page === 1} title="Page précédente">
                <ChevronLeft size={16} />
              </PageBtn>

              {pageNumbers.map((p, idx) =>
                p === '...' ? (
                  <span key={`ellipsis-${idx}`} style={{ padding: '0 0.4rem', color: 'var(--text-muted)', fontWeight: '700', fontSize: '0.9rem' }}>…</span>
                ) : (
                  <PageBtn key={p} onClick={() => setPage(p)} active={p === page}>
                    {p}
                  </PageBtn>
                )
              )}

              <PageBtn onClick={() => setPage(p => p + 1)} disabled={page === totalPages} title="Page suivante">
                <ChevronRight size={16} />
              </PageBtn>
            </div>
          </div>
        )}
      </div>

      {/* ROLE CHANGE MODAL */}
      {editingUser && (
        <div
          style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '2rem' }}
          onClick={(e) => { if (e.target === e.currentTarget) setEditingUser(null); }}
        >
          <div className="glass-panel animate-fade-in" style={{ padding: '3.5rem', width: '100%', maxWidth: '480px', borderRadius: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', marginBottom: '2.5rem', paddingBottom: '2rem', borderBottom: '1px solid var(--surface-border)' }}>
              <div style={{ padding: '0.75rem', backgroundColor: 'var(--primary-light)', borderRadius: '14px', color: 'var(--primary)' }}>
                <Shield size={24} />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.4rem', fontWeight: '900' }}>Modifier le rôle</h3>
                <p style={{ margin: '0.2rem 0 0 0', color: 'var(--text-muted)', fontWeight: '600', fontSize: '0.9rem' }}>{editingUser.courriel}</p>
              </div>
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ fontSize: '0.8rem', fontWeight: '900', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', display: 'block', marginBottom: '0.75rem' }}>
                Nouveau rôle
              </label>
              <select
                value={selectedRole}
                onChange={e => setSelectedRole(e.target.value)}
                style={{ width: '100%', padding: '1rem 1.25rem', borderRadius: '14px', border: '1px solid var(--border)', backgroundColor: 'var(--surface-card)', color: 'var(--text-main)', fontWeight: '700', fontSize: '1rem', cursor: 'pointer' }}
              >
                <option value="Étudiant">Étudiant</option>
                <option value="Entreprise">Entreprise</option>
                <option value="Chef_Departement">Chef de Département</option>
                <option value="Admin">Administrateur</option>
              </select>
            </div>

            {selectedRole !== editingUser.role && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '1rem 1.25rem', borderRadius: '12px', backgroundColor: 'var(--warning-light)', color: 'var(--warning)', fontSize: '0.85rem', fontWeight: '700', marginBottom: '1.5rem', border: '1px solid var(--warning)33' }}>
                <ShieldAlert size={18} />
                Ce changement modifie les accès de cet utilisateur sur la plateforme.
              </div>
            )}

            <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
              <button
                className="primary"
                onClick={() => changeRoleMutation.mutate({ id: editingUser.id_utilisateur, role: selectedRole })}
                disabled={selectedRole === editingUser.role || changeRoleMutation.isPending}
                style={{ flex: 1, padding: '1rem', borderRadius: '14px', fontWeight: '900', fontSize: '1rem' }}
              >
                {changeRoleMutation.isPending ? 'Mise à jour...' : 'Confirmer'}
              </button>
              <button
                className="secondary"
                onClick={() => setEditingUser(null)}
                style={{ flex: 1, padding: '1rem', borderRadius: '14px', fontWeight: '900', fontSize: '1rem', border: '1px solid var(--border)' }}
              >
                Annuler
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const PageBtn = ({ children, onClick, disabled, active, title }) => (
  <button
    onClick={onClick}
    disabled={disabled}
    title={title}
    style={{
      minWidth: '36px',
      height: '36px',
      padding: '0 0.6rem',
      borderRadius: '10px',
      border: active ? '1.5px solid var(--primary)' : '1px solid var(--surface-border)',
      backgroundColor: active ? 'var(--primary)' : 'var(--surface-card)',
      color: active ? 'white' : disabled ? 'var(--text-muted)' : 'var(--text-main)',
      fontWeight: '800',
      fontSize: '0.85rem',
      cursor: disabled ? 'not-allowed' : 'pointer',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      opacity: disabled ? 0.45 : 1,
      transition: 'background-color 0.15s, color 0.15s',
    }}
  >
    {children}
  </button>
);

export default UserManagement;
