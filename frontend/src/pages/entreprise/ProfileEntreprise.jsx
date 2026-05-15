import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { 
  Building2, 
  MapPin, 
  Phone, 
  Globe, 
  User as ContactIcon, 
  Mail, 
  Save, 
  CheckCircle, 
  ShieldCheck,
  FileText,
  Camera,
  Briefcase,
  ExternalLink,
  AlertCircle,
  Calendar,
  Zap,
  User,
  Info
} from 'lucide-react';
import useAuthStore from '../../store/authStore';
import api from '../../services/api';

const ProfileEntreprise = () => {
  const { user, setAuth, token } = useAuthStore();
  const { register, handleSubmit, setValue, formState: { errors } } = useForm();
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [logoPreview, setLogoPreview] = useState(null);

  useEffect(() => {
    if (user?.profil_entreprise) {
      Object.entries(user.profil_entreprise).forEach(([key, value]) => {
        if (key !== 'logo') setValue(key, value);
      });
    }
  }, [user, setValue]);

  const calculateCompletion = () => {
    if (!user?.profil_entreprise) return 0;
    const p = user.profil_entreprise;
    const required = ['nom', 'description', 'adresse', 'telephone', 'nom_contact', 'email_contact'];
    const filled = required.filter(key => !!p[key]).length;
    return Math.round((filled / required.length) * 100);
  };

  const completionPercent = calculateCompletion();

  const handleLogoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const onSubmit = async (data) => {
    setIsLoading(true);
    setMessage('');
    
    const formData = new FormData();
    Object.keys(data).forEach(key => {
      if (data[key] !== null && data[key] !== undefined) {
        formData.append(key, data[key]);
      }
    });

    const logoInput = document.getElementById('logo-input');
    if (logoInput?.files[0]) {
      formData.append('logo', logoInput.files[0]);
    }

    const updateResult = await api.safeRequest(api.patch('auth/me/', formData));
    
    if (updateResult.ok) {
      const meResult = await api.safeRequest(api.get('auth/me/'));
      if (meResult.ok) {
        setAuth(meResult.value.data, token);
        setMessage('success:Profil mis à jour avec succès !');
      }
    } else {
      setMessage(`error:${updateResult.error?.message || 'Échec de la mise à jour'}`);
    }
    
    setIsLoading(false);
    setTimeout(() => setMessage(''), 5000);
  };

  const getLogoUrl = () => {
    if (logoPreview) return logoPreview;
    if (user?.profil_entreprise?.logo) {
      const logo = user.profil_entreprise.logo;
      if (logo.startsWith('http') || logo.startsWith('data:')) return logo;
      const baseUrl = api.defaults.baseURL || '';
      const hostMatch = baseUrl.match(/^https?:\/\/[^\/]+/);
      const host = hostMatch ? hostMatch[0] : '';
      return `${host}${logo.startsWith('/') ? '' : '/'}${logo}`;
    }
    return null;
  };

  return (
    <div className="animate-fade-in" style={{ maxWidth: '1400px', margin: '0 auto' }}>
      <div style={{ marginBottom: '4rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', color: 'var(--primary)', fontWeight: '700', textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.15em', marginBottom: '1rem' }}>
          <Building2 size={14} /> Identité de l'Organisation
        </div>
        <h1 style={{ fontSize: '3rem', fontWeight: '900', color: 'var(--text-main)', letterSpacing: '-0.02em', margin: 0 }}>
          Profil <span className="gradient-text">Entreprise</span>
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', marginTop: '1rem' }}>Gérez l'identité de votre entreprise et vos points de contact institutionnels.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 400px', gap: '3rem', alignItems: 'start' }}>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
          {message && (
            <div style={{ padding: '1.5rem 2rem', borderRadius: '16px', backgroundColor: message.startsWith('success') ? 'var(--success-light)' : 'var(--error-light)', color: message.startsWith('success') ? 'var(--success)' : 'var(--error)', display: 'flex', alignItems: 'center', gap: '1rem', fontWeight: '800', border: `1px solid ${message.startsWith('success') ? 'var(--success)33' : 'var(--error)33'}` }}>
              {message.startsWith('success') ? <CheckCircle size={24} /> : <AlertCircle size={24} />}
              {message.split(':')[1]}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
            {/* Header Identity Card */}
            <div className="glass-panel" style={{ padding: '3.5rem', display: 'flex', gap: '3rem', alignItems: 'center' }}>
                <div style={{ position: 'relative' }}>
                  <div 
                    onClick={() => document.getElementById('logo-input').click()}
                    style={{ width: '140px', height: '140px', borderRadius: '28px', backgroundColor: 'var(--surface-hover)', border: '2px dashed var(--surface-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', cursor: 'pointer', position: 'relative' }}
                  >
                    {getLogoUrl() ? (
                      <img src={getLogoUrl()} alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <Building2 size={56} color="var(--primary)" opacity={0.5} />
                    )}
                    <div style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(91, 96, 212, 0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0, transition: 'opacity 0.2s' }} onMouseEnter={e => e.currentTarget.style.opacity = 1} onMouseLeave={e => e.currentTarget.style.opacity = 0}>
                       <Camera size={32} color="white" />
                    </div>
                  </div>
                  <input type="file" id="logo-input" style={{ display: 'none' }} accept="image/*" onChange={handleLogoChange} />
                </div>

                <div style={{ flex: 1 }}>
                   <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                      <span style={{ fontSize: '0.75rem', fontWeight: '900', color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Nom de l'Organisation</span>
                      {completionPercent === 100 && <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--success)', fontSize: '0.75rem', fontWeight: '900' }}><ShieldCheck size={16} /> Certifiée</div>}
                   </div>
                   <input 
                      {...register('nom', { required: 'Le nom est requis' })} 
                      placeholder="Ex: The Tech Hub SA" 
                      style={{ fontSize: '2rem', fontWeight: '950', color: 'var(--text-main)', border: 'none', background: 'transparent', padding: 0, width: '100%' }}
                   />
                </div>
            </div>

            {/* Description & Mission */}
            <div className="glass-panel" style={{ padding: '3rem' }}>
              <h3 style={{ margin: '0 0 2rem 0', fontSize: '1.4rem', fontWeight: '900', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                 <FileText size={24} color="var(--primary)" /> À Propos de l'Entreprise
              </h3>
              <textarea 
                rows="5" 
                {...register('description', { required: 'La description est requise' })} 
                placeholder="Décrivez votre entreprise, sa mission et son secteur d'activité..."
                style={{ width: '100%', padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--border)', backgroundColor: 'var(--surface-card)', color: 'var(--text-main)', fontSize: '1rem', lineHeight: 1.7, fontWeight: '600' }}
              />
            </div>

            {/* Contact Details */}
            <div className="glass-panel" style={{ padding: '3rem' }}>
               <h3 style={{ margin: '0 0 2rem 0', fontSize: '1.4rem', fontWeight: '900', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <Info size={24} color="var(--primary)" /> Coordonnées & Siège
               </h3>
               <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                  <div className="form-group">
                    <label style={{ fontWeight: '800', fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.5rem', display: 'block' }}>Téléphone Public</label>
                    <input type="tel" {...register('telephone', { required: 'Requis' })} placeholder="+222 ..." style={{ height: '52px', borderRadius: '12px', border: '1px solid var(--border)', padding: '0 1.25rem', width: '100%', fontSize: '1rem', fontWeight: '600' }} />
                  </div>
                  <div className="form-group">
                    <label style={{ fontWeight: '800', fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.5rem', display: 'block' }}>Site Web Institutionnel</label>
                    <div style={{ position: 'relative' }}>
                       <input type="url" {...register('site_web')} placeholder="https://..." style={{ height: '52px', borderRadius: '12px', border: '1px solid var(--border)', padding: '0 3.5rem 0 1.25rem', width: '100%', fontSize: '1rem', fontWeight: '600' }} />
                       <Globe size={18} style={{ position: 'absolute', right: '1.25rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--primary)' }} />
                    </div>
                  </div>
                  <div className="form-group" style={{ gridColumn: 'span 2' }}>
                    <label style={{ fontWeight: '800', fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.5rem', display: 'block' }}>Adresse Physique</label>
                    <input {...register('adresse', { required: 'Requis' })} placeholder="Siège social, Avenue..." style={{ height: '52px', borderRadius: '12px', border: '1px solid var(--border)', padding: '0 1.25rem', width: '100%', fontSize: '1rem', fontWeight: '600' }} />
                  </div>
               </div>
            </div>

            {/* Focal Point */}
            <div className="glass-panel" style={{ padding: '3rem' }}>
               <h3 style={{ margin: '0 0 2rem 0', fontSize: '1.4rem', fontWeight: '900', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <ContactIcon size={24} color="var(--primary)" /> Point de Contact RH
               </h3>
               <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                  <div className="form-group">
                    <label style={{ fontWeight: '800', fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.5rem', display: 'block' }}>Nom du Responsable</label>
                    <input {...register('nom_contact', { required: 'Requis' })} placeholder="Nom et Prénom" style={{ height: '52px', borderRadius: '12px', border: '1px solid var(--border)', padding: '0 1.25rem', width: '100%', fontSize: '1rem', fontWeight: '600' }} />
                  </div>
                  <div className="form-group">
                    <label style={{ fontWeight: '800', fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.5rem', display: 'block' }}>Email Direct RH</label>
                    <div style={{ position: 'relative' }}>
                       <input type="email" {...register('email_contact', { required: 'Requis' })} placeholder="rh@entreprise.com" style={{ height: '52px', borderRadius: '12px', border: '1px solid var(--border)', padding: '0 3.5rem 0 1.25rem', width: '100%', fontSize: '1rem', fontWeight: '600' }} />
                       <Mail size={18} style={{ position: 'absolute', right: '1.25rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--primary)' }} />
                    </div>
                  </div>
               </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="submit" className="primary" style={{ padding: '1.25rem 3rem', borderRadius: '16px', fontWeight: '900', boxShadow: '0 8px 24px var(--primary-glow)', display: 'flex', alignItems: 'center', gap: '0.75rem' }} disabled={isLoading}>
                <Save size={22} />
                {isLoading ? 'Enregistrement...' : 'Enregistrer les Modifications'}
              </button>
            </div>
          </form>
        </div>

        <aside style={{ position: 'sticky', top: '2rem', display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
          {/* Completion Widget */}
          <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center' }}>
            <h4 style={{ margin: '0 0 2rem 0', fontSize: '0.75rem', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '0.15em', color: 'var(--text-muted)' }}>Maturité du Profil</h4>
            <div style={{ position: 'relative', width: '140px', height: '140px', margin: '0 auto 2rem auto' }}>
                <svg viewBox="0 0 36 36" style={{ width: '100%', height: '100%', transform: 'rotate(-90deg)' }}>
                   <circle cx="18" cy="18" r="16" fill="none" stroke="var(--surface-hover)" strokeWidth="3" />
                   <circle cx="18" cy="18" r="16" fill="none" stroke="var(--primary)" strokeWidth="3" strokeDasharray={`${completionPercent}, 100`} />
                </svg>
                <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.8rem', fontWeight: '950', color: 'var(--text-main)' }}>
                   {completionPercent}%
                </div>
            </div>
            <p style={{ fontSize: '1rem', color: 'var(--text-muted)', lineHeight: '1.6', margin: 0, fontWeight: '600' }}>
               Un profil complet renforce la confiance des candidats.
            </p>
          </div>

          <div className="glass-panel" style={{ padding: '2.5rem' }}>
             <h4 style={{ margin: '0 0 2rem 0', fontSize: '0.75rem', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '0.15em', color: 'var(--text-muted)' }}>Partenariat</h4>
             <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ width: '56px', height: '56px', borderRadius: '14px', backgroundColor: 'var(--success-light)', color: 'var(--success)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--success)33' }}>
                   <Calendar size={24} />
                </div>
                <div>
                   <div style={{ fontWeight: '900', fontSize: '0.9rem', color: 'var(--text-main)' }}>Membre depuis</div>
                   <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: '700' }}>{user?.cree_le ? new Date(user.cree_le).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }) : '...'}</div>
                </div>
             </div>
          </div>

          <div className="glass-panel" style={{ padding: '2rem', backgroundColor: 'var(--primary)', color: 'white', border: 'none', textAlign: 'center' }}>
             <Zap size={32} style={{ marginBottom: '1rem', opacity: 0.9 }} />
             <p style={{ fontSize: '0.9rem', lineHeight: 1.6, fontWeight: '700', margin: 0 }}>
               Optimisez votre attractivité en publiant des offres de stage détaillées.
             </p>
          </div>
        </aside>

      </div>
    </div>
  );
};

export default ProfileEntreprise;
