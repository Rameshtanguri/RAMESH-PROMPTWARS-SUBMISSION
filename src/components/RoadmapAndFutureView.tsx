import { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  Compass,
  Save,
  Sparkles,
} from 'lucide-react';
import {
  CAREER_ROADMAP_STAGES,
  GENERATED_ASSETS,
  RoadmapProgress,
  UserPublicProfile,
} from '../data/careerData';
import { ResilientImage } from './ResilientImage';

interface RoadmapViewProps {
  roadmap: RoadmapProgress | null;
  onToggleStep: (stepId: string, stageId: string, xp: number) => Promise<void>;
  onBack: () => void;
}

export function CareerRoadmapView({ roadmap, onToggleStep, onBack }: RoadmapViewProps) {
  const completedSteps = roadmap?.completedSteps || [];
  const totalMilestones = CAREER_ROADMAP_STAGES.reduce((acc, s) => acc + s.milestones.length, 0);
  const pct = Math.round((completedSteps.length / totalMilestones) * 100);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <button
          onClick={onBack}
          className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111629] text-xs font-semibold inline-flex items-center gap-2 self-start"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </button>
        <div className="font-mono text-xs font-semibold text-violet-600 dark:text-violet-400 tabular-nums">
          Overall Journey: {completedSteps.length}/{totalMilestones} milestones ({pct}%)
        </div>
      </div>

      <section className="rounded-3xl border border-slate-200/80 dark:border-white/10 bg-white/80 dark:bg-[#111629]/85 backdrop-blur-md p-6 space-y-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-blue-600 dark:text-blue-400">
          <Compass className="w-4 h-4" />
          <span>8-Stage Career Journey</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold font-display text-slate-900 dark:text-white">
          Your Step-by-Step Career Roadmap
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Discover Yourself → Choose Your Career → Learn Skills → Build Projects → Create Resume → Practice Interviews → Apply for Internships → Become Career Ready
        </p>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {CAREER_ROADMAP_STAGES.map((stage) => {
          const stageDone = stage.milestones.filter((m) => completedSteps.includes(m.id)).length;
          const stagePct = Math.round((stageDone / stage.milestones.length) * 100);

          return (
            <motion.div
              key={stage.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-3xl border border-slate-200/80 dark:border-white/10 bg-white/80 dark:bg-[#111629]/85 backdrop-blur-md p-6 space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-xs font-mono font-semibold text-violet-600 dark:text-violet-400">
                    0{stage.order}. Stage
                  </div>
                  <h2 className="text-lg font-bold font-display text-slate-900 dark:text-white">
                    {stage.title}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {stage.subtitle}
                  </p>
                </div>
                <span className="font-mono text-xs font-bold text-blue-600 dark:text-blue-400 tabular-nums shrink-0">
                  {stagePct}%
                </span>
              </div>

              <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-violet-500 to-blue-500 transition-all duration-500"
                  style={{ width: `${stagePct}%` }}
                />
              </div>

              <div className="space-y-2">
                {stage.milestones.map((m) => {
                  const done = completedSteps.includes(m.id);
                  return (
                    <button
                      key={m.id}
                      onClick={() => onToggleStep(m.id, stage.id, m.xp)}
                      className="w-full min-h-[44px] px-3 py-2.5 rounded-xl border border-slate-200/70 dark:border-white/10 hover:border-violet-500/40 flex items-center justify-between gap-3 text-left transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        {done ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                        ) : (
                          <Circle className="w-4 h-4 text-slate-400 shrink-0" />
                        )}
                        <span
                          className={`text-xs font-medium ${
                            done
                              ? 'line-through text-slate-400 dark:text-slate-500'
                              : 'text-slate-800 dark:text-slate-100'
                          }`}
                        >
                          {m.label}
                        </span>
                      </div>
                      <span className="font-mono text-[11px] text-violet-600 dark:text-violet-400 tabular-nums shrink-0">
                        +{m.xp} XP
                      </span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

interface FutureSelfViewProps {
  profile: UserPublicProfile;
  dailyGoalMinutes: number;
  onSaveVision: (vision: string) => Promise<void>;
  onBack: () => void;
}

export function FutureSelfView({
  profile,
  dailyGoalMinutes,
  onSaveVision,
  onBack,
}: FutureSelfViewProps) {
  const [vision, setVision] = useState(
    profile.futureSelfVision ||
      'In 6 months, I am executing daily with zero excuses, shipping real projects, and ready for top internship interviews.'
  );
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  // 180-day compounding projection
  const projectedHours6Mo = Math.round((dailyGoalMinutes * 180) / 60);
  const projectedXp6Mo = (profile.xp || 0) + dailyGoalMinutes * 2 * 180;
  const projectedLevel6Mo = Math.max(1, Math.floor(projectedXp6Mo / 250) + 1);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedNotice(false);
    try {
      await onSaveVision(vision.slice(0, 600));
      setSavedNotice(true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <button
        onClick={onBack}
        className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111629] text-xs font-semibold inline-flex items-center gap-2"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Dashboard</span>
      </button>

      {/* Hero Vision Banner */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="relative rounded-3xl overflow-hidden border border-slate-200 dark:border-white/10 min-h-[320px] flex items-end"
      >
        <ResilientImage
          src={GENERATED_ASSETS.futureSelfVision}
          alt="Meet Your Future Self 6-month twilight skyline"
          className="absolute inset-0 w-full h-full object-cover"
          fallbackTitle="Meet Your Future Self"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-black/20" />
        <div className="relative z-10 p-6 sm:p-10 max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-blue-300">
            <Sparkles className="w-4 h-4" />
            <span>Meet Your Future Self · 180-Day Compounding</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold font-display text-white leading-tight text-balance">
            &ldquo;Imagine where you could be 6 months from today if you never stopped improving.&rdquo;
          </h1>
          <p className="text-sm text-slate-200">
            At {dailyGoalMinutes} focused minutes per day, your future self {profile.displayName.split(' ')[0]} will look back with pride.
          </p>
        </div>
      </motion.section>

      {/* 6-Month Compounding Metrics */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="rounded-3xl border border-slate-200/80 dark:border-white/10 bg-white/80 dark:bg-[#111629]/85 p-6">
          <div className="text-xs text-slate-500 dark:text-slate-400">Projected Deep Work (180 Days)</div>
          <div className="font-mono text-3xl font-extrabold text-violet-600 dark:text-violet-400 tabular-nums mt-2">
            {projectedHours6Mo} hrs
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Based on {dailyGoalMinutes} min daily commitment
          </div>
        </div>
        <div className="rounded-3xl border border-slate-200/80 dark:border-white/10 bg-white/80 dark:bg-[#111629]/85 p-6">
          <div className="text-xs text-slate-500 dark:text-slate-400">Projected CareerOS Rank</div>
          <div className="font-mono text-3xl font-extrabold text-blue-600 dark:text-blue-400 tabular-nums mt-2">
            Level {projectedLevel6Mo}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {projectedXp6Mo.toLocaleString()} cumulative XP
          </div>
        </div>
        <div className="rounded-3xl border border-slate-200/80 dark:border-white/10 bg-white/80 dark:bg-[#111629]/85 p-6">
          <div className="text-xs text-slate-500 dark:text-slate-400">Target Role Readiness</div>
          <div className="text-xl font-extrabold font-display text-emerald-600 dark:text-emerald-400 mt-2">
            {profile.targetRole || 'Career Ready'}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            3+ flagship projects + ATS resume + mock drills
          </div>
        </div>
      </section>

      {/* Future Self Commitment Letter */}
      <section className="rounded-3xl border border-slate-200/80 dark:border-white/10 bg-white/80 dark:bg-[#111629]/85 p-6 space-y-4">
        <div>
          <h2 className="text-lg font-bold font-display text-slate-900 dark:text-white">
            Your 6-Month Future Self Commitment
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Write a clear promise to the person you are becoming. Saved directly to your cloud profile.
          </p>
        </div>

        <form onSubmit={handleSave} className="space-y-3">
          <textarea
            rows={4}
            maxLength={600}
            value={vision}
            onChange={(e) => setVision(e.target.value)}
            className="w-full p-4 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.04] text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
          />
          <div className="flex items-center justify-between gap-3">
            <span className="font-mono text-xs text-slate-400 tabular-nums">
              {vision.length}/600
            </span>
            <button
              type="submit"
              disabled={saving}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 text-white text-xs font-semibold inline-flex items-center gap-2 disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Saving...' : 'Lock In Commitment'}</span>
            </button>
          </div>
          {savedNotice && (
            <div className="text-xs text-emerald-500 font-medium">
              Future Self commitment saved.
            </div>
          )}
        </form>
      </section>
    </div>
  );
}
