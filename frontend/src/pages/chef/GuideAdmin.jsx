import {
  FileText,
  CheckCircle,
  AlertCircle,
  Info,
  Clock,
  ShieldCheck,
  Briefcase,
  UserCheck,
  Activity,
  ClipboardCheck,
  BookOpen,
  Mail,
  HelpCircle,
  ChevronRight
} from 'lucide-react';

const GuideAdmin = () => {
  return (
    <div className="animate-fade-in" style={{ maxWidth: '1400px', margin: '0 auto' }}>
      <div style={{ marginBottom: '4rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', color: 'var(--primary)', fontWeight: '700', textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.15em', marginBottom: '1rem' }}>
          <BookOpen size={14} /> Ressources Officielles
        </div>
        <h1 style={{ fontSize: '3rem', fontWeight: '900', color: 'var(--text-main)', letterSpacing: '-0.02em', margin: 0 }}>
          Guide <span className="gradient-text">Administratif</span>
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', marginTop: '1rem' }}>Procédures et réglementations pour le pilotage académique des stages.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '3rem' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
          
          {/* Section 1: Conventions */}
          <section className="glass-panel" style={{ padding: '3rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
               <div style={{ padding: '0.8rem', backgroundColor: 'var(--primary-light)', borderRadius: '14px', color: 'var(--primary)' }}>
                  <FileText size={28} />
               </div>
               <h2 style={{ margin: 0, fontSize: '1.6rem', fontWeight: '800' }}>1. Validation des Conventions</h2>
            </div>
            
            <div style={{ color: 'var(--text-color)', lineHeight: '1.8', fontSize: '1.05rem' }}>
              <p style={{ marginBottom: '1.5rem', fontWeight: '500' }}>
                La convention de stage est le pilier juridique du stage. Sa validation par le Chef de Département certifie la cohérence pédagogique du projet.
              </p>
              
              <div style={{ display: 'grid', gap: '1.25rem' }}>
                 <GuideStep icon={<CheckCircle size={18} color="var(--success)" />} title="Réception & Notification" text="Alertes automatiques dès qu'un étudiant de votre département signe un projet validé par une entreprise." />
                 <GuideStep icon={<Clock size={18} color="var(--warning)" />} title="Délai Réglementaire" text="La validation administrative doit idéalement intervenir sous 3 jours ouvrables." />
                 <GuideStep icon={<Activity size={18} color="var(--primary)" />} title="Missions & Conformité" text="Vérifiez que les missions correspondent aux objectifs pédagogiques de la formation avant signature." />
              </div>
            </div>
          </section>

          {/* Section 2: Suivi */}
          <section className="glass-panel" style={{ padding: '3rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
               <div style={{ padding: '0.8rem', backgroundColor: 'var(--success-light)', borderRadius: '14px', color: 'var(--success)' }}>
                  <Activity size={28} />
               </div>
               <h2 style={{ margin: 0, fontSize: '1.6rem', fontWeight: '800' }}>2. Supervision des Stages</h2>
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
              <div className="glass-panel" style={{ padding: '1.5rem', backgroundColor: 'var(--surface-hover)', border: '1px solid var(--surface-border)' }}>
                 <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem', color: 'var(--error)', fontWeight: '800', fontSize: '0.9rem' }}>
                    <AlertCircle size={20} /> GESTION DES ABSENCES
                 </div>
                 <p style={{ fontSize: '0.95rem', color: 'var(--text-color)', lineHeight: '1.6' }}>
                    Surveillez les incidents signalés par les entreprises. Les absences injustifiées peuvent impacter la validation finale du stage.
                 </p>
              </div>
              <div className="glass-panel" style={{ padding: '1.5rem', backgroundColor: 'var(--surface-hover)', border: '1px solid var(--surface-border)' }}>
                 <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem', color: 'var(--primary)', fontWeight: '800', fontSize: '0.9rem' }}>
                    <ClipboardCheck size={20} /> RAPPORTS ACADÉMIQUES
                 </div>
                 <p style={{ fontSize: '0.95rem', color: 'var(--text-color)', lineHeight: '1.6' }}>
                    Chaque stagiaire doit déposer ses rapports sur la plateforme. Votre rôle est de les évaluer pour octroyer les crédits ECTS.
                 </p>
              </div>
            </div>
          </section>

          {/* Section 3: Évaluation */}
          <section className="glass-panel" style={{ padding: '3rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
               <div style={{ padding: '0.8rem', backgroundColor: 'var(--warning-light)', borderRadius: '14px', color: 'var(--warning)' }}>
                  <ShieldCheck size={28} />
               </div>
               <h2 style={{ margin: 0, fontSize: '1.6rem', fontWeight: '800' }}>3. Clôture & Certification</h2>
            </div>
            <p style={{ fontSize: '1.05rem', color: 'var(--text-color)', lineHeight: '1.8', margin: 0 }}>
              Le stage est clôturé par l'évaluation finale de l'entreprise. En tant que Chef de Département, vous validez l'acquisition des compétences sur la base de ce feedback professionnel et du rapport académique de l'étudiant.
            </p>
          </section>
        </div>

        <aside style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <div className="glass-panel" style={{ background: 'linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)', border: 'none', color: 'white' }}>
             <h3 style={{ color: 'white', marginTop: 0, fontSize: '1.4rem', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <HelpCircle size={24} /> Aide & Support
             </h3>
             <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginTop: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                   <div style={{ width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: '12px', flexShrink: 0 }}>
                      <Clock size={20} />
                   </div>
                   <span style={{ fontSize: '0.95rem', lineHeight: '1.4', fontWeight: '500' }}>Support prioritaire disponible pour les départements (Lu-Ve, 9h-18h).</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                   <div style={{ width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: '12px', flexShrink: 0 }}>
                      <ShieldCheck size={20} />
                   </div>
                   <span style={{ fontSize: '0.95rem', lineHeight: '1.4', fontWeight: '500' }}>Données protégées et conformes aux normes académiques en vigueur.</span>
                </div>
             </div>
          </div>

          <div className="glass-panel" style={{ padding: '2rem' }}>
            <h4 style={{ margin: '0 0 1.5rem 0', fontSize: '1.1rem', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Contacts Utiles</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
               <ContactItem label="Secrétariat Scolarité" sub="scolarite@universite.edu" />
               <ContactItem label="Coordination Stages" sub="stages.dept@universite.edu" />
               <ContactItem label="Support Technique" sub="support@stageflow.pro" />
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '1.5rem', textAlign: 'center' }}>
             <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>Version du Guide : 2026.05-B</p>
          </div>
        </aside>
      </div>
    </div>
  );
};

const GuideStep = ({ icon, title, text }) => (
  <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'flex-start' }}>
     <div style={{ marginTop: '0.2rem' }}>{icon}</div>
     <div>
        <div style={{ fontWeight: '800', fontSize: '1.05rem', color: 'var(--text-main)', marginBottom: '0.2rem' }}>{title}</div>
        <p style={{ margin: 0, fontSize: '0.95rem', color: 'var(--text-muted)', lineHeight: '1.6' }}>{text}</p>
     </div>
  </div>
);

const ContactItem = ({ label, sub }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
     <div style={{ fontWeight: '700', fontSize: '0.95rem', color: 'var(--text-main)' }}>{label}</div>
     <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary)', fontSize: '0.9rem', fontWeight: '600' }}>
        <Mail size={14} /> {sub}
     </div>
  </div>
);

export default GuideAdmin;
