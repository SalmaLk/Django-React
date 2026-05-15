import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  AlertCircle, 
  CheckCircle2, 
  Clock, 
  FileText, 
  Upload, 
  Calendar,
  Building2,
  FileCheck2,
  XCircle
} from 'lucide-react';
import api from '../services/api';

const Absences = () => {
  const queryClient = useQueryClient();
  const [justMessage, setJustMessage] = useState('');
  const [justFile, setJustFile] = useState(null);
  const [selectedAbsence, setSelectedAbsence] = useState(null);

  const { data: absencesData, isLoading, isError } = useQuery({
    queryKey: ['my-absences'],
    queryFn: async () => {
      const result = await api.safeRequest(api.get('absences/'));
      if (result.ok) return result.value.data;
      throw result.error;
    }
  });

  const justifyMutation = useMutation({
    mutationFn: async ({ id, formData }) => {
      const result = await api.safeRequest(api.post(`absences/${id}/justifier/`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      }));
      if (result.ok) return result.value.data;
      throw result.error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-absences'] });
      setJustMessage('');
      setJustFile(null);
      setSelectedAbsence(null);
    }
  });

  const absences = Array.isArray(absencesData) ? absencesData : (absencesData?.results || []);

  const handleJustify = (e) => {
    e.preventDefault();
    if (!selectedAbsence || !justMessage) return;
    const formData = new FormData();
    formData.append('justification', justMessage);
    if (justFile) {
      formData.append('document_justificatif', justFile);
    }
    justifyMutation.mutate({ id: selectedAbsence.id_absence, formData });
  };

  const getStatusStyle = (statut) => {
    switch (statut) {
      case 'Signaler': return { bg: 'rgba(239, 68, 68, 0.1)', color: 'var(--error)', label: 'Reported', icon: AlertCircle };
      case 'Justifiée': return { bg: 'var(--primary-light)', color: 'var(--primary)', label: 'Justified', icon: Clock };
      case 'Non_justifiée': return { bg: 'rgba(239, 68, 68, 0.15)', color: 'var(--error)', label: 'Unjustified', icon: XCircle };
      default: return { bg: 'var(--bg-main)', color: 'var(--text-muted)', label: statut, icon: Clock };
    }
  };

  if (isLoading) return <div style={{ padding: '5rem', textAlign: 'center' }}>Loading your absence record...</div>;
  if (isError) return <div style={{ padding: '5rem', textAlign: 'center', color: 'var(--error)' }}>Error loading absences.</div>;

  return (
    <div>
      <div style={{ marginBottom: '3rem' }}>
        <h1 style={{ marginBottom: '0.5rem' }}>My Attendance Record</h1>
        <p style={{ color: 'var(--text-muted)' }}>Monitor internship attendance and justify any reported absences.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: selectedAbsence ? '1fr 400px' : '1fr', gap: '2.5rem' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {absences.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '5rem', border: '2px dashed var(--border)', background: 'transparent' }}>
               <CheckCircle2 size={48} style={{ color: 'var(--success)', opacity: 0.5, marginBottom: '1.5rem' }} />
               <h3 style={{ margin: 0, color: 'var(--text-main)' }}>Perfect Attendance!</h3>
               <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>No absences have been reported for your current internship.</p>
            </div>
          ) : (
            absences.map((abs) => {
              const style = getStatusStyle(abs.statut);
              const StatusIcon = style.icon;
              return (
                <div key={abs.id_absence} className="card" style={{ 
                  display: 'grid', 
                  gridTemplateColumns: 'auto 1fr auto', 
                  gap: '2rem', 
                  alignItems: 'center',
                  borderLeft: abs.statut === 'Signaler' ? '4px solid var(--error)' : '1px solid var(--border)'
                }}>
                  <div style={{ padding: '0.75rem', backgroundColor: 'var(--bg-main)', borderRadius: '12px', color: 'var(--primary)' }}>
                    <Calendar size={24} />
                  </div>
                  
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                       <span style={{ fontWeight: '700', fontSize: '1.1rem' }}>{new Date(abs.date_absence).toLocaleDateString()}</span>
                       <span style={{ 
                         fontSize: '0.7rem', 
                         fontWeight: '800', 
                         textTransform: 'uppercase', 
                         padding: '0.25rem 0.625rem', 
                         borderRadius: '4px', 
                         backgroundColor: style.bg, 
                         color: style.color 
                       }}>
                         {style.label}
                       </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                        <Building2 size={14} /> {abs.entreprise_nom}
                      </span>
                      <span>•</span>
                      <span>Reason: {abs.motif_signalement}</span>
                    </div>
                  </div>

                  <div>
                     {abs.statut === 'Signaler' ? (
                       <button className="primary" onClick={() => setSelectedAbsence(abs)}>
                         Justify Absence
                       </button>
                     ) : (
                       <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <FileCheck2 size={18} color="var(--success)" />
                          Details Submitted
                       </div>
                     )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {selectedAbsence && (
          <div className="card" style={{ height: 'fit-content', position: 'sticky', top: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3 style={{ margin: 0 }}>Submit Justification</h3>
              <button onClick={() => setSelectedAbsence(null)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>Cancel</button>
            </div>
            
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
              For the absence on <strong>{new Date(selectedAbsence.date_absence).toLocaleDateString()}</strong>.
            </p>

            <form onSubmit={handleJustify} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div>
                <label style={{ fontSize: '0.875rem', fontWeight: '600', display: 'block', marginBottom: '0.5rem' }}>Explanation</label>
                <textarea 
                  value={justMessage}
                  onChange={(e) => setJustMessage(e.target.value)}
                  placeholder="Explain why you were absent..."
                  style={{ width: '100%', minHeight: '120px', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '0.9rem', resize: 'none' }}
                  required
                />
              </div>

              <div>
                <label style={{ fontSize: '0.875rem', fontWeight: '600', display: 'block', marginBottom: '0.5rem' }}>Supporting Document (PDF/Image)</label>
                <div style={{ 
                  border: '2px dashed var(--border)', 
                  borderRadius: '12px', 
                  padding: '1.5rem', 
                  textAlign: 'center',
                  backgroundColor: 'var(--bg-main)'
                }}>
                   <input 
                    type="file" 
                    onChange={(e) => setJustFile(e.target.files[0])}
                    style={{ fontSize: '0.8rem', width: '100%' }}
                   />
                   <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>Max size: 5MB</p>
                </div>
              </div>

              <button className="primary" style={{ width: '100%' }} disabled={justifyMutation.isPending}>
                <Upload size={18} />
                {justifyMutation.isPending ? 'Uploading...' : 'Submit Justification'}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default Absences;
