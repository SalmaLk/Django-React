import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Star, Award, Target, MessageSquare, ThumbsUp, ThumbsDown,
  TrendingUp, TrendingDown, Trophy, Building2,
  ShieldCheck, Lock, Minus, ArrowUpRight, ArrowDownRight,
  CalendarDays, CheckCircle2, UserCheck, Lightbulb,
  BarChart3, Meh,
} from 'lucide-react';
import api from '../services/api';

/* ─── constants ─────────────────────────────────────────────── */
const TABS = [
  { id: 'entreprise',  label: 'Entreprise',      icon: Building2, typeKey: null          },
  { id: 'mi_parcours', label: 'Mi-parcours',      icon: Target,   typeKey: 'Mi-parcours' },
  { id: 'finale',      label: 'Finale',           icon: Trophy,   typeKey: 'Finale'      },
  { id: 'auto',        label: 'Auto-évaluation',  icon: Star,     typeKey: 'Auto'        },
];

const COMPETENCIES = [
  { key: 'qualite_travail', label: 'Qualité du travail', color: '#10b981' },
  { key: 'comportement',   label: 'Comportement Pro.',  color: '#6366f1' },
  { key: 'adaptabilite',   label: 'Adaptabilité',       color: '#06b6d4' },
  { key: 'travail_equipe', label: "Travail d'équipe",   color: '#ec4899' },
];

/* ─── atoms ─────────────────────────────────────────────────── */
const StarRow = ({ score, max = 20 }) => {
  const filled = Math.round((score / max) * 5);
  return (
    <div style={{ display: 'flex', gap: '3px' }}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} size={15}
          fill={i < filled ? 'var(--warning)' : 'none'}
          stroke={i < filled ? 'var(--warning)' : 'var(--surface-border)'}
        />
      ))}
    </div>
  );
};

const DeltaBadge = ({ delta }) => {
  if (delta === null || delta === undefined) return null;
  const pos = delta > 0, flat = delta === 0;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 3,
      padding: '2px 8px', borderRadius: 6, fontSize: '0.7rem', fontWeight: 800,
      color:           flat ? 'var(--text-muted)' : pos ? 'var(--success)' : 'var(--error)',
      backgroundColor: flat ? 'var(--surface-hover)' : pos ? 'var(--success-light)' : 'var(--error-light)',
      border: `1px solid ${flat ? 'var(--surface-border)' : pos ? 'rgba(18,183,106,.2)' : 'rgba(240,68,56,.2)'}`,
    }}>
      {flat ? <Minus size={10}/> : pos ? <ArrowUpRight size={10}/> : <ArrowDownRight size={10}/>}
      {flat ? 'Stable' : `${pos ? '+' : ''}${delta.toFixed(1)} pts`}
    </span>
  );
};

const CompetencyBar = ({ label, value, color }) => {
  const pct = Math.min(100, Math.round((value / 5) * 100));
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
        <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          {label}
        </span>
        <span style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--text-main)' }}>{value}<span style={{ opacity: 0.4, fontSize: '0.7rem' }}>/5</span></span>
      </div>
      <div style={{ height: 7, borderRadius: 99, backgroundColor: 'var(--surface-hover)', overflow: 'hidden' }}>
        <div style={{
          height: '100%', borderRadius: 99, width: `${pct}%`,
          background: `linear-gradient(90deg, ${color}cc, ${color})`,
          transition: 'width 0.8s cubic-bezier(0.4,0,0.2,1)',
        }} />
      </div>
    </div>
  );
};

const RecommendBadge = ({ value }) => {
  const cfg = {
    'Oui':       { icon: ThumbsUp,   color: 'var(--success)', bg: 'var(--success-light)', label: 'Recommandé' },
    'Non':       { icon: ThumbsDown, color: 'var(--error)',   bg: 'var(--error-light)',   label: 'Non recommandé' },
    'Peut-être': { icon: Meh,        color: 'var(--warning)', bg: 'rgba(245,158,11,.1)',  label: 'Peut-être' },
  }[value] ?? { icon: Meh, color: 'var(--text-muted)', bg: 'var(--surface-hover)', label: value ?? '—' };
  const Icon = cfg.icon;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 6,
      padding: '5px 12px', borderRadius: 99, fontSize: '0.8rem', fontWeight: 700,
      color: cfg.color, backgroundColor: cfg.bg,
    }}>
      <Icon size={14}/> {cfg.label}
    </span>
  );
};

const EmptyTab = ({ label }) => (
  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '4rem 2rem', gap: '1rem', textAlign: 'center' }}>
    <div style={{ width: 52, height: 52, borderRadius: 16, backgroundColor: 'var(--surface-hover)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
      <Lock size={22}/>
    </div>
    <div>
      <div style={{ fontWeight: 800, color: 'var(--text-main)', marginBottom: '0.3rem' }}>{label} non disponible</div>
      <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0, lineHeight: 1.6 }}>
        Cette évaluation n'a pas encore été publiée par votre tuteur.
      </p>
    </div>
  </div>
);

const EmptyState = () => (
  <div className="glass-panel" style={{ textAlign: 'center', padding: '7rem 2rem', border: '2px dashed var(--surface-border)' }}>
    <div style={{ width: 80, height: 80, borderRadius: 24, backgroundColor: 'var(--surface-hover)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.75rem' }}>
      <Award size={40} color="var(--primary)"/>
    </div>
    <h2 style={{ fontSize: '1.75rem', fontWeight: 900, color: 'var(--text-main)', marginBottom: '0.75rem' }}>
      Aucune évaluation disponible
    </h2>
    <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: 1.7, maxWidth: 480, margin: '0 auto' }}>
      Vos tuteurs n'ont pas encore publié d'évaluation. Elle apparaîtra ici une fois votre stage terminé.
    </p>
  </div>
);

/* ─── main eval content ─────────────────────────────────────── */
const EvalContent = ({ evaluation: ev, scoreDelta, isAutoEval }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

    {/* Score hero */}
    <div className="glass-panel" style={{ padding: '1.75rem 2rem', display: 'flex', gap: '2.5rem', alignItems: 'center', background: 'linear-gradient(135deg, var(--surface-card) 0%, var(--surface-hover) 100%)' }}>
      <div style={{ textAlign: 'center', flexShrink: 0 }}>
        <div style={{ fontSize: '0.62rem', fontWeight: 800, color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: '0.5rem' }}>
          Note globale
        </div>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
          <span style={{ fontSize: '4.5rem', fontWeight: 950, lineHeight: 1, color: 'var(--text-main)', letterSpacing: '-0.04em' }}>
            {ev.note_globale}
          </span>
          <span style={{ fontSize: '1.1rem', fontWeight: 700, opacity: 0.35 }}>/20</span>
        </div>
        <div style={{ marginTop: '0.5rem', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem' }}>
          <StarRow score={ev.note_globale}/>
          {scoreDelta !== null && <DeltaBadge delta={scoreDelta}/>}
        </div>
      </div>

      <div style={{ width: 1, alignSelf: 'stretch', backgroundColor: 'var(--surface-border)', flexShrink: 0 }}/>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.9rem' }}>
          <div style={{ width: 34, height: 34, borderRadius: 10, backgroundColor: isAutoEval ? 'var(--primary-light)' : 'var(--success-light)', color: isAutoEval ? 'var(--primary)' : 'var(--success)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {isAutoEval ? <UserCheck size={17}/> : <ShieldCheck size={17}/>}
          </div>
          <span style={{ fontWeight: 900, fontSize: '1rem', color: 'var(--text-main)' }}>
            {isAutoEval ? 'Bilan Personnel' : 'Évaluation Entreprise'}
          </span>
          {!isAutoEval && ev.recommanderait && <RecommendBadge value={ev.recommanderait}/>}
        </div>
        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          {isAutoEval ? (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '0.45rem 0.85rem', backgroundColor: 'var(--surface-hover)', borderRadius: 99, fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                <Lightbulb size={13} color="var(--warning)"/> Regard critique
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '0.45rem 0.85rem', backgroundColor: 'var(--surface-hover)', borderRadius: 99, fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                <TrendingUp size={13} color="var(--primary)"/> Axe de progression
              </div>
            </>
          ) : (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '0.45rem 0.85rem', backgroundColor: 'var(--primary-light)', borderRadius: 99, fontSize: '0.78rem', fontWeight: 600, color: 'var(--primary)' }}>
                <Building2 size={13}/> {ev.entreprise_nom}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '0.45rem 0.85rem', backgroundColor: 'var(--surface-hover)', borderRadius: 99, fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                <CheckCircle2 size={13} color="var(--success)"/> Certification validée
              </div>
            </>
          )}
        </div>
      </div>
    </div>

    {/* Competencies */}
    <div className="glass-panel" style={{ padding: '1.5rem 2rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.25rem' }}>
        <BarChart3 size={16} color="var(--primary)"/>
        <span style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Compétences évaluées</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.1rem 2.5rem' }}>
        {COMPETENCIES.map(({ key, label, color }) => (
          <CompetencyBar key={key} label={label} value={ev[key] ?? 0} color={color}/>
        ))}
      </div>
    </div>

    {/* Comments + cert */}
    <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '1.25rem', alignItems: 'start' }}>
      <div className="glass-panel" style={{ padding: '1.5rem 1.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1rem' }}>
          <MessageSquare size={16} color="var(--primary)"/>
          <span style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
            {isAutoEval ? 'Réflexion personnelle' : 'Synthèse du tuteur'}
          </span>
        </div>
        <p style={{ margin: 0, fontSize: '0.92rem', lineHeight: 1.8, color: 'var(--text-main)', fontStyle: 'italic', fontWeight: 500, borderLeft: '3px solid var(--primary-light)', paddingLeft: '1rem', wordBreak: 'break-word' }}>
          {ev.commentaires || (isAutoEval ? 'Aucune réflexion personnelle ajoutée.' : 'Aucun commentaire pour cette évaluation.')}
        </p>
      </div>

      <div className="glass-panel" style={{ padding: '1.25rem 1.5rem', minWidth: 180, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem', textAlign: 'center' }}>
        <div style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: 'var(--primary-light)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {isAutoEval ? <UserCheck size={22}/> : <Trophy size={22}/>}
        </div>
        <div style={{ fontSize: '0.82rem', fontWeight: 800, color: 'var(--text-main)' }}>
          {isAutoEval ? 'Auto-Évaluation' : 'Certification'}
        </div>
        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>
          {isAutoEval ? "Remplie par l'étudiant" : `Signé par ${ev.entreprise_nom}`}
        </div>
        <div style={{ padding: '0.35rem 0.7rem', border: '1px solid var(--surface-border)', borderRadius: 8, fontSize: '0.65rem', fontWeight: 700, color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          {isAutoEval ? `AE-${ev.id_evaluation}` : `EV-${ev.id_evaluation}`}
        </div>
      </div>
    </div>
  </div>
);

/* ─── page ───────────────────────────────────────────────────── */
const Evaluations = () => {
  const [activeEvalId, setActiveEvalId] = useState(null);
  const [activeTab, setActiveTab]       = useState('entreprise');

  const { data: evalsData, isLoading } = useQuery({
    queryKey: ['my-evaluations'],
    queryFn: () => api.get('evaluations/').then(r => r.data),
  });

  const { data: autoData } = useQuery({
    queryKey: ['my-auto-evaluations'],
    queryFn: () => api.get('evaluations/auto/').then(r => r.data),
  });

  const evals = useMemo(
    () => (Array.isArray(evalsData) ? evalsData : (evalsData?.results ?? [])),
    [evalsData],
  );
  const autoEvals = useMemo(
    () => (Array.isArray(autoData) ? autoData : (autoData?.results ?? [])),
    [autoData],
  );

  const activeEval = useMemo(
    () => (activeEvalId ? evals.find(e => e.id_evaluation === activeEvalId) : evals[0]) ?? null,
    [evals, activeEvalId],
  );

  const activeIndex = evals.findIndex(e => e.id_evaluation === activeEval?.id_evaluation);
  const prevEval    = activeIndex > 0 ? evals[activeIndex - 1] : null;
  const scoreDelta  = prevEval != null ? activeEval.note_globale - prevEval.note_globale : null;

  const tabEval = useMemo(() => {
    const tab = TABS.find(t => t.id === activeTab);
    if (!tab?.typeKey) return activeEval;
    if (activeTab === 'auto')
      return autoEvals.find(e => e.entreprise_nom === activeEval?.entreprise_nom) ?? null;
    return evals.find(
      e => e.entreprise_nom === activeEval?.entreprise_nom && e.type_evaluation === tab.typeKey
    ) ?? null;
  }, [activeTab, activeEval, evals, autoEvals]);

  if (isLoading) return (
    <div style={{ padding: '8rem 0', textAlign: 'center', color: 'var(--primary)', fontWeight: 600 }}>
      Chargement…
    </div>
  );

  if (evals.length === 0) return (
    <div className="animate-fade-in" style={{ maxWidth: 1400, margin: '0 auto' }}>
      <EmptyState/>
    </div>
  );

  return (
    <div className="animate-fade-in" style={{ maxWidth: 1400, margin: '0 auto' }}>

      {/* Page header */}
      <div style={{ marginBottom: '2.5rem' }}>
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
          color: 'var(--primary)', fontWeight: 700, textTransform: 'uppercase',
          fontSize: '0.68rem', letterSpacing: '0.15em', marginBottom: '0.75rem',
          padding: '0.3rem 0.75rem', backgroundColor: 'var(--primary-light)',
          borderRadius: 6, border: '1px solid rgba(99,102,241,.2)',
        }}>
          <BarChart3 size={12}/> Rapport de Compétences
        </div>
        <h1 style={{ fontSize: 'clamp(2rem,4vw,2.75rem)', fontWeight: 900, color: 'var(--text-main)', letterSpacing: '-0.03em', margin: 0, lineHeight: 1.1 }}>
          Mes <span className="gradient-text">Évaluations</span>
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1rem', marginTop: '0.6rem' }}>
          Analysez votre progression professionnelle et les retours de vos tuteurs.
        </p>
      </div>

      <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'flex-start' }}>

        {/* Sidebar */}
        <aside style={{ flexShrink: 0, width: 240, display: 'flex', flexDirection: 'column', gap: '0.35rem', position: 'sticky', top: '2rem' }}>
          <div style={{ fontSize: '0.6rem', fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text-muted)', padding: '0 0.5rem', marginBottom: '0.35rem', opacity: 0.6 }}>
            Mes stages
          </div>

          {evals.map((ev, idx) => {
            const isActive = ev.id_evaluation === activeEval?.id_evaluation;
            const dateStr = ev.date_evaluation
              ? new Date(ev.date_evaluation).toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' })
              : null;
            const stars = Math.round((ev.note_globale / 20) * 5);

            return (
              <button
                key={ev.id_evaluation}
                onClick={() => { setActiveEvalId(ev.id_evaluation); setActiveTab('entreprise'); }}
                style={{
                  display: 'flex', flexDirection: 'column', gap: '0.5rem',
                  padding: '0.9rem',
                  borderRadius: 14,
                  border: `1px solid ${isActive ? 'rgba(99,102,241,.3)' : 'var(--surface-border)'}`,
                  borderLeft: `3px solid ${isActive ? 'var(--primary)' : 'transparent'}`,
                  backgroundColor: isActive ? 'var(--primary-light)' : 'var(--surface-card)',
                  cursor: 'pointer', textAlign: 'left', width: '100%',
                  transition: 'all .18s cubic-bezier(.4,0,.2,1)',
                  boxShadow: isActive ? '0 4px 14px rgba(99,102,241,.12)' : 'var(--shadow-sm)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', minWidth: 0 }}>
                  <div style={{ flexShrink: 0, width: 28, height: 28, borderRadius: 8, backgroundColor: isActive ? 'rgba(99,102,241,.15)' : 'var(--surface-hover)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: isActive ? 'var(--primary)' : 'var(--text-muted)' }}>
                    <Building2 size={13}/>
                  </div>
                  <span style={{ fontSize: '0.83rem', fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: isActive ? 'var(--primary)' : 'var(--text-main)' }}>
                    {ev.entreprise_nom || `Stage #${idx + 1}`}
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingLeft: 36 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} size={11}
                        fill={i < stars ? 'var(--warning)' : 'none'}
                        stroke={i < stars ? 'var(--warning)' : 'var(--surface-border)'}
                      />
                    ))}
                  </div>
                  <span style={{ fontSize: '0.78rem', fontWeight: 800, color: isActive ? 'var(--primary)' : 'var(--text-muted)', backgroundColor: isActive ? 'rgba(99,102,241,.12)' : 'var(--surface-hover)', padding: '2px 8px', borderRadius: 99 }}>
                    {ev.note_globale}/20
                  </span>
                </div>

                {dateStr && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', paddingLeft: 36, color: 'var(--text-muted)', fontSize: '0.68rem' }}>
                    <CalendarDays size={10}/> {dateStr}
                  </div>
                )}
              </button>
            );
          })}

          {evals.length >= 2 && (
            <div style={{ marginTop: '0.5rem', padding: '1rem', backgroundColor: 'var(--surface-hover)', borderRadius: 12, border: '1px solid var(--surface-border)' }}>
              <div style={{ fontSize: '0.6rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)', marginBottom: '0.65rem' }}>
                Progression
              </div>
              {evals.map((ev, idx) => {
                if (idx === 0) return null;
                const delta = ev.note_globale - evals[idx - 1].note_globale;
                return (
                  <div key={ev.id_evaluation} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.72rem', marginBottom: '0.4rem' }}>
                    <span style={{ color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1, marginRight: '0.4rem' }}>
                      {ev.entreprise_nom}
                    </span>
                    <DeltaBadge delta={delta}/>
                  </div>
                );
              })}
            </div>
          )}
        </aside>

        {/* Right content */}
        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

          {prevEval && (
            <div style={{
              display: 'flex', alignItems: 'center', gap: '0.65rem',
              padding: '0.7rem 1rem',
              backgroundColor: scoreDelta >= 0 ? 'var(--success-light)' : 'var(--error-light)',
              border: `1px solid ${scoreDelta >= 0 ? 'rgba(18,183,106,.2)' : 'rgba(240,68,56,.2)'}`,
              borderRadius: 10, fontSize: '0.84rem', fontWeight: 600,
              color: scoreDelta >= 0 ? 'var(--success)' : 'var(--error)',
            }}>
              {scoreDelta >= 0 ? <TrendingUp size={16}/> : <TrendingDown size={16}/>}
              {scoreDelta > 0
                ? `+${scoreDelta.toFixed(1)} pts de progression par rapport à "${prevEval.entreprise_nom}"`
                : scoreDelta < 0
                ? `${scoreDelta.toFixed(1)} pts par rapport à "${prevEval.entreprise_nom}"`
                : `Score stable par rapport à "${prevEval.entreprise_nom}"`}
            </div>
          )}

          <div className="glass-panel" style={{ padding: '1.5rem', overflow: 'hidden' }}>

            {/* Tab bar */}
            <div style={{ display: 'flex', gap: '0.2rem', padding: '0.25rem', backgroundColor: 'var(--surface-hover)', borderRadius: 10, marginBottom: '1.5rem' }}>
              {TABS.map(tab => {
                const active = activeTab === tab.id;
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    style={{
                      flex: 1, minWidth: 0,
                      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem',
                      padding: '0.5rem 0.4rem', borderRadius: 8, border: 'none',
                      backgroundColor: active ? 'var(--surface-card)' : 'transparent',
                      color: active ? 'var(--primary)' : 'var(--text-muted)',
                      fontWeight: active ? 700 : 500, fontSize: '0.8rem',
                      cursor: 'pointer', transition: 'all .15s',
                      boxShadow: active ? 'var(--shadow-sm)' : 'none',
                      whiteSpace: 'nowrap', overflow: 'hidden',
                    }}
                  >
                    <Icon size={13} style={{ flexShrink: 0 }}/>
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{tab.label}</span>
                    {active && <CheckCircle2 size={12} style={{ flexShrink: 0, opacity: 0.65 }}/>}
                  </button>
                );
              })}
            </div>

            {tabEval
              ? <EvalContent evaluation={tabEval} scoreDelta={activeTab === 'entreprise' ? scoreDelta : null} isAutoEval={activeTab === 'auto'}/>
              : <EmptyTab label={TABS.find(t => t.id === activeTab)?.label ?? activeTab}/>
            }
          </div>
        </div>
      </div>
    </div>
  );
};

export default Evaluations;
