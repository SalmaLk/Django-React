import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  ShieldCheck, 
  XCircle, 
  Eye, 
  Clock, 
  MapPin, 
  Building2, 
  Calendar,
  AlertTriangle,
  CheckCircle2,
  Filter,
  Search,
  Zap,
  ChevronRight,
  Archive,
  ArrowUpRight,
  Globe,
  Briefcase
} from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';

const OfferModeration = () => {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const { data: offersData, isLoading } = useQuery({
    queryKey: ['admin-offers'],
    queryFn: async () => {
      const response = await api.get('offres/');
      return response.data;
    }
  });
  const offers = Array.isArray(offersData) ? offersData : (offersData?.results || []);

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, statut }) => api.patch(`offres/${id}/`, { statut }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-offers'] });
    }
  });

  const filteredOffers = offers.filter(o => {
    const matchesSearch = o.titre.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (o.entreprise?.nom || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All' || o.statut === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="animate-fade-in" style={{ maxWidth: '1400px', margin: '0 auto' }}>
      <div style={{ marginBottom: '4rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '2rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', color: 'var(--primary)', fontWeight: '700', textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.15em', marginBottom: '1rem' }}>
            <Briefcase size={14} /> Surveillance du Marché
          </div>
          <h1 style={{ fontSize: '3rem', fontWeight: '900', color: 'var(--text-main)', letterSpacing: '-0.02em', margin: 0 }}>
            Modération des <span className="gradient-text">Offres</span>
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', marginTop: '1rem' }}>Validez, archivez ou révisez les opportunités de stage publiées par les entreprises.</p>
        </div>
        
        <div className="glass-panel" style={{ padding: '1.25rem 2.5rem', display: 'flex', gap: '2.5rem', alignItems: 'center' }}>
           <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.8rem', fontWeight: '900', color: 'var(--primary)' }}>{offers.filter(o => o.statut === 'Active').length}</div>
              <div style={{ fontSize: '0.7rem', fontWeight: '800', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Offres Actives</div>
           </div>
           <div style={{ width: '1px', height: '40px', backgroundColor: 'var(--surface-border)' }} />
           <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.8rem', fontWeight: '900', color: 'var(--warning)' }}>{offers.filter(o => o.statut === 'En_attente').length || 0}</div>
              <div style={{ fontSize: '0.7rem', fontWeight: '800', color: 'var(--text-muted)', textTransform: 'uppercase' }}>À Modérer</div>
           </div>
        </div>
      </div>

      {/* FILTERS & SEARCH */}
      <div className="glass-panel" style={{ marginBottom: '3rem', display: 'flex', gap: '2rem', alignItems: 'center', padding: '1.5rem 2.5rem' }}>
        <div style={{ position: 'relative', flex: 1 }}>
          <Search size={22} style={{ position: 'absolute', left: '1.25rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--primary)' }} />
          <input 
            type="text" 
            placeholder="Rechercher une offre ou une entreprise..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ width: '100%', padding: '1.1rem 1.1rem 1.1rem 4rem', borderRadius: '14px', border: '1px solid var(--border)', backgroundColor: 'var(--surface-card)', color: 'var(--text-main)', fontSize: '1rem', fontWeight: '600' }}
          />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <Filter size={20} color="var(--text-muted)" />
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={{ padding: '0.8rem 2.5rem 0.8rem 1rem', borderRadius: '12px', border: '1px solid var(--border)', backgroundColor: 'var(--surface-card)', color: 'var(--text-main)', fontWeight: '700', appearance: 'none', cursor: 'pointer' }}>
            <option value="All">Tous les statuts</option>
            <option value="Active">Offres Actives</option>
            <option value="Fermée">Offres Fermées</option>
            <option value="Archivée">Offres Archivées</option>
          </select>
        </div>
      </div>

      <div style={{ display: 'grid', gap: '2rem' }}>
        {isLoading ? (
          [1, 2, 3].map(i => <div key={i} className="glass-panel" style={{ height: '160px', opacity: 0.5, animation: 'pulse 2s infinite' }}></div>)
        ) : filteredOffers.length === 0 ? (
          <div className="glass-panel" style={{ padding: '8rem 2rem', textAlign: 'center', border: '2px dashed var(--surface-border)' }}>
             <AlertTriangle size={64} style={{ color: 'var(--text-muted)', marginBottom: '2rem', opacity: 0.5 }} />
             <h3 style={{ fontSize: '1.8rem', fontWeight: '900', color: 'var(--text-main)' }}>Aucune offre trouvée</h3>
             <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>Ajustez vos filtres ou termes de recherche.</p>
          </div>
        ) : filteredOffers.map(offer => (
          <div key={offer.id_offre} className="glass-panel" style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '4rem', padding: '2.5rem 3.5rem', alignItems: 'center', transition: 'transform 0.2s ease' }} onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-4px)'} onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '1.5rem' }}>
                <span style={{ 
                  fontSize: '0.75rem', 
                  fontWeight: '950', 
                  textTransform: 'uppercase', 
                  letterSpacing: '0.1em',
                  backgroundColor: offer.statut === 'Active' ? 'var(--success-light)' : 'var(--surface-hover)', 
                  color: offer.statut === 'Active' ? 'var(--success)' : 'var(--text-muted)',
                  padding: '0.4rem 1rem',
                  borderRadius: '10px',
                  border: `1px solid ${offer.statut === 'Active' ? 'var(--success)33' : 'var(--surface-border)'}`
                }}>
                  {offer.statut}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: '700' }}>
                   <Calendar size={16} color="var(--primary)" /> Publié le {new Date(offer.publie_le).toLocaleDateString('fr-FR')}
                </div>
              </div>
              
              <h3 style={{ fontSize: '1.5rem', fontWeight: '900', color: 'var(--text-main)', marginBottom: '1rem', lineHeight: 1.3 }}>{offer.titre}</h3>
              
              <div style={{ display: 'flex', gap: '2.5rem', color: 'var(--text-muted)', fontSize: '0.95rem', fontWeight: '600' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: 'var(--text-main)' }}>
                  <Building2 size={18} color="var(--primary)" /> {offer.entreprise?.nom}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  <MapPin size={18} /> {offer.localisation}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  <Clock size={18} /> {offer.duree_semaines} semaines
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
              <Link to={`/espace/offres/${offer.id_offre}`}>
                <button className="secondary" style={{ padding: '0.9rem', borderRadius: '14px', border: '1px solid var(--surface-border)' }} title="Consulter l'offre">
                  <Eye size={22} />
                </button>
              </Link>
              
              {offer.statut === 'Active' ? (
                <button 
                  style={{ background: 'var(--error-light)', border: 'none', color: 'var(--error)', padding: '0.8rem 1.5rem', borderRadius: '14px', fontWeight: '900', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.6rem', cursor: 'pointer', transition: 'all 0.2s ease' }}
                  onMouseOver={(e) => { e.currentTarget.style.backgroundColor = 'var(--error)'; e.currentTarget.style.color = 'white'; }}
                  onMouseOut={(e) => { e.currentTarget.style.backgroundColor = 'var(--error-light)'; e.currentTarget.style.color = 'var(--error)'; }}
                  onClick={() => updateStatusMutation.mutate({ id: offer.id_offre, statut: 'Archivée' })}
                >
                  <Archive size={18} />
                  Archiver
                </button>
              ) : (
                <button 
                  className="primary"
                  style={{ padding: '0.8rem 1.5rem', borderRadius: '14px', fontWeight: '900', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.6rem' }}
                  onClick={() => updateStatusMutation.mutate({ id: offer.id_offre, statut: 'Active' })}
                >
                  <CheckCircle2 size={18} />
                  Réactiver
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default OfferModeration;
