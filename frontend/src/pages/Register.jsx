import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, Link } from 'react-router-dom';
import {
  User as UserIcon,
  Mail,
  Lock,
  Building2,
  ChevronRight,
  ChevronLeft,
  ArrowLeft,
  Camera,
  UploadCloud,
  GraduationCap,
  Eye,
  EyeOff,
  ArrowRight,
  Info,
  Check
} from 'lucide-react';
import useAuthStore from '../store/authStore';
import useLayoutStore from '../store/layoutStore';
import api from '../services/api';

const inputStyle = (inputBg, inputBorder, textColor) => ({
  width: '100%',
  padding: '0.65rem 0.9rem 0.65rem 2.4rem',
  borderRadius: '10px',
  border: `1px solid ${inputBorder}`,
  backgroundColor: inputBg,
  color: textColor,
  fontSize: '0.875rem',
  fontWeight: '500',
  outline: 'none',
  transition: 'border-color 0.2s',
});

const labelStyle = (isDarkMode) => ({
  fontSize: '0.72rem',
  color: isDarkMode ? 'rgba(255,255,255,0.55)' : '#64748b',
  fontWeight: '700',
  textTransform: 'uppercase',
  letterSpacing: '0.08em',
  marginBottom: '0.35rem',
  display: 'block',
});

const fieldWrap = { display: 'flex', flexDirection: 'column' };

const IconWrap = ({ children }) => (
  <div style={{ position: 'absolute', left: '0.7rem', top: '50%', transform: 'translateY(-50%)', display: 'flex', pointerEvents: 'none', color: '#94a3b8' }}>
    {children}
  </div>
);

const Register = () => {
  const { register, handleSubmit, watch, trigger, formState: { errors } } = useForm();
  const [apiError, setApiError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [step, setStep] = useState(1);
  const [departments, setDepartments] = useState([]);
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);
  const { isDarkMode } = useLayoutStore();

  const role = watch('role');
  const password = watch('password');

  useEffect(() => {
    const fetchDepts = async () => {
      try {
        const response = await api.get('etablissements/departements/');
        setDepartments(Array.isArray(response.data) ? response.data : response.data.results || []);
      } catch (err) {
        console.error("Failed to fetch departments", err);
      }
    };
    fetchDepts();
  }, []);

  const nextStep = async () => {
    let fieldsToValidate = [];
    if (step === 1) fieldsToValidate = ['role', 'email', 'password', 'confirmPassword'];
    if (step === 2) {
      if (role === 'Étudiant') fieldsToValidate = ['prenom', 'nom', 'telephone', 'adresse', 'departement_id', 'niveau_academique'];
      if (role === 'Entreprise') fieldsToValidate = ['nom_entreprise', 'description', 'adresse_entreprise', 'telephone_entreprise', 'nom_contact', 'email_contact'];
    }
    const isValid = await trigger(fieldsToValidate);
    if (isValid) setStep(step + 1);
  };

  const onSubmit = async (data) => {
    if (step < 3) { nextStep(); return; }
    setIsLoading(true);
    setApiError('');
    try {
      const formData = new FormData();
      formData.append('courriel', data.email);
      formData.append('password', data.password);
      formData.append('role', data.role);
      if (data.role === 'Étudiant') {
        formData.append('prenom', data.prenom);
        formData.append('nom', data.nom);
        formData.append('telephone', data.telephone);
        formData.append('adresse', data.adresse);
        formData.append('niveau_academique', data.niveau_academique);
        formData.append('departement_id', data.departement_id);
        if (data.photo?.[0]) formData.append('photo', data.photo[0]);
        if (data.cv?.[0]) formData.append('cv', data.cv[0]);
      } else {
        formData.append('nom_entreprise', data.nom_entreprise);
        formData.append('description', data.description);
        formData.append('adresse_entreprise', data.adresse_entreprise);
        formData.append('telephone_entreprise', data.telephone_entreprise);
        formData.append('nom_contact', data.nom_contact);
        formData.append('email_contact', data.email_contact);
        if (data.site_web) formData.append('site_web', data.site_web);
        if (data.logo?.[0]) formData.append('logo', data.logo[0]);
      }
      const registerResult = await api.safeRequest(api.post('auth/register/', formData, { headers: { 'Content-Type': 'multipart/form-data' } }));
      if (!registerResult.ok) { setApiError(registerResult.error.message || "L'inscription a échoué."); setIsLoading(false); return; }
      const loginResult = await api.safeRequest(api.post('auth/login/', { courriel: data.email, password: data.password }));
      if (loginResult.ok) {
        const { access, refresh } = loginResult.value.data;
        const meResult = await api.safeRequest(api.get('auth/me/', { headers: { Authorization: `Bearer ${access}` } }));
        if (meResult.ok) { setAuth(meResult.value.data, access, refresh); navigate('/espace'); } else { navigate('/login'); }
      } else { navigate('/login'); }
    } catch {
      setApiError("Une erreur système est survenue lors de l'inscription.");
    } finally {
      setIsLoading(false);
    }
  };

  const textColor = isDarkMode ? 'white' : '#1e293b';
  const mutedTextColor = isDarkMode ? 'rgba(255,255,255,0.5)' : '#64748b';
  const cardBg = isDarkMode ? 'rgba(15, 23, 42, 0.7)' : 'rgba(255,255,255,0.92)';
  const inputBg = isDarkMode ? 'rgba(255,255,255,0.04)' : '#f8fafc';
  const inputBorder = isDarkMode ? 'rgba(255,255,255,0.1)' : '#e2e8f0';
  const stepLabels = ['Compte', 'Profil', 'Médias'];

  return (
    <div style={{
      minHeight: '100vh',
      width: '100%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: isDarkMode
        ? 'radial-gradient(ellipse at 80% 20%, #1e1b4b 0%, #0f172a 60%)'
        : 'radial-gradient(ellipse at 80% 20%, #ede9fe 0%, #f1f5f9 60%)',
      padding: '2rem 1rem',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Glows */}
      <div style={{ position: 'absolute', top: '-15%', right: '-5%', width: '45%', height: '45%', background: 'var(--primary-glow)', filter: 'blur(120px)', opacity: isDarkMode ? 0.25 : 0.35, pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: '-10%', left: '-5%', width: '40%', height: '40%', background: 'var(--accent-glow)', filter: 'blur(120px)', opacity: isDarkMode ? 0.15 : 0.25, pointerEvents: 'none' }} />

      <div className="animate-fade-in" style={{ width: '100%', maxWidth: '520px', position: 'relative', zIndex: 10 }}>

        {/* Brand */}
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.9rem' }}>
            <div style={{ width: '32px', height: '32px', borderRadius: '9px', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 14px var(--primary-glow)' }}>
              <GraduationCap size={18} color="white" />
            </div>
            <span style={{ fontSize: '1.1rem', fontWeight: '950', color: textColor, letterSpacing: '-0.04em' }}>internHub</span>
          </div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: '950', color: textColor, margin: '0 0 0.25rem' }}>Créer un compte</h1>
          <p style={{ color: mutedTextColor, fontSize: '0.82rem', fontWeight: '500', margin: 0 }}>
            {step === 1 ? 'Configuration du compte' : step === 2 ? 'Informations de profil' : 'Documents & Médias'}
          </p>

          {/* Step stepper */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0, marginTop: '1.25rem' }}>
            {[1, 2, 3].map((i) => {
              const done = step > i;
              const active = step === i;
              return (
                <div key={i} style={{ display: 'flex', alignItems: 'center' }}>
                  <div style={{
                    width: '28px', height: '28px', borderRadius: '50%',
                    background: done ? 'var(--primary)' : active ? 'var(--primary)' : (isDarkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)'),
                    border: active && !done ? '2px solid var(--primary)' : '2px solid transparent',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    transition: 'all 0.3s ease',
                    boxShadow: active || done ? '0 0 12px var(--primary-glow)' : 'none',
                  }}>
                    {done
                      ? <Check size={13} color="white" strokeWidth={3} />
                      : <span style={{ fontSize: '0.72rem', fontWeight: '800', color: active ? 'white' : mutedTextColor }}>{i}</span>
                    }
                  </div>
                  {i < 3 && (
                    <div style={{
                      width: '48px', height: '2px',
                      background: step > i
                        ? 'var(--primary)'
                        : (isDarkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'),
                      transition: 'background 0.4s ease',
                    }} />
                  )}
                </div>
              );
            })}
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 0, marginTop: '0.4rem' }}>
            {stepLabels.map((label, i) => (
              <div key={i} style={{ width: i < 2 ? '76px' : '28px', textAlign: 'center', fontSize: '0.68rem', fontWeight: '700', color: step === i + 1 ? 'var(--primary)' : mutedTextColor, transition: 'color 0.3s' }}>
                {label}
              </div>
            ))}
          </div>
        </div>

        {/* Card */}
        <div style={{
          padding: '2.5rem',
          backgroundColor: cardBg,
          borderRadius: '20px',
          border: `1px solid ${isDarkMode ? 'rgba(255,255,255,0.08)' : 'rgba(99,102,241,0.15)'}`,
          boxShadow: isDarkMode ? '0 20px 60px rgba(0,0,0,0.5)' : '0 20px 60px rgba(99,102,241,0.1)',
          backdropFilter: 'blur(20px)',
        }}>
          {apiError && (
            <div style={{ backgroundColor: 'rgba(239,68,68,0.08)', color: '#ef4444', padding: '0.65rem 0.9rem', borderRadius: '10px', marginBottom: '1.1rem', fontSize: '0.8rem', fontWeight: '700', border: '1px solid rgba(239,68,68,0.2)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Info size={14} /> {apiError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)}>

            {/* ── STEP 1 ── */}
            {step === 1 && (
              <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>

                {/* Role picker */}
                <div>
                  <label style={labelStyle(isDarkMode)}>Je suis…</label>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                    {['Étudiant', 'Entreprise'].map((r) => (
                      <label key={r} style={{
                        cursor: 'pointer',
                        padding: '1.4rem 0.75rem',
                        borderRadius: '12px',
                        border: `2px solid ${role === r ? 'var(--primary)' : (isDarkMode ? 'rgba(255,255,255,0.07)' : '#e2e8f0')}`,
                        backgroundColor: role === r ? 'rgba(99,102,241,0.1)' : 'transparent',
                        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.6rem',
                        transition: 'all 0.25s ease',
                      }}>
                        <input type="radio" value={r} {...register('role', { required: 'Rôle requis' })} style={{ display: 'none' }} />
                        <div style={{ width: '60px', height: '60px', borderRadius: '16px', background: role === r ? 'var(--primary)' : (r === 'Étudiant' ? 'rgba(99,102,241,0.12)' : 'rgba(6,182,212,0.12)'), display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: role === r ? 'white' : (r === 'Étudiant' ? 'var(--primary)' : 'var(--accent)'), transition: 'all 0.25s ease' }}>
                          {r === 'Étudiant' ? <UserIcon size={32} /> : <Building2 size={32} />}
                        </div>
                        <div style={{ textAlign: 'center' }}>
                          <div style={{ fontWeight: '800', fontSize: '0.85rem', color: role === r ? (isDarkMode ? 'white' : 'var(--primary)') : textColor }}>{r.toUpperCase()}</div>
                          <div style={{ fontSize: '0.7rem', color: mutedTextColor, fontWeight: '500' }}>{r === 'Étudiant' ? 'Cherche un stage' : 'Publie des offres'}</div>
                        </div>
                      </label>
                    ))}
                  </div>
                  {errors.role && <span style={{ color: '#ef4444', fontSize: '0.72rem', marginTop: '0.25rem', display: 'block' }}>{errors.role.message}</span>}
                </div>

                {/* Email */}
                <div style={fieldWrap}>
                  <label style={labelStyle(isDarkMode)}>Courriel</label>
                  <div style={{ position: 'relative' }}>
                    <IconWrap><Mail size={14} /></IconWrap>
                    <input type="email" placeholder="nom@domaine.com" {...register('email', { required: 'Requis' })} style={inputStyle(inputBg, inputBorder, textColor)} />
                  </div>
                  {errors.email && <span style={{ color: '#ef4444', fontSize: '0.72rem', marginTop: '0.2rem' }}>{errors.email.message}</span>}
                </div>

                {/* Passwords */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <div style={fieldWrap}>
                    <label style={labelStyle(isDarkMode)}>Mot de passe</label>
                    <div style={{ position: 'relative' }}>
                      <IconWrap><Lock size={14} /></IconWrap>
                      <input type={showPassword ? 'text' : 'password'} placeholder="••••••••" {...register('password', { required: 'Requis', minLength: 8 })} style={{ ...inputStyle(inputBg, inputBorder, textColor), paddingRight: '2.2rem' }} />
                      <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ position: 'absolute', right: '0.55rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', display: 'flex', padding: '0.2rem' }}>
                        {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                    </div>
                    {errors.password && <span style={{ color: '#ef4444', fontSize: '0.72rem', marginTop: '0.2rem' }}>{errors.password.message}</span>}
                  </div>
                  <div style={fieldWrap}>
                    <label style={labelStyle(isDarkMode)}>Confirmation</label>
                    <div style={{ position: 'relative' }}>
                      <IconWrap><Lock size={14} /></IconWrap>
                      <input type={showConfirmPassword ? 'text' : 'password'} placeholder="••••••••" {...register('confirmPassword', { validate: v => v === password || 'No match' })} style={{ ...inputStyle(inputBg, inputBorder, textColor), paddingRight: '2.2rem' }} />
                      <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} style={{ position: 'absolute', right: '0.55rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', display: 'flex', padding: '0.2rem' }}>
                        {showConfirmPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                    </div>
                    {errors.confirmPassword && <span style={{ color: '#ef4444', fontSize: '0.72rem', marginTop: '0.2rem' }}>{errors.confirmPassword.message}</span>}
                  </div>
                </div>
              </div>
            )}

            {/* ── STEP 2 ── */}
            {step === 2 && (
              <div className="animate-fade-in" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                {role === 'Étudiant' ? (
                  <>
                    <div style={fieldWrap}><label style={labelStyle(isDarkMode)}>Prénom</label><div style={{ position: 'relative' }}><IconWrap><UserIcon size={14} /></IconWrap><input {...register('prenom', { required: true })} placeholder="Jean" style={inputStyle(inputBg, inputBorder, textColor)} /></div></div>
                    <div style={fieldWrap}><label style={labelStyle(isDarkMode)}>Nom</label><div style={{ position: 'relative' }}><IconWrap><UserIcon size={14} /></IconWrap><input {...register('nom', { required: true })} placeholder="Dupont" style={inputStyle(inputBg, inputBorder, textColor)} /></div></div>
                    <div style={fieldWrap}><label style={labelStyle(isDarkMode)}>Téléphone</label><div style={{ position: 'relative' }}><IconWrap><span style={{ fontSize: '0.75rem', fontWeight: '700' }}>📞</span></IconWrap><input {...register('telephone', { required: true })} placeholder="+222 ..." style={inputStyle(inputBg, inputBorder, textColor)} /></div></div>
                    <div style={fieldWrap}>
                      <label style={labelStyle(isDarkMode)}>Département</label>
                      <select {...register('departement_id', { required: true })} style={{ ...inputStyle(inputBg, inputBorder, textColor), paddingLeft: '0.9rem', appearance: 'none' }}>
                        <option value="">Choisir…</option>
                        {departments.map(d => <option key={d.id} value={d.id}>{d.nom}</option>)}
                      </select>
                    </div>
                    <div style={{ ...fieldWrap, gridColumn: 'span 2' }}><label style={labelStyle(isDarkMode)}>Niveau Académique</label><div style={{ position: 'relative' }}><IconWrap><GraduationCap size={14} /></IconWrap><input {...register('niveau_academique', { required: true })} placeholder="Ex: Master 2 Informatique" style={inputStyle(inputBg, inputBorder, textColor)} /></div></div>
                    <div style={{ ...fieldWrap, gridColumn: 'span 2' }}><label style={labelStyle(isDarkMode)}>Adresse</label><textarea rows="2" {...register('adresse', { required: true })} placeholder="Rue, Quartier, Ville…" style={{ ...inputStyle(inputBg, inputBorder, textColor), paddingLeft: '0.9rem', resize: 'none' }} /></div>
                  </>
                ) : (
                  <>
                    <div style={{ ...fieldWrap, gridColumn: 'span 2' }}><label style={labelStyle(isDarkMode)}>Nom de l'Entreprise</label><div style={{ position: 'relative' }}><IconWrap><Building2 size={14} /></IconWrap><input {...register('nom_entreprise', { required: true })} placeholder="Tech Solutions SA" style={inputStyle(inputBg, inputBorder, textColor)} /></div></div>
                    <div style={{ ...fieldWrap, gridColumn: 'span 2' }}><label style={labelStyle(isDarkMode)}>Description Activité</label><textarea rows="2" {...register('description', { required: true })} placeholder="Secteur, mission, taille…" style={{ ...inputStyle(inputBg, inputBorder, textColor), paddingLeft: '0.9rem', resize: 'none' }} /></div>
                    <div style={fieldWrap}><label style={labelStyle(isDarkMode)}>Téléphone</label><div style={{ position: 'relative' }}><IconWrap><span style={{ fontSize: '0.75rem' }}>📞</span></IconWrap><input {...register('telephone_entreprise', { required: true })} placeholder="+222 ..." style={inputStyle(inputBg, inputBorder, textColor)} /></div></div>
                    <div style={fieldWrap}><label style={labelStyle(isDarkMode)}>Site Web</label><div style={{ position: 'relative' }}><IconWrap><span style={{ fontSize: '0.75rem' }}>🌐</span></IconWrap><input type="url" {...register('site_web')} placeholder="https://…" style={inputStyle(inputBg, inputBorder, textColor)} /></div></div>
                    <div style={fieldWrap}><label style={labelStyle(isDarkMode)}>Point Focal RH</label><div style={{ position: 'relative' }}><IconWrap><UserIcon size={14} /></IconWrap><input {...register('nom_contact', { required: true })} placeholder="Prénom Nom" style={inputStyle(inputBg, inputBorder, textColor)} /></div></div>
                    <div style={fieldWrap}><label style={labelStyle(isDarkMode)}>Email RH</label><div style={{ position: 'relative' }}><IconWrap><Mail size={14} /></IconWrap><input type="email" {...register('email_contact', { required: true })} placeholder="rh@entreprise.com" style={inputStyle(inputBg, inputBorder, textColor)} /></div></div>
                  </>
                )}
              </div>
            )}

            {/* ── STEP 3 ── */}
            {step === 3 && (
              <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {role === 'Étudiant' ? (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                    {[
                      { icon: <Camera size={22} />, accent: 'var(--primary)', title: 'Photo de Profil', hint: 'Format carré · JPG/PNG', field: 'photo', accept: 'image/*', required: false },
                      { icon: <UploadCloud size={22} />, accent: 'var(--accent)', title: 'CV', hint: 'Document PDF', field: 'cv', accept: '.pdf', required: false },
                    ].map(({ icon, accent, title, hint, field, accept, required: req }) => (
                      <label key={field} htmlFor={field} style={{ cursor: 'pointer', padding: '1.25rem', border: `2px dashed ${isDarkMode ? 'rgba(255,255,255,0.1)' : '#e2e8f0'}`, borderRadius: '14px', textAlign: 'center', backgroundColor: isDarkMode ? 'rgba(255,255,255,0.02)' : '#fafafa', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.4rem', transition: 'border-color 0.2s' }}>
                        <div style={{ color: accent }}>{icon}</div>
                        <div style={{ fontSize: '0.82rem', fontWeight: '800', color: textColor }}>{title}</div>
                        <div style={{ fontSize: '0.7rem', color: mutedTextColor }}>{hint}</div>
                        <input id={field} type="file" accept={accept} {...register(field, req ? { required: true } : {})} style={{ display: 'none' }} />
                        <div style={{ marginTop: '0.25rem', padding: '0.3rem 0.8rem', borderRadius: '6px', background: isDarkMode ? 'rgba(255,255,255,0.06)' : '#f1f5f9', fontSize: '0.7rem', fontWeight: '700', color: accent }}>Choisir un fichier</div>
                      </label>
                    ))}
                  </div>
                ) : (
                  <label htmlFor="logo" style={{ cursor: 'pointer', padding: '1.75rem', border: `2px dashed ${isDarkMode ? 'rgba(255,255,255,0.1)' : '#e2e8f0'}`, borderRadius: '14px', textAlign: 'center', backgroundColor: isDarkMode ? 'rgba(255,255,255,0.02)' : '#fafafa', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
                    <Building2 size={28} color="var(--primary)" />
                    <div style={{ fontSize: '0.9rem', fontWeight: '800', color: textColor }}>Logo de l'Entreprise</div>
                    <div style={{ fontSize: '0.75rem', color: mutedTextColor }}>Identité visuelle · PNG/SVG recommandé</div>
                    <input id="logo" type="file" accept="image/*" {...register('logo', { required: 'Logo requis' })} style={{ display: 'none' }} />
                    <div style={{ marginTop: '0.25rem', padding: '0.35rem 1rem', borderRadius: '7px', background: isDarkMode ? 'rgba(255,255,255,0.06)' : '#f1f5f9', fontSize: '0.75rem', fontWeight: '700', color: 'var(--primary)' }}>Choisir un fichier</div>
                  </label>
                )}
              </div>
            )}

            {/* Navigation */}
            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
              {step > 1 ? (
                <button type="button" onClick={() => setStep(step - 1)} style={{ flex: '0 0 auto', padding: '0.7rem 1rem', borderRadius: '10px', border: `1px solid ${inputBorder}`, backgroundColor: 'transparent', color: textColor, fontWeight: '700', fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: '0.35rem', cursor: 'pointer' }}>
                  <ChevronLeft size={15} /> Retour
                </button>
              ) : (
                <Link to="/login" style={{ flex: '0 0 auto' }}>
                  <button type="button" style={{ padding: '0.7rem 1rem', borderRadius: '10px', border: `1px solid ${inputBorder}`, backgroundColor: 'transparent', color: textColor, fontWeight: '700', fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: '0.35rem', cursor: 'pointer', whiteSpace: 'nowrap' }}>
                    <ArrowLeft size={15} /> Connexion
                  </button>
                </Link>
              )}

              {step < 3 ? (
                <button type="button" onClick={nextStep} style={{ flex: 1, padding: '0.75rem', borderRadius: '10px', background: 'var(--primary)', color: 'white', fontWeight: '800', fontSize: '0.875rem', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', cursor: 'pointer', boxShadow: '0 6px 20px var(--primary-glow)' }}>
                  Étape suivante <ChevronRight size={16} />
                </button>
              ) : (
                <button type="submit" disabled={isLoading} style={{ flex: 1, padding: '0.75rem', borderRadius: '10px', background: 'var(--primary)', color: 'white', fontWeight: '800', fontSize: '0.875rem', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', cursor: isLoading ? 'wait' : 'pointer', boxShadow: '0 6px 20px var(--primary-glow)', opacity: isLoading ? 0.7 : 1 }}>
                  {isLoading ? 'Traitement…' : "Finaliser l'inscription"}
                  {!isLoading && <ArrowRight size={16} />}
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Login link */}
        <p style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.8rem', color: mutedTextColor }}>
          Déjà un compte ?{' '}
          <Link to="/login" style={{ color: 'var(--primary)', fontWeight: '700', textDecoration: 'none' }}>Se connecter</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
