import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FileText, User, ExternalLink, Mail, Phone, Calendar } from 'lucide-react';
import api from '../../services/api';

const CVModal = ({ url, name, onClose }) => (
  <div
    onClick={onClose}
    style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000, padding: '2rem' }}
  >
    <div
      onClick={(e) => e.stopPropagation()}
      style={{ backgroundColor: 'var(--surface-section)', borderRadius: 'var(--radius-lg)', width: '100%', maxWidth: '860px', height: '90vh', display: 'flex', flexDirection: 'column', overflow: 'hidden', boxShadow: 'var(--shadow-lg)' }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border)' }}>
        <span style={{ fontWeight: '700', fontSize: '1rem' }}>CV — {name}</span>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <a href={url} download target="_blank" rel="noopener noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', color: 'var(--primary)', fontWeight: '600', textDecoration: 'none' }}>
            <ExternalLink size={14} /> Télécharger
          </a>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.5rem', color: 'var(--text-muted)', lineHeight: 1, padding: '0 0.25rem', boxShadow: 'none' }}>×</button>
        </div>
      </div>
      <iframe src={url} title="CV" style={{ flex: 1, border: 'none', width: '100%' }} />
    </div>
  </div>
);

const COLUMNS = [
  { id: 'En_attente', title: 'Nouveau', color: 'var(--text-muted)' },
  { id: 'Acceptée', title: 'Accepté', color: 'var(--success)' },
  { id: 'Convention_en_cours', title: 'Convention en cours', color: 'var(--primary)' },
  { id: 'Refusée', title: 'Refusé', color: 'var(--error)' }
];

const GestionCandidatures = () => {
  const queryClient = useQueryClient();
  const [cvPreview, setCvPreview] = useState(null);
  const [draggedItem, setDraggedItem] = useState(null);

  const { data: candidaturesData, isLoading } = useQuery({
    queryKey: ['entreprise-candidatures'],
    queryFn: async () => {
      const response = await api.get('candidatures/');
      return response.data;
    }
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, statut }) => {
      await api.patch(`candidatures/${id}/statut/`, { statut });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['entreprise-candidatures']);
    }
  });

  const candidatures = Array.isArray(candidaturesData) ? candidaturesData : (candidaturesData?.results || []);
  
  // Filter out candidatures that are stages or withdrawn
  const activeCandidatures = candidatures.filter(c => 
    ['En_attente', 'Acceptée', 'Convention_en_cours', 'Refusée'].includes(c.statut)
  );

  const handleDragStart = (e, cand) => {
    setDraggedItem(cand);
    e.dataTransfer.effectAllowed = 'move';
    // Small timeout to allow the element to be captured as drag image before styling it
    setTimeout(() => {
      e.target.classList.add('dragging');
    }, 0);
  };

  const handleDragEnd = (e) => {
    e.target.classList.remove('dragging');
    setDraggedItem(null);
    document.querySelectorAll('.kanban-col').forEach(col => col.classList.remove('drag-over'));
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    const column = e.target.closest('.kanban-col');
    if (column) {
      column.classList.add('drag-over');
    }
  };

  const handleDragLeave = (e) => {
    const column = e.target.closest('.kanban-col');
    if (column) {
      column.classList.remove('drag-over');
    }
  };

  const handleDrop = (e, targetStatus) => {
    e.preventDefault();
    const column = e.target.closest('.kanban-col');
    if (column) {
      column.classList.remove('drag-over');
    }
    
    if (draggedItem && draggedItem.statut !== targetStatus) {
      updateStatusMutation.mutate({ id: draggedItem.id_candidature, statut: targetStatus });
    }
  };

  if (isLoading) return <div style={{ padding: '5rem', textAlign: 'center' }}>Chargement des candidatures...</div>;

  return (
    <div className="animate-fade-in" style={{ maxWidth: '1400px', margin: '0 auto' }}>
      {cvPreview && <CVModal url={cvPreview.url} name={cvPreview.name} onClose={() => setCvPreview(null)} />}
      
      <div style={{ marginBottom: '4rem' }}>
        <h1 style={{ margin: 0, fontSize: '2.8rem', fontWeight: '950', color: 'var(--text-main)', letterSpacing: '-0.03em' }}>
          Gestion des <span className="gradient-text">Candidatures</span>
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', marginTop: '0.5rem', fontWeight: '600' }}>
          Visualisez et pilotez votre pipeline de recrutement.
        </p>
      </div>

      <div className="kanban-board">
        {COLUMNS.map(col => {
          const colCandidatures = activeCandidatures.filter(c => c.statut === col.id);
          return (
            <div 
              key={col.id} 
              className="kanban-col"
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, col.id)}
            >
              <div className="kanban-col-header" style={{ borderBottom: `2px solid ${col.color}`, paddingBottom: '0.5rem' }}>
                <span>{col.title}</span>
                <span style={{ backgroundColor: 'var(--surface-border)', padding: '0.1rem 0.5rem', borderRadius: '1rem', fontSize: '0.8rem' }}>
                  {colCandidatures.length}
                </span>
              </div>
              
              <div style={{ flex: 1, overflowY: 'auto', paddingRight: '0.5rem' }}>
                {colCandidatures.map(cand => (
                  <div 
                    key={cand.id_candidature} 
                    className="kanban-card"
                    draggable
                    onDragStart={(e) => handleDragStart(e, cand)}
                    onDragEnd={handleDragEnd}
                  >
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', marginBottom: '1rem' }}>
                      <div style={{ width: '40px', height: '40px', borderRadius: '10px', backgroundColor: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)', flexShrink: 0, overflow: 'hidden' }}>
                        {cand.etudiant_detail?.photo ? (
                           <img src={cand.etudiant_detail.photo} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                           <User size={20} />
                        )}
                      </div>
                      <div>
                        <div style={{ fontWeight: '700', fontSize: '0.95rem', color: 'var(--text-main)', lineHeight: 1.2 }}>
                          {cand.etudiant_detail?.prenom} {cand.etudiant_detail?.nom}
                        </div>
                        <div style={{ fontSize: '0.8rem', color: '#f59e0b', marginTop: '0.2rem', fontWeight: '600' }}>
                          {cand.offre_detail?.titre}
                        </div>
                      </div>
                    </div>

                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                       <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}><Mail size={12}/> {cand.etudiant_detail?.user?.courriel}</span>
                       {cand.etudiant_detail?.telephone && <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}><Phone size={12}/> {cand.etudiant_detail.telephone}</span>}
                       <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}><Calendar size={12}/> {new Date(cand.postule_le).toLocaleDateString()}</span>
                    </div>

                    <div style={{ borderTop: '1px solid var(--border)', paddingTop: '0.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      {cand.etudiant_detail?.cv ? (
                        <button
                          onClick={() => setCvPreview({ url: cand.etudiant_detail.cv, name: `${cand.etudiant_detail.prenom} ${cand.etudiant_detail.nom}` })}
                          style={{ fontSize: '0.75rem', padding: '0.3rem 0.6rem', border: '1px solid var(--primary)', color: 'var(--primary)', backgroundColor: 'transparent', borderRadius: '6px' }}
                        >
                          Voir CV
                        </button>
                      ) : (
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>Pas de CV</span>
                      )}

                      {/* Small inline actions just in case they don't drag and drop */}
                      {col.id === 'En_attente' && (
                        <div style={{ display: 'flex', gap: '0.25rem' }}>
                           <button onClick={() => updateStatusMutation.mutate({ id: cand.id_candidature, statut: 'Acceptée' })} style={{ padding: '0.3rem', color: 'var(--success)', background: 'var(--success-light)', border: 'none', borderRadius: '6px' }} title="Accepter">✓</button>
                           <button onClick={() => updateStatusMutation.mutate({ id: cand.id_candidature, statut: 'Refusée' })} style={{ padding: '0.3rem', color: 'var(--error)', background: 'var(--error-light)', border: 'none', borderRadius: '6px' }} title="Refuser">✕</button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                {colCandidatures.length === 0 && (
                  <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)', fontSize: '0.85rem', border: '1px dashed var(--surface-border)', borderRadius: '8px' }}>
                    Aucun candidat
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default GestionCandidatures;
