import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  UserPlus, 
  ShieldCheck, 
  Trash2, 
  Mail, 
  Building2, 
  User, 
  Search,
  Plus,
  X,
  CheckCircle2,
  AlertCircle,
  GraduationCap,
  ChevronRight,
  ShieldAlert,
  Zap
} from 'lucide-react';
import api from '../../services/api';

const ChefManagement = () => {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    courriel: '',
    password: '',
    prenom: '',
    nom: '',
    departement_id: ''
  });
  const [message, setMessage] = useState('');

  // Fetch Chefs
  const { data: chefs = [], isLoading } = useQuery({
    queryKey: ['admin-chefs'],
    queryFn: async () => {
      const response = await api.get('admin/chefs/');
      return response.data;
    }
  });

  // Fetch Departements
  const { data: departments = [] } = useQuery({
    queryKey: ['departments-list'],
    queryFn: async () => {
      const response = await api.get('departements/');
      return response.data;
    }
  });

  // Mutations
  const createMutation = useMutation({
    mutationFn: (data) => api.post('admin/chefs/', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-chefs'] });
      setIsModalOpen(false);
      setMessage('Chef de Département créé avec succès !');
      setFormData({ courriel: '', password: '', prenom: '', nom: '', departement_id: '' });
      setTimeout(() => setMessage(''), 3000);
    },
    onError: (error) => {
      setMessage(error.response?.data?.error || 'Échec de la création du chef.');
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`admin/chefs/${id}/`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-chefs'] });
      setMessage('Compte supprimé avec succès.');
      setTimeout(() => setMessage(''), 3000);
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    createMutation.mutate(formData);
  };

  const filteredChefs = chefs.filter(c => 
    c.nom.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.prenom.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.departement_nom.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="animate-fade-in" style={{ maxWidth: '1400px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '4rem', flexWrap: 'wrap', gap: '2rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', color: 'var(--primary)', fontWeight: '700', textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.15em', marginBottom: '1rem' }}>
            <Zap size={14} /> Supervision Académique
          </div>
          <h1 style={{ fontSize: '3rem', fontWeight: '900', color: 'var(--text-main)', letterSpacing: '-0.02em', margin: 0 }}>
            Gestion des <span className="gradient-text">Chefs de Département</span>
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', marginTop: '1rem' }}>Assignez et gérez les responsables académiques par département.</p>
        </div>
        <button className="primary" onClick={() => setIsModalOpen(true)} style={{ padding: '1.25rem 2.5rem', borderRadius: '16px', fontWeight: '900', boxShadow: '0 8px 24px var(--primary-glow)', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <UserPlus size={22} />
          Assigner un Nouveau Chef
        </button>
      </div>

      {message && (
        <div style={{ backgroundColor: message.includes('succès') ? 'var(--success-light)' : 'var(--error-light)', color: message.includes('succès') ? 'var(--success)' : 'var(--error)', padding: '1.25rem 2rem', borderRadius: '16px', marginBottom: '3rem', display: 'flex', alignItems: 'center', gap: '1rem', fontWeight: '800', border: `1px solid ${message.includes('succès') ? 'var(--success)33' : 'var(--error)33'}` }}>
          {message.includes('succès') ? <CheckCircle2 size={24} /> : <AlertCircle size={24} />}
          {message}
        </div>
      )}

      {/* SEARCH BAR */}
      <div className="glass-panel" style={{ marginBottom: '2.5rem', padding: '1.25rem 2rem' }}>
        <div style={{ position: 'relative' }}>
          <Search size={22} style={{ position: 'absolute', left: '1.25rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--primary)' }} />
          <input 
            type="text" 
            placeholder="Rechercher par nom, prénom ou département..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ width: '100%', padding: '1.25rem 1.25rem 1.25rem 4rem', borderRadius: '14px', border: '1px solid var(--border)', backgroundColor: 'var(--surface-card)', fontSize: '1rem', fontWeight: '600' }}
          />
        </div>
      </div>

      {/* CHEFS GRID / TABLE */}
      <div className="glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead style={{ backgroundColor: 'var(--surface-section)', borderBottom: '1px solid var(--surface-border)' }}>
                <tr>
                  <th style={{ padding: '1.5rem 2.5rem', fontSize: '0.75rem', fontWeight: '900', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Représentant Académique</th>
                  <th style={{ padding: '1.5rem 2.5rem', fontSize: '0.75rem', fontWeight: '900', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Département Assigné</th>
                  <th style={{ padding: '1.5rem 2.5rem', fontSize: '0.75rem', fontWeight: '900', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Statut du Compte</th>
                  <th style={{ padding: '1.5rem 2.5rem', fontSize: '0.75rem', fontWeight: '900', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  [1, 2, 3].map(i => (
                    <tr key={i}><td colSpan="4" style={{ padding: '2rem', textAlign: 'center' }}><div style={{ height: '40px', backgroundColor: 'var(--surface-hover)', borderRadius: '10px', animation: 'pulse 2s infinite' }}></div></td></tr>
                  ))
                ) : filteredChefs.length === 0 ? (
                  <tr>
                    <td colSpan="4" style={{ padding: '6rem 2rem', textAlign: 'center' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
                         <ShieldAlert size={48} color="var(--text-muted)" opacity={0.5} />
                         <div style={{ color: 'var(--text-muted)', fontWeight: '600' }}>Aucun chef de département ne correspond à votre recherche.</div>
                      </div>
                    </td>
                  </tr>
                ) : filteredChefs.map(chef => (
                  <tr key={chef.id} style={{ borderBottom: '1px solid var(--surface-border)', transition: 'background-color 0.2s' }} className="hover-bg-surface">
                    <td style={{ padding: '1.5rem 2.5rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                        <div style={{ width: '48px', height: '48px', borderRadius: '14px', backgroundColor: 'var(--primary-light)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '950', fontSize: '1.1rem', border: '1px solid var(--primary)33' }}>
                          {chef.prenom[0]}{chef.nom[0]}
                        </div>
                        <div>
                          <div style={{ fontWeight: '800', fontSize: '1.05rem', color: 'var(--text-main)' }}>{chef.prenom} {chef.nom}</div>
                          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.4rem', marginTop: '0.2rem', fontWeight: '600' }}>
                            <Mail size={14} /> {chef.user?.courriel}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '1.5rem 2.5rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: 'var(--text-main)', fontWeight: '800' }}>
                        <GraduationCap size={18} color="var(--primary)" />
                        {chef.departement_nom}
                      </div>
                    </td>
                    <td style={{ padding: '1.5rem 2.5rem' }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem', borderRadius: '10px', backgroundColor: 'var(--success-light)', color: 'var(--success)', fontSize: '0.8rem', fontWeight: '800', border: '1px solid var(--success)33' }}>
                        <ShieldCheck size={14} />
                        Agent Vérifié
                      </div>
                    </td>
                    <td style={{ padding: '1.5rem 2.5rem', textAlign: 'right' }}>
                      <button 
                        style={{ background: 'var(--error-light)', border: 'none', color: 'var(--error)', padding: '0.6rem', borderRadius: '10px', cursor: 'pointer', transition: 'all 0.2s ease' }}
                        onMouseOver={(e) => { e.currentTarget.style.backgroundColor = 'var(--error)'; e.currentTarget.style.color = 'white'; }}
                        onMouseOut={(e) => { e.currentTarget.style.backgroundColor = 'var(--error-light)'; e.currentTarget.style.color = 'var(--error)'; }}
                        onClick={() => {
                          if(window.confirm('Voulez-vous vraiment supprimer ce compte de Chef de Département ?')) {
                            deleteMutation.mutate(chef.id);
                          }
                        }}
                      >
                        <Trash2 size={20} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
        </div>
      </div>

      {/* CREATE MODAL */}
      {isModalOpen && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.6)', backdropFilter: 'blur(12px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000, padding: '1.5rem' }}>
          <div className="glass-panel animate-fade-in" style={{ 
            maxWidth: '540px', 
            width: '100%', 
            padding: '3rem', 
            position: 'relative', 
            backgroundColor: 'var(--surface-ground)', 
            maxHeight: '90vh', 
            overflowY: 'auto',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
            border: '1px solid rgba(255, 255, 255, 0.1)'
          }}>
            <button 
              onClick={() => setIsModalOpen(false)} 
              style={{ position: 'absolute', top: '1.25rem', right: '1.25rem', background: 'var(--surface-hover)', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', width: '36px', height: '36px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s ease' }}
              onMouseOver={(e) => { e.currentTarget.style.backgroundColor = 'var(--error-light)'; e.currentTarget.style.color = 'var(--error)'; }}
              onMouseOut={(e) => { e.currentTarget.style.backgroundColor = 'var(--surface-hover)'; e.currentTarget.style.color = 'var(--text-muted)'; }}
            >
              <X size={18} />
            </button>

            <div style={{ marginBottom: '2.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.75rem' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: 'var(--primary-light)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <UserPlus size={24} />
                </div>
                <h2 style={{ fontSize: '1.75rem', fontWeight: '950', color: 'var(--text-main)', margin: 0, letterSpacing: '-0.02em' }}>Assigner un Chef</h2>
              </div>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', fontWeight: '600', margin: 0 }}>Désignez un responsable pour superviser les validations académiques.</p>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                <div className="form-group">
                  <label style={{ fontWeight: '800', color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem', display: 'block' }}>Prénom</label>
                  <input required type="text" value={formData.prenom} onChange={(e) => setFormData({...formData, prenom: e.target.value})} placeholder="Jean" style={{ width: '100%', padding: '0.85rem 1.1rem', borderRadius: '12px', border: '1px solid var(--border)', backgroundColor: 'var(--surface-card)', color: 'var(--text-main)', fontWeight: '600', fontSize: '0.95rem' }} />
                </div>
                <div className="form-group">
                  <label style={{ fontWeight: '800', color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem', display: 'block' }}>Nom</label>
                  <input required type="text" value={formData.nom} onChange={(e) => setFormData({...formData, nom: e.target.value})} placeholder="Dupont" style={{ width: '100%', padding: '0.85rem 1.1rem', borderRadius: '12px', border: '1px solid var(--border)', backgroundColor: 'var(--surface-card)', color: 'var(--text-main)', fontWeight: '600', fontSize: '0.95rem' }} />
                </div>
              </div>

              <div className="form-group">
                <label style={{ fontWeight: '800', color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem', display: 'block' }}>Courriel Institutionnel</label>
                <input required type="email" value={formData.courriel} onChange={(e) => setFormData({...formData, courriel: e.target.value})} placeholder="chef@universite.edu" style={{ width: '100%', padding: '0.85rem 1.1rem', borderRadius: '12px', border: '1px solid var(--border)', backgroundColor: 'var(--surface-card)', color: 'var(--text-main)', fontWeight: '600', fontSize: '0.95rem' }} />
              </div>

              <div className="form-group">
                <label style={{ fontWeight: '800', color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem', display: 'block' }}>Mot de Passe Temporaire</label>
                <input required type="password" value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} placeholder="••••••••" style={{ width: '100%', padding: '0.85rem 1.1rem', borderRadius: '12px', border: '1px solid var(--border)', backgroundColor: 'var(--surface-card)', color: 'var(--text-main)', fontWeight: '600', fontSize: '0.95rem' }} />
              </div>

              <div className="form-group">
                <label style={{ fontWeight: '800', color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem', display: 'block' }}>Département Académique</label>
                <select required value={formData.departement_id} onChange={(e) => setFormData({...formData, departement_id: e.target.value})} style={{ width: '100%', padding: '0.85rem 1.1rem', borderRadius: '12px', border: '1px solid var(--border)', backgroundColor: 'var(--surface-card)', color: 'var(--text-main)', fontWeight: '600', fontSize: '0.95rem', appearance: 'none', backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'16\' height=\'16\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%2364748b\' stroke-width=\'2\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Cpolyline points=\'6 9 12 15 18 9\'%3E%3C/polyline%3E%3C/svg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 1rem center' }}>
                  <option value="">Sélectionnez un département</option>
                  {departments.map(d => (
                    <option key={d.id} value={d.id}>{d.nom}</option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'flex', gap: '1.25rem', marginTop: '1.5rem', borderTop: '1px solid var(--surface-border)', paddingTop: '2rem' }}>
                <button type="button" onClick={() => setIsModalOpen(false)} style={{ flex: 1, padding: '1.1rem', borderRadius: '14px', fontWeight: '800', fontSize: '0.95rem', backgroundColor: 'transparent', border: '1px solid var(--border)', color: 'var(--text-muted)', transition: 'all 0.2s ease' }} onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'var(--surface-hover)'} onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                  Annuler
                </button>
                <button className="primary" style={{ flex: 2, padding: '1.1rem', borderRadius: '14px', fontWeight: '900', fontSize: '1.05rem', boxShadow: '0 8px 20px var(--primary-glow)' }} disabled={createMutation.isPending}>
                  {createMutation.isPending ? 'Création...' : 'Assigner le Chef'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChefManagement;
