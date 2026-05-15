import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { 
  Eye, 
  EyeOff, 
  Lock, 
  ShieldCheck, 
  AlertCircle, 
  CheckCircle2,
  Key,
  ShieldAlert,
  Zap,
  ChevronRight
} from 'lucide-react';
import api from '../services/api';

const schema = z.object({
  ancien_password: z.string().min(1, 'Le mot de passe actuel est requis'),
  nouveau_password: z
    .string()
    .min(8, 'Le nouveau mot de passe doit faire au moins 8 caractères')
    .regex(/[A-Z]/, 'Doit contenir au moins une majuscule')
    .regex(/[0-9]/, 'Doit contenir au moins un chiffre'),
  confirm_password: z.string().min(1, 'Veuillez confirmer votre nouveau mot de passe'),
}).refine((d) => d.nouveau_password === d.confirm_password, {
  message: "Les mots de passe ne correspondent pas",
  path: ['confirm_password'],
});

const PasswordField = ({ id, label, placeholder, registration, error, showState, onToggle }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
    <label htmlFor={id} style={{ fontWeight: '800', color: 'var(--text-main)', fontSize: '0.9rem' }}>{label}</label>
    <div style={{ position: 'relative' }}>
      <input
        id={id}
        type={showState ? 'text' : 'password'}
        placeholder={placeholder}
        style={{ width: '100%', padding: '1rem 3.5rem 1rem 1.25rem', borderRadius: '12px', border: '1px solid var(--border)', backgroundColor: 'var(--surface-card)', color: 'var(--text-main)', fontWeight: '600' }}
        {...registration}
      />
      <button
        type="button"
        onClick={onToggle}
        style={{
          position: 'absolute', right: '0.875rem', top: '50%', transform: 'translateY(-50%)',
          background: 'none', border: 'none', boxShadow: 'none', padding: '0.5rem',
          color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center'
        }}
      >
        {showState ? <EyeOff size={20} /> : <Eye size={20} />}
      </button>
    </div>
    {error && (
      <span style={{ color: 'var(--error)', fontSize: '0.8rem', fontWeight: '700', marginTop: '0.2rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
        <AlertCircle size={14} /> {error.message}
      </span>
    )}
  </div>
);

const Settings = () => {
  const [show, setShow] = useState({ current: false, new: false, confirm: false });
  const [status, setStatus] = useState(null); // 'success' | 'error' | null
  const [apiMessage, setApiMessage] = useState('');

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
  });

  const toggle = (field) => setShow((s) => ({ ...s, [field]: !s[field] }));

  const onSubmit = async (data) => {
    setStatus(null);
    setApiMessage('');
    const result = await api.safeRequest(
      api.post('auth/change-password/', {
        ancien_password: data.ancien_password,
        nouveau_password: data.nouveau_password,
      })
    );
    if (result.ok) {
      setStatus('success');
      setApiMessage('Mot de passe mis à jour avec succès.');
      reset();
    } else {
      setStatus('error');
      setApiMessage(result.error?.message || 'Échec de la mise à jour. Vérifiez votre mot de passe actuel.');
    }
  };

  return (
    <div className="animate-fade-in" style={{ maxWidth: '1400px', margin: '0 auto' }}>
      <div style={{ marginBottom: '4rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', color: 'var(--primary)', fontWeight: '700', textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.15em', marginBottom: '1rem' }}>
          <Key size={14} /> Sécurité du Compte
        </div>
        <h1 style={{ fontSize: '3rem', fontWeight: '900', color: 'var(--text-main)', letterSpacing: '-0.02em', margin: 0 }}>
          Paramètres de <span className="gradient-text">Sécurité</span>
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', marginTop: '1rem' }}>Gérez vos identifiants et la protection de votre compte.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.6fr) minmax(0, 1fr)', gap: '3rem', alignItems: 'start' }}>
        {/* Change Password Form */}
        <div className="glass-panel" style={{ padding: '3.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', marginBottom: '3rem', paddingBottom: '2rem', borderBottom: '1px solid var(--surface-border)' }}>
            <div style={{ padding: '0.75rem', backgroundColor: 'var(--primary-light)', borderRadius: '16px', color: 'var(--primary)', border: '1px solid var(--primary)33' }}>
              <Lock size={26} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.5rem', fontWeight: '900' }}>Changer le mot de passe</h3>
              <p style={{ margin: '0.2rem 0 0 0', color: 'var(--text-muted)', fontWeight: '600' }}>Utilisez un mot de passe fort et unique.</p>
            </div>
          </div>

          {status && (
            <div className="animate-fade-in" style={{
              display: 'flex', alignItems: 'center', gap: '1rem',
              padding: '1.5rem 2rem', borderRadius: '16px', marginBottom: '2.5rem',
              backgroundColor: status === 'success' ? 'var(--success-light)' : 'var(--error-light)',
              color: status === 'success' ? 'var(--success)' : 'var(--error)',
              border: `1px solid ${status === 'success' ? 'var(--success)33' : 'var(--error)33'}`,
              fontSize: '1rem', fontWeight: '800'
            }}>
              {status === 'success' ? <CheckCircle2 size={24} /> : <AlertCircle size={24} />}
              {apiMessage}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <PasswordField
              id="ancien_password"
              label="Mot de Passe Actuel"
              placeholder="Saisissez votre mot de passe actuel"
              registration={register('ancien_password')}
              error={errors.ancien_password}
              showState={show.current}
              onToggle={() => toggle('current')}
            />
            <PasswordField
              id="nouveau_password"
              label="Nouveau Mot de Passe"
              placeholder="Minimum 8 caractères"
              registration={register('nouveau_password')}
              error={errors.nouveau_password}
              showState={show.new}
              onToggle={() => toggle('new')}
            />
            <PasswordField
              id="confirm_password"
              label="Confirmer le Nouveau Mot de Passe"
              placeholder="Répétez le nouveau mot de passe"
              registration={register('confirm_password')}
              error={errors.confirm_password}
              showState={show.confirm}
              onToggle={() => toggle('confirm')}
            />

            <button type="submit" className="primary" style={{ marginTop: '1rem', padding: '1.25rem', borderRadius: '16px', fontWeight: '900', fontSize: '1.1rem' }} disabled={isSubmitting}>
              {isSubmitting ? 'Mise à jour...' : 'Mettre à jour le mot de passe'}
            </button>
          </form>
        </div>

        {/* Sidebar: tips + strength guide */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
          <div className="glass-panel" style={{ padding: '3rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
              <div style={{ padding: '0.5rem', backgroundColor: 'var(--success-light)', borderRadius: '10px', color: 'var(--success)' }}>
                <ShieldCheck size={20} />
              </div>
              <h4 style={{ margin: 0, fontSize: '1.2rem', fontWeight: '900' }}>Conseils de Sécurité</h4>
            </div>
            <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {[
                'Au moins 8 caractères de long',
                'Mélange de majuscules et minuscules',
                'Inclure au moins un chiffre',
                'Ajouter des caractères spéciaux (!, @, #…)',
                'Éviter les informations personnelles',
                'Ne pas réutiliser d\'anciens mots de passe',
              ].map((tip) => (
                <li key={tip} style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem', fontSize: '0.95rem', color: 'var(--text-main)', fontWeight: '600' }}>
                  <div style={{ width: '20px', height: '20px', borderRadius: '50%', backgroundColor: 'var(--success-light)', color: 'var(--success)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '2px' }}>
                    <CheckCircle2 size={12} />
                  </div>
                  {tip}
                </li>
              ))}
            </ul>
          </div>

          <div className="glass-panel" style={{ padding: '2.5rem', backgroundColor: 'var(--primary-light)', border: '1px solid var(--primary)33', color: 'var(--primary)', textAlign: 'center' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '14px', backgroundColor: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem', boxShadow: '0 5px 15px rgba(0,0,0,0.1)' }}>
               <ShieldAlert size={26} />
            </div>
            <p style={{ fontSize: '0.95rem', lineHeight: 1.7, fontWeight: '700', margin: 0 }}>
              Après avoir changé votre mot de passe, vous resterez connecté sur cet appareil. Les autres sessions pourraient être invalidées.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
