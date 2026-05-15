import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  MapPin,
  ChevronRight,
  Heart,
  Building
} from 'lucide-react';
import api from '../services/api';

const Favoris = () => {
  const queryClient = useQueryClient();

  const { data: favorisData, isLoading } = useQuery({
    queryKey: ['favoris'],
    queryFn: async () => {
      const result = await api.safeRequest(api.get('offres/favoris/'));
      if (result.ok) return result.value.data;
      throw result.error;
    }
  });

  const toggleFavori = useMutation({
    mutationFn: async (offreId) => {
      return await api.post(`offres/${offreId}/favori/`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['favoris']);
    }
  });

  const favoris = Array.isArray(favorisData) ? favorisData : favorisData?.results || [];

  return (
    <div className="animate-fade-in" style={{ maxWidth: '1400px', margin: '0 auto' }}>
      <div style={{ marginBottom: '4rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', color: 'var(--primary)', fontWeight: '700', textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.15em', marginBottom: '1rem' }}>
          <Heart size={14} fill="currentColor" /> Sélection Personnelle
        </div>
        <h1 style={{ fontSize: '3rem', fontWeight: '900', color: 'var(--text-main)', letterSpacing: '-0.02em', margin: 0 }}>
          Mes <span className="gradient-text">Favoris</span>
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', marginTop: '1rem' }}>Retrouvez ici toutes les offres que vous avez mises de côté.</p>
      </div>

      {isLoading && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(400px, 1fr))', gap: '2rem' }}>
          {[1, 2, 3].map(i => (
            <div key={i} className="glass-panel" style={{ height: '300px', opacity: 0.5 }}></div>
          ))}
        </div>
      )}

      {!isLoading && favoris.length === 0 && (
        <div className="glass-panel" style={{ textAlign: 'center', padding: '6rem 2rem', border: '2px dashed var(--surface-border)' }}>
          <Heart size={64} fill="#e11d48" color="#e11d48" strokeWidth={0} style={{ marginBottom: '2rem' }} />
          <h3 style={{ fontSize: '1.8rem', fontWeight: '900', marginBottom: '1rem' }}>Aucun favori pour le moment</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: '3rem', fontSize: '1.1rem' }}>Explorez les offres et cliquez sur le cœur pour les retrouver ici.</p>
          <Link to="/espace/offres">
             <button className="primary" style={{ padding: '1rem 2.5rem', borderRadius: '16px', fontWeight: '900' }}>Parcourir les Offres</button>
          </Link>
        </div>
      )}

      {!isLoading && favoris.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))', gap: '2.5rem', paddingBottom: '6rem' }}>
        {favoris.map((fav, index) => {
          const offre = fav.offre_details;
          return (
            <div 
              key={fav.id} 
              className="glass-panel animate-fade-in" 
              style={{ 
                display: 'flex', 
                flexDirection: 'column', 
                padding: '2rem',
                animationDelay: `${index * 0.05}s`,
                position: 'relative',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                border: '1px solid rgba(16, 24, 40, 0.08)',
                backgroundColor: '#ffffff',
                borderRadius: '24px',
                boxShadow: '0 12px 40px 0 rgba(31, 38, 135, 0.08)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-8px)';
                e.currentTarget.style.boxShadow = '0 20px 40px rgba(0,0,0,0.08)';
                e.currentTarget.style.borderColor = 'rgba(127, 86, 217, 0.3)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 12px 40px 0 rgba(31, 38, 135, 0.08)';
                e.currentTarget.style.borderColor = 'rgba(16, 24, 40, 0.08)';
              }}
            >
              <div style={{ position: 'absolute', top: '1.5rem', right: '1.5rem' }}>
                <button 
                  onClick={() => toggleFavori.mutate(offre.id_offre)}
                  style={{ 
                    background: 'none', 
                    border: 'none', 
                    cursor: 'pointer',
                    color: '#e11d48',
                    padding: '0.5rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                    outline: 'none'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.2)'}
                  onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                  title="Retirer des favoris"
                >
                  <Heart size={28} fill="currentColor" strokeWidth={0} />
                </button>
              </div>

              <div style={{ marginBottom: '2rem', flex: 1 }}>
                <div style={{ marginBottom: '1.5rem' }}>
                  <span style={{ 
                    fontSize: '0.75rem', 
                    fontWeight: '800', 
                    padding: '0.4rem 0.8rem', 
                    borderRadius: '8px', 
                    backgroundColor: '#f5f3ff', 
                    color: '#6d28d9', 
                    textTransform: 'uppercase',
                    letterSpacing: '0.02em',
                    border: '1px solid #ddd6fe'
                  }}>
                    {offre.domaine}
                  </span>
                </div>

                <h3 style={{ fontSize: '1.35rem', marginBottom: '1rem', color: '#101828', fontWeight: '800', lineHeight: '1.3' }}>
                  {offre.titre}
                </h3>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', color: '#475467', fontSize: '0.95rem', fontWeight: '600' }}>
                    <div style={{ width: '28px', height: '28px', borderRadius: '6px', backgroundColor: '#f0f9ff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Building size={14} color="#0086c9" />
                    </div>
                    <span>{offre.entreprise?.nom}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', color: '#475467', fontSize: '0.95rem', fontWeight: '500' }}>
                    <div style={{ width: '28px', height: '28px', borderRadius: '6px', backgroundColor: '#fef2f2', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <MapPin size={14} color="#d92d20" />
                    </div>
                    <span>{offre.localisation}</span>
                  </div>
                </div>
              </div>
              
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto', paddingTop: '1.5rem', borderTop: '1px solid #f2f4f7' }}>
                <div>
                   <div style={{ fontSize: '0.65rem', fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.2rem' }}>Gratification</div>
                   <div style={{ fontWeight: '800', color: '#12b76a', fontSize: '1.1rem' }}>
                     {offre.gratification ? `${offre.gratification} MRU` : 'Non rémunéré'}
                   </div>
                </div>
                <Link to={`/espace/offres/${offre.id_offre}`} style={{ textDecoration: 'none' }}>
                  <button className="primary" style={{ padding: '0.75rem 1.5rem', borderRadius: '10px', backgroundColor: '#7f56d9', color: '#ffffff', fontWeight: '700', fontSize: '0.9rem', boxShadow: '0 4px 12px rgba(127, 86, 217, 0.15)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    Détails
                    <ChevronRight size={18} />
                  </button>
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    )}
  </div>
);
};

export default Favoris;
