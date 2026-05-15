import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  AlertCircle, 
  CheckCircle, 
  XCircle, 
  FileText, 
  Calendar,
  User,
  Building2,
  Clock,
  Eye,
  Check,
  X
} from 'lucide-react';
import api from '../../services/api';

const AbsencesChef = () => {
  const queryClient = useQueryClient();
  const [selectedAbsence, setSelectedAbsence] = useState(null);

  const { data: absencesData, isLoading, isError } = useQuery({
    queryKey: ['chef-absences'],
    queryFn: async () => {
      const result = await api.safeRequest(api.get('absences/'));
      if (result.ok) return result.value.data;
      throw result.error;
    }
  });

  const validateMutation = useMutation({
    mutationFn: async ({ id, statut }) => {
      const result = await api.safeRequest(api.post(`absences/${id}/valider/`, { statut }));
      if (result.ok) return result.value.data;
      throw result.error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chef-absences'] });
      setSelectedAbsence(null);
    }
  });

  const absences = Array.isArray(absencesData) ? absencesData : (absencesData?.results || []);

  const getStatusInfo = (statut) => {
    switch (statut) {
      case 'Signaler': return { label: 'Pending Justification', color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.1)', icon: Clock };
      case 'Justifiée': return { label: 'Validated (Justified)', color: 'var(--success)', bg: 'var(--success-light)', icon: CheckCircle };
      case 'Non_justifiée': return { label: 'Rejected (Unjustified)', color: 'var(--error)', bg: 'rgba(239, 68, 68, 0.1)', icon: XCircle };
      default: return { label: statut, color: 'var(--text-muted)', bg: 'var(--bg-main)', icon: Clock };
    }
  };

  if (isLoading) return <div style={{ padding: '5rem', textAlign: 'center' }}>Loading student absences...</div>;
  if (isError) return <div style={{ padding: '5rem', textAlign: 'center', color: 'var(--error)' }}>Error loading data.</div>;

  return (
    <div>
      <div style={{ marginBottom: '3rem' }}>
        <h1 style={{ marginBottom: '0.5rem' }}>Absence Monitoring</h1>
        <p style={{ color: 'var(--text-muted)' }}>Review and validate student justifications for reported absences.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: selectedAbsence ? '1fr 450px' : '1fr', gap: '2.5rem' }}>
        <div className="card">
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--border)' }}>
                <th style={{ padding: '1rem', color: 'var(--text-muted)', fontSize: '0.75rem', fontWeight: '800', textTransform: 'uppercase' }}>Student</th>
                <th style={{ padding: '1rem', color: 'var(--text-muted)', fontSize: '0.75rem', fontWeight: '800', textTransform: 'uppercase' }}>Date</th>
                <th style={{ padding: '1rem', color: 'var(--text-muted)', fontSize: '0.75rem', fontWeight: '800', textTransform: 'uppercase' }}>Company</th>
                <th style={{ padding: '1rem', color: 'var(--text-muted)', fontSize: '0.75rem', fontWeight: '800', textTransform: 'uppercase' }}>Status</th>
                <th style={{ padding: '1rem', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {absences.length === 0 ? (
                 <tr>
                    <td colSpan="5" style={{ padding: '5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                       No absences reported in your department.
                    </td>
                 </tr>
              ) : (
                absences.map((abs) => {
                  const status = getStatusInfo(abs.statut);
                  const Icon = status.icon;
                  return (
                    <tr key={abs.id_absence} style={{ borderBottom: '1px solid var(--border)', backgroundColor: selectedAbsence?.id_absence === abs.id_absence ? 'rgba(99, 102, 241, 0.05)' : 'transparent' }}>
                      <td style={{ padding: '1.25rem 1rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                           <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: 'var(--bg-main)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)' }}>
                             <User size={16} />
                           </div>
                           <span style={{ fontWeight: '700' }}>{abs.etudiant_prenom} {abs.etudiant_nom}</span>
                        </div>
                      </td>
                      <td style={{ padding: '1.25rem 1rem', fontSize: '0.9rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <Calendar size={14} color="var(--text-muted)" />
                          {new Date(abs.date_absence).toLocaleDateString()}
                        </div>
                      </td>
                      <td style={{ padding: '1.25rem 1rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <Building2 size={14} />
                          {abs.entreprise_nom}
                        </div>
                      </td>
                      <td style={{ padding: '1.25rem 1rem' }}>
                        <div style={{ 
                          display: 'inline-flex', 
                          alignItems: 'center', 
                          gap: '0.4rem', 
                          padding: '0.35rem 0.75rem', 
                          borderRadius: '6px', 
                          backgroundColor: status.bg, 
                          color: status.color,
                          fontSize: '0.75rem',
                          fontWeight: '700'
                        }}>
                          <Icon size={14} />
                          {status.label}
                        </div>
                      </td>
                      <td style={{ padding: '1.25rem 1rem', textAlign: 'right' }}>
                        <button className="secondary" style={{ padding: '0.4rem 0.8rem' }} onClick={() => setSelectedAbsence(abs)}>
                          <Eye size={16} />
                          Review
                        </button>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {selectedAbsence && (
          <div className="card" style={{ height: 'fit-content' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
              <h3 style={{ margin: 0 }}>Review Justification</h3>
              <button 
                 onClick={() => setSelectedAbsence(null)}
                 style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
              >
                Close
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div style={{ padding: '1.25rem', backgroundColor: 'var(--bg-main)', borderRadius: '12px', border: '1px solid var(--border)' }}>
                 <div style={{ fontSize: '0.7rem', fontWeight: '800', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Reported Reason</div>
                 <p style={{ margin: 0, fontSize: '0.9rem', fontStyle: 'italic' }}>"{selectedAbsence.motif_signalement}"</p>
                 <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem', textAlign: 'right' }}>— {selectedAbsence.entreprise_nom}</div>
              </div>

              {selectedAbsence.justification ? (
                <div style={{ padding: '1.5rem', border: '1px solid var(--primary)', borderRadius: '12px', backgroundColor: 'var(--primary-light)05' }}>
                   <div style={{ fontSize: '0.7rem', fontWeight: '800', color: 'var(--primary)', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Student Justification</div>
                   <p style={{ margin: 0, fontSize: '0.95rem', lineHeight: '1.6' }}>{selectedAbsence.justification}</p>
                   
                   {selectedAbsence.document_justificatif && (
                     <a 
                       href={`http://localhost:8000${selectedAbsence.document_justificatif}`}
                       target="_blank" 
                       rel="noopener noreferrer"
                       style={{ 
                         display: 'inline-flex', 
                         alignItems: 'center', 
                         gap: '0.5rem', 
                         marginTop: '1.25rem', 
                         padding: '0.625rem 1.25rem', 
                         backgroundColor: 'var(--bg-card)', 
                         border: '1px solid var(--border)', 
                         borderRadius: '8px',
                         color: 'var(--primary)',
                         textDecoration: 'none',
                         fontSize: '0.875rem',
                         fontWeight: '700'
                       }}
                     >
                       <FileText size={18} />
                       View Supporting Document
                     </a>
                   )}
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '2rem', border: '1px dashed var(--border)', borderRadius: '12px', color: 'var(--text-muted)' }}>
                   <Clock size={24} style={{ marginBottom: '0.75rem' }} />
                   <p style={{ fontSize: '0.875rem', margin: 0 }}>Waiting for student justification...</p>
                </div>
              )}

              <div style={{ marginTop: '1rem', borderTop: '1px solid var(--border)', paddingTop: '1.5rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <button 
                    className="primary" 
                    onClick={() => validateMutation.mutate({ id: selectedAbsence.id_absence, statut: 'Justifiée' })}
                    disabled={validateMutation.isPending}
                    style={{ backgroundColor: 'var(--success)' }}
                  >
                    <Check size={18} />
                    Approve
                  </button>
                  <button 
                    className="secondary" 
                    onClick={() => validateMutation.mutate({ id: selectedAbsence.id_absence, statut: 'Non_justifiée' })}
                    disabled={validateMutation.isPending}
                    style={{ color: 'var(--error)', borderColor: 'var(--error)' }}
                  >
                    <X size={18} />
                    Reject
                  </button>
                </div>
                <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textAlign: 'center', marginTop: '1rem' }}>
                   Closing this record will update the student's attendance rating.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AbsencesChef;
