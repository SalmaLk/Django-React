import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Mail, ArrowLeft, CheckCircle2, GraduationCap, ArrowRight, Info } from 'lucide-react';
import useLayoutStore from '../store/layoutStore';
import api from '../services/api';

const ForgotPassword = () => {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [status, setStatus] = useState(null); // 'success' | 'error' | null
  const [apiMessage, setApiMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { isDarkMode, toggleDarkMode } = useLayoutStore();

  const onSubmit = async (data) => {
    setIsLoading(true);
    setStatus(null);
    const result = await api.safeRequest(api.post('auth/password-reset/', { courriel: data.email }));
    
    if (result.ok) {
      setStatus('success');
      setApiMessage('Un code de réinitialisation a été envoyé à votre adresse courriel.');
    } else {
      setStatus('error');
      setApiMessage(result.error?.message || 'Une erreur est survenue.');
    }
    setIsLoading(false);
  };

  const bgGradient = isDarkMode 
    ? 'radial-gradient(circle at 0% 100%, #1e293b 0%, #0f172a 100%)' 
    : 'radial-gradient(circle at 0% 100%, #f8fafc 0%, #e2e8f0 100%)';

  const textColor = isDarkMode ? 'white' : '#1e293b';
  const mutedTextColor = isDarkMode ? 'rgba(255,255,255,0.5)' : '#64748b';
  const cardBg = isDarkMode ? 'rgba(30, 41, 59, 0.4)' : 'rgba(255, 255, 255, 0.8)';
  const inputBg = isDarkMode ? 'rgba(255,255,255,0.03)' : '#ffffff';
  const inputBorder = isDarkMode ? 'rgba(255,255,255,0.1)' : '#cbd5e1';

  return (
    <div style={{ minHeight: '100vh', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: bgGradient, padding: '2rem', position: 'relative', overflow: 'hidden', transition: 'all 0.5s ease' }}>
      <div style={{ position: 'absolute', top: '-10%', left: '-10%', width: '40%', height: '40%', background: 'var(--primary-glow)', filter: 'blur(120px)', opacity: isDarkMode ? 0.2 : 0.4, pointerEvents: 'none' }} />
      
      <div className="animate-fade-in" style={{ width: '100%', maxWidth: '500px', position: 'relative', zIndex: 10 }}>
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
            <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <GraduationCap size={24} color="white" />
            </div>
            <span style={{ fontSize: '1.5rem', fontWeight: '950', color: textColor, letterSpacing: '-0.04em' }}>internHub</span>
          </div>
          <h1 style={{ fontSize: '2.5rem', fontWeight: '950', color: textColor, margin: 0 }}>Mot de passe oublié ?</h1>
          <p style={{ color: mutedTextColor, fontSize: '1.1rem', marginTop: '1rem', fontWeight: '600' }}>Pas d'inquiétude, nous vous enverrons un code de réinitialisation.</p>
        </div>

        <div className="glass-panel" style={{ padding: '3.5rem', backgroundColor: cardBg, border: `1px solid ${inputBorder}` }}>
          {status && (
            <div style={{ backgroundColor: status === 'success' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)', color: status === 'success' ? '#10b981' : '#ef4444', padding: '1.25rem 1.5rem', borderRadius: '14px', marginBottom: '2rem', fontSize: '0.95rem', fontWeight: '800', border: `1px solid ${status === 'success' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)'}`, display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
               {status === 'success' ? <CheckCircle2 size={18} /> : <Info size={18} />}
               {apiMessage}
            </div>
          )}

          {status !== 'success' && (
            <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <label style={{ fontSize: '0.9rem', color: isDarkMode ? 'rgba(255,255,255,0.7)' : '#64748b', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Adresse Courriel</label>
                <div style={{ position: 'relative' }}>
                  <Mail size={20} style={{ position: 'absolute', left: '1.25rem', top: '50%', transform: 'translateY(-50%)', color: isDarkMode ? 'rgba(255,255,255,0.3)' : '#94a3b8' }} />
                  <input type="email" placeholder="nom@domaine.com" {...register('email', { required: 'Requis' })} style={{ width: '100%', padding: '1.1rem 1.1rem 1.1rem 3.5rem', borderRadius: '14px', border: `1px solid ${inputBorder}`, backgroundColor: inputBg, color: textColor, fontSize: '1rem', fontWeight: '600' }} />
                </div>
                {errors.email && <span style={{ color: '#ef4444', fontSize: '0.8rem', fontWeight: '700' }}>{errors.email.message}</span>}
              </div>

              <button type="submit" className="primary" style={{ padding: '1.25rem', borderRadius: '16px', fontSize: '1.1rem', fontWeight: '900', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem', boxShadow: '0 10px 30px var(--primary-glow)' }} disabled={isLoading}>
                {isLoading ? 'Envoi...' : 'Envoyer le Code'}
                {!isLoading && <ArrowRight size={20} />}
              </button>
            </form>
          )}

          <div style={{ textAlign: 'center', marginTop: '2.5rem' }}>
            <Link to="/login" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: mutedTextColor, textDecoration: 'none', fontWeight: '800', transition: 'color 0.2s' }} onMouseEnter={e => e.currentTarget.style.color = textColor} onMouseLeave={e => e.currentTarget.style.color = mutedTextColor}>
               <ArrowLeft size={18} /> Retour à la connexion
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
