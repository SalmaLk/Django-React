import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  FileSpreadsheet,
  Download,
  PenTool,
  CheckCircle,
  Award,
  Calendar,
  User,
  Clock,
  ArrowLeft,
  Search,
  FileText,
  Star,
  Building2,
  MessageSquare,
  ThumbsUp
} from 'lucide-react';
import api from '../../services/api';

const Rapports = () => {
  const queryClient = useQueryClient();
  const [note, setNote] = useState('');
  const [comment, setComment] = useState('');
  const [activeRapportId, setActiveRapportId] = useState(null);
  const [actionError, setActionError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const { data: evaluationsRaw } = useQuery({
    queryKey: ['chef-all-evaluations'],
    queryFn: async () => {
      const result = await api.safeRequest(api.get('evaluations/'));
      if (result.ok) return result.value.data;
      return null;
    }
  });
  const allEvaluations = Array.isArray(evaluationsRaw) ? evaluationsRaw : (evaluationsRaw?.results || []);

  const { data: rapportsData, isLoading, isError } = useQuery({
    queryKey: ['rapports-departement'],
    queryFn: async () => {
      const result = await api.safeRequest(api.get('rapports/'));
      if (result.ok) {
        return result.value.data;
      }
      throw result.error;
    }
  });

  const rapports = Array.isArray(rapportsData) ? rapportsData : (rapportsData?.results || []);

  const activeRapport = useMemo(() => {
    return rapports.find(r => (r.id || r.id_rapport) === activeRapportId);
  }, [rapports, activeRapportId]);

  const activeEvaluation = useMemo(() => {
    if (!activeRapport) return null;
    return allEvaluations.find(e => e.etudiant === activeRapport.etudiant && e.offre === activeRapport.offre) || null;
  }, [allEvaluations, activeRapport]);

  const filteredRapports = useMemo(() => {
    if (!searchTerm) return rapports;
    return rapports.filter(r => 
      r.etudiant_nom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.offre_titre?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [rapports, searchTerm]);

  const noterMutation = useMutation({
    mutationFn: async ({ id, note, comment }) => {
      const result = await api.safeRequest(api.patch(`rapports/${id}/noter/`, { note, commentaires: comment }));
      if (result.ok) return result.value;
      throw result.error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rapports-departement'] });
      setActiveRapportId(null);
      setNote('');
      setComment('');
      setActionError('');
    },
    onError: (err) => setActionError(err.message || 'Erreur lors de l\'enregistrement de la note.')
  });

  const handleGradeClick = (rapport) => {
    setActiveRapportId(rapport.id || rapport.id_rapport);
    setNote(rapport.note || '');
    setComment(rapport.commentaire || '');
  };

  if (isLoading) return <div style={{ padding: '5rem', textAlign: 'center' }}>Chargement des rapports de stage...</div>;
  if (isError) return <div style={{ padding: '5rem', textAlign: 'center', color: 'var(--error)' }}>Erreur lors du chargement des rapports.</div>;

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <h1 style={{ marginBottom: '0.5rem' }}>Notation des Rapports de Stage</h1>
          <p style={{ color: 'var(--text-muted)' }}>Consultez les rapports académiques et attribuez les notes finales.</p>
        </div>
        {activeRapportId && (
          <button 
            className="secondary" 
            onClick={() => setActiveRapportId(null)}
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem' }}
          >
            <ArrowLeft size={18} />
            Retour à la liste
          </button>
        )}
      </div>

      {actionError && (
        <div style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', color: 'var(--error)', padding: '1rem', borderRadius: 'var(--radius-md)', marginBottom: '2rem' }}>
          {actionError}
        </div>
      )}

      {!activeRapportId ? (
        /* --- LIST VIEW --- */
        <div className="card" style={{ padding: '0' }}>
          {/* Table Toolbar */}
          <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--surface-border)', display: 'flex', justifyContent: 'flex-end' }}>
            <div style={{ position: 'relative', width: '300px' }}>
              <Search size={16} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input 
                type="text" 
                placeholder="Rechercher un étudiant ou une offre..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ paddingLeft: '2.5rem', backgroundColor: 'var(--surface-ground)', width: '100%', height: '40px' }} 
              />
            </div>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  <th style={{ textAlign: 'left', padding: '1rem 1.5rem' }}>Étudiant</th>
                  <th style={{ textAlign: 'left', padding: '1rem 1.5rem' }}>Offre de Stage</th>
                  <th style={{ textAlign: 'left', padding: '1rem 1.5rem' }}>Soumis le</th>
                  <th style={{ textAlign: 'center', padding: '1rem 1.5rem' }}>Status</th>
                  <th style={{ textAlign: 'center', padding: '1rem 1.5rem' }}>Note</th>
                  <th style={{ textAlign: 'right', padding: '1rem 1.5rem' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredRapports.length === 0 ? (
                  <tr>
                    <td colSpan="6" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                      Aucun rapport trouvé.
                    </td>
                  </tr>
                ) : (
                  filteredRapports.map(rap => (
                    <tr key={rap.id || rap.id_rapport} className="table-row-hover">
                      <td style={{ padding: '1rem 1.5rem', fontWeight: '500' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: 'var(--primary-light)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                            {rap.etudiant_nom ? rap.etudiant_nom.charAt(0).toUpperCase() : 'S'}
                          </div>
                          {rap.etudiant_nom}
                        </div>
                      </td>
                      <td style={{ padding: '1rem 1.5rem', color: 'var(--text-muted)' }}>{rap.offre_titre}</td>
                      <td style={{ padding: '1rem 1.5rem', color: 'var(--text-muted)' }}>{new Date(rap.soumis_le).toLocaleDateString()}</td>
                      <td style={{ padding: '1rem 1.5rem', textAlign: 'center' }}>
                        {rap.note !== null ? (
                          <span style={{ padding: '0.25rem 0.75rem', borderRadius: '2rem', backgroundColor: 'var(--success-light)', color: '#16a34a', fontSize: '0.75rem', fontWeight: 'bold' }}>Noté</span>
                        ) : (
                          <span style={{ padding: '0.25rem 0.75rem', borderRadius: '2rem', backgroundColor: 'var(--warning-light)', color: '#d97706', fontSize: '0.75rem', fontWeight: 'bold' }}>En attente</span>
                        )}
                      </td>
                      <td style={{ padding: '1rem 1.5rem', textAlign: 'center', fontWeight: 'bold', fontSize: '1.1rem', color: rap.note !== null ? 'var(--primary)' : 'var(--text-muted)' }}>
                        {rap.note !== null ? `${rap.note}/20` : '-'}
                      </td>
                      <td style={{ padding: '1rem 1.5rem', textAlign: 'right' }}>
                        <button 
                          className="secondary" 
                          onClick={() => handleGradeClick(rap)}
                          style={{ padding: '0.5rem 1rem', fontSize: '0.85rem', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
                        >
                          <PenTool size={16} />
                          {rap.note !== null ? 'Modifier la note' : 'Évaluer'}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* --- DETAIL / GRADING VIEW --- */
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 5fr) minmax(0, 4fr)', gap: '2rem' }}>
          {/* Left Column: Report Details */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div className="card" style={{ padding: '2rem' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem', marginBottom: '1.5rem' }}>
                <h2 style={{ fontSize: '1.25rem', fontWeight: '700', color: 'var(--text-color)', margin: 0, lineHeight: '1.4' }}>{activeRapport.offre_titre}</h2>
                <button
                  onClick={() => window.open(activeRapport.fichier, '_blank')}
                  style={{ flexShrink: 0, display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.5rem 0.9rem', borderRadius: '10px', border: '1px solid var(--surface-border)', backgroundColor: 'var(--surface-ground)', color: 'var(--primary)', fontWeight: '700', fontSize: '0.8rem', cursor: 'pointer', whiteSpace: 'nowrap' }}
                >
                  <Download size={15} />
                  Télécharger le PDF
                </button>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <User size={15} /> {activeRapport.etudiant_nom}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Calendar size={15} /> Soumis le {new Date(activeRapport.soumis_le).toLocaleDateString('fr-FR')}
                </div>
              </div>

              <div style={{ padding: '2rem', backgroundColor: 'var(--surface-ground)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--surface-border)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem', color: 'var(--text-muted)' }}>
                  <FileText size={18} />
                  <h4 style={{ margin: 0, textTransform: 'uppercase', letterSpacing: '0.05em', fontSize: '0.8125rem', fontWeight: '700' }}>Résumé / Abstract</h4>
                </div>
                <p style={{ 
                  margin: 0, 
                  lineHeight: '1.8', 
                  color: 'var(--text-color)', 
                  wordBreak: 'break-word', 
                  overflowWrap: 'anywhere' 
                }}>
                  {activeRapport.resume || 'Aucun résumé fourni par l\'étudiant.'}
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Company Evaluation + Grading Form */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>

            {/* Company Evaluation Panel */}
            {activeEvaluation ? (
              <div className="card" style={{ padding: '2rem', borderTop: '3px solid var(--primary)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                  <Building2 size={20} color="var(--primary)" />
                  <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '700' }}>Évaluation Entreprise</h3>
                  <span style={{ marginLeft: 'auto', fontSize: '0.8rem', fontWeight: '700', padding: '0.25rem 0.75rem', borderRadius: '2rem', backgroundColor: 'var(--primary-light)', color: 'var(--primary)' }}>
                    {activeEvaluation.entreprise_nom}
                  </span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1.25rem' }}>
                  {[
                    ['Comportement', activeEvaluation.comportement],
                    ['Adaptabilité', activeEvaluation.adaptabilite],
                    ['Travail d\'équipe', activeEvaluation.travail_equipe],
                    ['Qualité du travail', activeEvaluation.qualite_travail],
                  ].map(([label, val]) => (
                    <div key={label} style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                      <span style={{ fontSize: '0.72rem', fontWeight: '700', textTransform: 'uppercase', color: 'var(--text-muted)', letterSpacing: '0.04em' }}>{label}</span>
                      <div style={{ display: 'flex', gap: '3px', alignItems: 'center' }}>
                        {[1,2,3,4,5].map(i => (
                          <Star key={i} size={13} fill={i <= val ? 'var(--warning)' : 'none'} stroke={i <= val ? 'var(--warning)' : 'var(--surface-border)'} />
                        ))}
                        <span style={{ marginLeft: '4px', fontSize: '0.8rem', fontWeight: '800', color: 'var(--primary)' }}>{val}/5</span>
                      </div>
                    </div>
                  ))}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 1rem', borderRadius: '10px', backgroundColor: 'var(--surface-ground)', border: '1px solid var(--surface-border)', marginBottom: '1rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-muted)' }}>
                    <ThumbsUp size={15} color="var(--success)" />
                    Recommandé
                  </div>
                  <span style={{ fontSize: '0.85rem', fontWeight: '800', color: activeEvaluation.recommanderait === 'Oui' ? 'var(--success)' : activeEvaluation.recommanderait === 'Non' ? 'var(--error)' : 'var(--warning)' }}>
                    {activeEvaluation.recommanderait}
                  </span>
                </div>

                {activeEvaluation.commentaires && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.72rem', fontWeight: '700', textTransform: 'uppercase', color: 'var(--text-muted)', letterSpacing: '0.04em' }}>
                      <MessageSquare size={13} /> Commentaires
                    </div>
                    <p style={{ margin: 0, fontSize: '0.875rem', lineHeight: '1.6', color: 'var(--text-color)', fontStyle: 'italic', padding: '0.75rem', backgroundColor: 'var(--surface-ground)', borderRadius: '8px', border: '1px solid var(--surface-border)' }}>
                      "{activeEvaluation.commentaires}"
                    </p>
                  </div>
                )}

                <div style={{ marginTop: '1rem', textAlign: 'right', fontSize: '1.3rem', fontWeight: '900', color: 'var(--accent)' }}>
                  Note globale : {activeEvaluation.note_globale}<span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: '600' }}> / 20</span>
                </div>
              </div>
            ) : (
              <div className="card" style={{ padding: '1.5rem', textAlign: 'center', borderTop: '3px solid var(--surface-border)' }}>
                <Building2 size={28} style={{ color: 'var(--text-muted)', opacity: 0.4, marginBottom: '0.5rem' }} />
                <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--text-muted)', fontWeight: '600' }}>Aucune évaluation entreprise disponible pour ce stagiaire.</p>
              </div>
            )}

            {/* Grading Form */}
            <div className="card" style={{ padding: '2.5rem', position: 'sticky', top: '2rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2.5rem' }}>
                <Award size={24} color="var(--primary)" />
                <h3 style={{ margin: 0, fontSize: '1.5rem', fontWeight: '700' }}>Notation</h3>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem', color: 'var(--text-muted)' }}>
                    Note Finale (/20)
                  </label>
                  <input 
                    type="number" 
                    min="0" max="20" step="0.5"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="ex. 16.5"
                    style={{ 
                      fontSize: '1.75rem', 
                      fontWeight: '700', 
                      padding: '1.25rem', 
                      textAlign: 'center', 
                      backgroundColor: 'var(--surface-ground)',
                      border: '1px solid var(--surface-border)',
                      borderRadius: 'var(--radius-md)',
                      width: '100%',
                      color: 'var(--text-color)'
                    }}
                  />
                </div>
                
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem', color: 'var(--text-muted)' }}>
                    Commentaires de l'encadrant
                  </label>
                  <textarea 
                    rows="6" 
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Rédigez un retour constructif sur le rapport..."
                    style={{ 
                      backgroundColor: 'var(--surface-ground)',
                      border: '1px solid var(--surface-border)',
                      borderRadius: 'var(--radius-md)',
                      padding: '1rem',
                      width: '100%',
                      color: 'var(--text-color)',
                      fontSize: '0.925rem',
                      lineHeight: '1.6',
                      resize: 'vertical'
                    }}
                  ></textarea>
                </div>

                <button 
                  className="primary" 
                  style={{ padding: '1.25rem', width: '100%', fontSize: '1rem', fontWeight: '600', marginTop: '0.5rem' }}
                  onClick={() => noterMutation.mutate({ id: activeRapportId, note, comment })}
                  disabled={noterMutation.isPending || note === ''}
                >
                  {noterMutation.isPending ? 'Enregistrement...' : 'Soumettre la Note Finale'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Rapports;
