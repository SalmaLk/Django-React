import { useState } from 'react';
import {
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Mail,
  BookOpen,
  Shield,
  Users,
  Briefcase,
  FileText,
  GraduationCap,
  MessageSquare,
  ShieldAlert,
  Zap,
  Info
} from 'lucide-react';

const FAQ_ITEMS = [
  {
    q: 'Comment postuler à un stage ?',
    a: 'Parcourez les offres disponibles dans la section "Recherche d\'Offres", ouvrez l\'offre de votre choix et cliquez sur "Postuler". Votre CV doit être téléversé sur votre profil avant de pouvoir postuler.',
  },
  {
    q: 'Où puis-je suivre l\'état de mes candidatures ?',
    a: 'Rendez-vous dans "Suivi Candidatures" dans la barre latérale. Chaque candidature affiche son statut actuel : En attente, Acceptée ou Refusée.',
  },
  {
    q: 'Que se passe-t-il après l\'acceptation de ma candidature ?',
    a: 'L\'entreprise accepte votre candidature, puis le Département valide et télécharge une convention signée. Une fois la convention validée, votre stage est officiellement actif.',
  },
  {
    q: 'Comment soumettre mon rapport de stage ?',
    a: 'Naviguez vers "Mon Stage" et utilisez la section de soumission de rapport pour téléverser votre rapport PDF. La date limite est fixée par votre Département.',
  },
  {
    q: 'Comment réinitialiser mon mot de passe ?',
    a: 'Cliquez sur "Mot de passe oublié ?" sur la page de connexion. Un code de réinitialisation sera envoyé à votre adresse courriel enregistrée.',
  },
  {
    q: 'Comment sont signalées les absences ?',
    a: 'Votre tuteur en entreprise signale les absences directement sur la plateforme. Vous pouvez justifier vos absences en téléversant un document dans la section "Absences".',
  },
  {
    q: 'Où puis-je consulter mon évaluation de stage ?',
    a: 'Une fois votre stage terminé et que votre tuteur a soumis son évaluation, elle apparaîtra sous "Mes Évaluations" avec les scores par critères et les commentaires.',
  },
];

const WORKFLOW_STEPS = [
  { icon: Briefcase, color: 'primary', label: 'Offre & Postulation', desc: 'L\'entreprise publie une offre. L\'étudiant postule avec son CV.' },
  { icon: Users, color: 'accent', label: 'Sélection', desc: 'L\'entreprise examine les CV et accepte ou refuse la candidature.' },
  { icon: FileText, color: 'success', label: 'Convention', desc: 'Le Département valide et génère la convention de stage signée.' },
  { icon: GraduationCap, color: 'warning', label: 'Déroulement', desc: 'Le stage commence. Les absences sont suivies en temps réel.' },
  { icon: BookOpen, color: 'primary', label: 'Rapport', desc: 'L\'étudiant soumet son rapport de stage final au format PDF.' },
  { icon: Shield, color: 'success', label: 'Évaluation', desc: 'Le tuteur soumet l\'évaluation finale. Les notes sont archivées.' },
];

const FaqItem = ({ question, answer }) => {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ borderBottom: '1px solid var(--surface-border)' }}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        style={{
          width: '100%', background: 'none', border: 'none', boxShadow: 'none',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '2rem 0', textAlign: 'left', cursor: 'pointer',
          color: 'var(--text-main)', fontWeight: '800', fontSize: '1.1rem',
          gap: '1rem', transition: 'all 0.2s ease'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
           <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: open ? 'var(--primary)' : 'var(--surface-border)' }} />
           {question}
        </div>
        <div style={{ padding: '0.4rem', borderRadius: '50%', backgroundColor: open ? 'var(--primary-light)' : 'var(--surface-hover)', color: open ? 'var(--primary)' : 'var(--text-muted)' }}>
           {open ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
        </div>
      </button>
      {open && (
        <div className="animate-fade-in" style={{ paddingBottom: '2.5rem', paddingLeft: '2.5rem', paddingRight: '2rem', fontSize: '1.05rem', lineHeight: 1.8, color: 'var(--text-muted)', fontWeight: '500' }}>
          {answer}
        </div>
      )}
    </div>
  );
};

const Help = () => (
  <div className="animate-fade-in" style={{ maxWidth: '1400px', margin: '0 auto' }}>
    <div style={{ marginBottom: '4rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', color: 'var(--primary)', fontWeight: '700', textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.15em', marginBottom: '1rem' }}>
        <HelpCircle size={14} /> Centre de Ressources
      </div>
      <h1 style={{ fontSize: '3rem', fontWeight: '900', color: 'var(--text-main)', letterSpacing: '-0.02em', margin: 0 }}>
        Aide & <span className="gradient-text">Conditions</span>
      </h1>
      <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', marginTop: '1rem' }}>Tout ce dont vous avez besoin pour naviguer sur la plateforme internHub.</p>
    </div>

    <div style={{ display: 'flex', flexDirection: 'column', gap: '3rem' }}>

      {/* Workflow */}
      <section className="glass-panel" style={{ padding: '4rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', marginBottom: '3.5rem', paddingBottom: '2rem', borderBottom: '1px solid var(--surface-border)' }}>
          <div style={{ padding: '0.75rem', backgroundColor: 'var(--primary-light)', borderRadius: '16px', color: 'var(--primary)', border: '1px solid var(--primary)33' }}>
            <Zap size={26} />
          </div>
          <div>
            <h3 style={{ margin: 0, fontSize: '1.8rem', fontWeight: '900' }}>Fonctionnement de internHub</h3>
            <p style={{ margin: '0.2rem 0 0 0', color: 'var(--text-muted)', fontWeight: '600' }}>Le cycle de vie d'un stage en 6 étapes clés.</p>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))', gap: '2rem' }}>
          {WORKFLOW_STEPS.map((step, i) => (
            <div key={step.label} className="glass-panel" style={{
              display: 'flex', flexDirection: 'column', gap: '1.25rem',
              padding: '2rem', backgroundColor: 'var(--surface-hover)',
              border: '1px solid var(--surface-border)',
              transition: 'transform 0.2s ease'
            }} onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'} onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{
                  width: '36px', height: '36px', borderRadius: '12px', flexShrink: 0,
                  backgroundColor: `var(--${step.color})`, color: 'white',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '1rem', fontWeight: '950', boxShadow: `0 5px 15px var(--${step.color})33`
                }}>
                  {i + 1}
                </div>
                <span style={{ fontWeight: '900', fontSize: '1.1rem', color: 'var(--text-main)' }}>{step.label}</span>
              </div>
              <p style={{ fontSize: '0.95rem', lineHeight: 1.7, color: 'var(--text-muted)', fontWeight: '500', margin: 0 }}>{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="glass-panel" style={{ padding: '4rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', marginBottom: '3rem' }}>
          <div style={{ padding: '0.75rem', backgroundColor: 'var(--accent-light)', borderRadius: '16px', color: 'var(--accent)', border: '1px solid var(--accent)33' }}>
            <MessageSquare size={26} />
          </div>
          <div>
            <h3 style={{ margin: 0, fontSize: '1.8rem', fontWeight: '900' }}>Questions Fréquentes</h3>
            <p style={{ margin: '0.2rem 0 0 0', color: 'var(--text-muted)', fontWeight: '600' }}>Réponses rapides aux interrogations les plus courantes.</p>
          </div>
        </div>

        <div style={{ borderTop: '1px solid var(--surface-border)' }}>
          {FAQ_ITEMS.map((item) => (
            <FaqItem key={item.q} question={item.q} answer={item.a} />
          ))}
        </div>
      </section>

      {/* Terms of Use */}
      <section className="glass-panel" style={{ padding: '4rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', marginBottom: '3rem', paddingBottom: '2rem', borderBottom: '1px solid var(--surface-border)' }}>
          <div style={{ padding: '0.75rem', backgroundColor: 'var(--success-light)', borderRadius: '16px', color: 'var(--success)', border: '1px solid var(--success)33' }}>
            <Shield size={26} />
          </div>
          <div>
            <h3 style={{ margin: 0, fontSize: '1.8rem', fontWeight: '900' }}>Conditions Générales d'Utilisation</h3>
            <p style={{ margin: '0.2rem 0 0 0', color: 'var(--text-muted)', fontWeight: '600' }}>Applicables à tous les acteurs de la plateforme.</p>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(400px, 1fr))', gap: '3rem' }}>
          {[
            {
              title: 'Responsabilité du Compte',
              body: 'Vous êtes responsable de la confidentialité de vos identifiants. Toute activité réalisée sous votre compte engage votre responsabilité.',
              icon: ShieldAlert
            },
            {
              title: 'Usage Acceptable',
              body: "La plateforme est réservée exclusivement à la gestion académique des stages. Toute utilisation frauduleuse pourra entraîner la suspension du compte.",
              icon: Info
            },
            {
              title: 'Données & Confidentialité',
              body: 'Vos données personnelles sont stockées de manière sécurisée et utilisées uniquement pour la coordination entre vous, les entreprises et le Département.',
              icon: Shield
            },
            {
              title: 'Authenticité des Documents',
              body: 'Tous les documents téléversés (CV, rapports, justificatifs) doivent être authentiques. Toute falsification constitue un manquement académique grave.',
              icon: FileText
            }
          ].map(({ title, body, icon: Icon }) => (
            <div key={title}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                 <Icon size={20} color="var(--primary)" />
                 <h4 style={{ margin: 0, color: 'var(--text-main)', fontSize: '1.1rem', fontWeight: '900' }}>{title}</h4>
              </div>
              <p style={{ fontSize: '0.95rem', lineHeight: 1.8, color: 'var(--text-muted)', fontWeight: '500', margin: 0 }}>{body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Contact Support */}
      <section className="glass-panel" style={{ padding: '4rem', display: 'flex', alignItems: 'center', gap: '3rem', flexWrap: 'wrap', background: 'linear-gradient(135deg, var(--surface-card) 0%, var(--primary-light) 100%)', border: '1px solid var(--primary)33' }}>
        <div style={{ width: '80px', height: '80px', backgroundColor: 'white', borderRadius: '24px', color: 'var(--primary)', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 25px rgba(0,0,0,0.05)' }}>
          <Mail size={40} />
        </div>
        <div style={{ flex: 1, minWidth: '300px' }}>
          <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.8rem', fontWeight: '950' }}>Besoin d'assistance ?</h3>
          <p style={{ margin: 0, fontSize: '1.1rem', color: 'var(--text-muted)', fontWeight: '600' }}>Contactez l'administration de votre département ou notre équipe technique directement.</p>
        </div>
        <a
          href="mailto:support@stageflow.dz"
          style={{
            display: 'inline-flex', alignItems: 'center', gap: '0.75rem',
            padding: '1.25rem 2.5rem', borderRadius: '16px',
            backgroundColor: 'var(--primary)', color: 'white',
            fontWeight: '900', fontSize: '1.05rem', textDecoration: 'none',
            transition: 'all 0.3s ease', flexShrink: 0, boxShadow: '0 10px 30px var(--primary-glow)'
          }}
          onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-3px)'}
          onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
        >
          <Mail size={20} />
          Contacter le Support
        </a>
      </section>

    </div>
  </div>
);

export default Help;
