import { useState } from 'react';
import { motion } from 'motion/react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Flame,
  GraduationCap,
} from 'lucide-react';
import {
  ACADEMY_MODULES,
  AcademyProgress,
  GENERATED_ASSETS,
  getTodayISO,
} from '../data/careerData';
import { ResilientImage } from './ResilientImage';

interface SkillAcademyViewProps {
  academy: AcademyProgress | null;
  onToggleLesson: (lessonId: string, xpReward: number, badgeTitle?: string) => Promise<void>;
  onSaveQuizScore: (moduleId: string, scorePct: number) => Promise<void>;
  onCompleteDailyChallenge: (moduleId: string) => Promise<void>;
}

export function SkillAcademyView({
  academy,
  onToggleLesson,
  onSaveQuizScore,
  onCompleteDailyChallenge,
}: SkillAcademyViewProps) {
  const [selectedModuleId, setSelectedModuleId] = useState(ACADEMY_MODULES[0].id);
  const [levelFilter, setLevelFilter] = useState<'All' | 'Beginner' | 'Intermediate' | 'Advanced'>('All');
  const [expandedLessonId, setExpandedLessonId] = useState<string | null>(ACADEMY_MODULES[0].lessons[0].id);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizFeedback, setQuizFeedback] = useState<string | null>(null);

  const activeModule = ACADEMY_MODULES.find((m) => m.id === selectedModuleId) || ACADEMY_MODULES[0];
  const completedLessons = academy?.completedLessonIds || [];
  const completedChallenges = academy?.completedChallengeDates || [];
  const quizScores = academy?.quizScores || {};

  const todayChallengeKey = `${getTodayISO()}-${activeModule.id}`;
  const isChallengeDone = completedChallenges.includes(todayChallengeKey);

  const filteredLessons = activeModule.lessons.filter(
    (l) => levelFilter === 'All' || l.level === levelFilter
  );

  const moduleCompletedCount = activeModule.lessons.filter((l) =>
    completedLessons.includes(l.id)
  ).length;
  const moduleQuizScore = quizScores[activeModule.id];
  const earnedCertificate =
    moduleCompletedCount === activeModule.lessons.length && (moduleQuizScore ?? 0) >= 75;

  const submitQuiz = async () => {
    let correct = 0;
    activeModule.quiz.forEach((q, idx) => {
      if (quizAnswers[`${activeModule.id}-${idx}`] === q.correctIndex) {
        correct += 1;
      }
    });
    const pct = Math.round((correct / activeModule.quiz.length) * 100);
    await onSaveQuizScore(activeModule.id, pct);
    setQuizFeedback(
      pct >= 75
        ? `Scored ${pct}%! Great mastery (+50 XP earned).`
        : `Scored ${pct}%. Review the lesson takeaways and try again anytime.`
    );
  };

  return (
    <div className="space-y-6">
      {/* Academy Hero Banner */}
      <section className="rounded-3xl border border-slate-200/80 dark:border-white/10 bg-white/80 dark:bg-[#111629]/85 backdrop-blur-md overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-6 sm:p-7 flex flex-col justify-center space-y-3">
          <div className="text-xs font-semibold text-blue-600 dark:text-blue-400">
            Skill Development Academy · 9 Career Tracks
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-display text-slate-900 dark:text-white text-balance">
            Master technical depth, communication clarity, and placement readiness.
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Completed lessons: <span className="font-mono font-bold text-slate-900 dark:text-white tabular-nums">{completedLessons.length}</span> · Certificates unlocked: <span className="font-mono font-bold text-violet-600 dark:text-violet-400 tabular-nums">{Object.values(quizScores).filter((s) => s >= 75).length}</span>
          </p>
        </div>
        <div className="lg:col-span-5 min-h-[180px] lg:h-full relative">
          <ResilientImage
            src={GENERATED_ASSETS.academyHero}
            alt="Isometric student engineering studio workspace"
            className="w-full h-full object-cover"
            fallbackTitle="Skill Development Academy"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#111629]/60 via-transparent to-transparent hidden lg:block" />
        </div>
      </section>

      {/* 9-Category Selector Tabs */}
      <section className="flex flex-wrap gap-2">
        {ACADEMY_MODULES.map((mod) => {
          const active = mod.id === activeModule.id;
          return (
            <button
              key={mod.id}
              onClick={() => {
                setSelectedModuleId(mod.id);
                setExpandedLessonId(mod.lessons[0]?.id || null);
                setQuizFeedback(null);
              }}
              className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                active
                  ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow-sm'
                  : 'bg-white dark:bg-[#111629] border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:border-violet-500/40'
              }`}
            >
              {mod.category}
            </button>
          );
        })}
      </section>

      {/* Active Track Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Lessons Path */}
        <section className="lg:col-span-7 rounded-3xl border border-slate-200/80 dark:border-white/10 bg-white/80 dark:bg-[#111629]/85 backdrop-blur-md p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold font-display text-slate-900 dark:text-white">
                {activeModule.category}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {activeModule.tagline}
              </p>
            </div>
            <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-white/[0.05] shrink-0">
              {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((lvl) => (
                <button
                  key={lvl}
                  onClick={() => setLevelFilter(lvl)}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-medium transition-colors whitespace-nowrap ${
                    levelFilter === lvl
                      ? 'bg-white dark:bg-[#181E36] text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          {/* Daily Challenge */}
          <div className="p-4 rounded-2xl border border-violet-500/30 bg-violet-500/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-violet-700 dark:text-violet-300">
                <Flame className="w-4 h-4 text-amber-500" />
                <span>Today&apos;s Daily Challenge (+45 XP)</span>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-200">
                {activeModule.dailyChallenge}
              </p>
            </div>
            <button
              onClick={() => onCompleteDailyChallenge(activeModule.id)}
              disabled={isChallengeDone}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold shrink-0 disabled:opacity-60 whitespace-nowrap"
            >
              {isChallengeDone ? 'Completed Today' : 'Complete Challenge'}
            </button>
          </div>

          {/* Lessons List */}
          <div className="space-y-3">
            {filteredLessons.map((lesson) => {
              const isDone = completedLessons.includes(lesson.id);
              const isOpen = expandedLessonId === lesson.id;
              return (
                <div
                  key={lesson.id}
                  className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-white/[0.02] overflow-hidden"
                >
                  <div className="p-4 flex items-center justify-between gap-3">
                    <button
                      onClick={() => setExpandedLessonId(isOpen ? null : lesson.id)}
                      className="flex items-center gap-3 text-left flex-1 min-w-0 min-h-[44px]"
                    >
                      <BookOpen className="w-4 h-4 text-blue-500 shrink-0" />
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                          {lesson.title}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {lesson.level} · <span className="font-mono tabular-nums">{lesson.durationMinutes}m</span> ·{' '}
                          <span className="font-mono text-violet-600 dark:text-violet-400 tabular-nums">
                            +{lesson.xp} XP
                          </span>
                        </div>
                      </div>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-slate-400 shrink-0 ml-auto" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-400 shrink-0 ml-auto" />
                      )}
                    </button>

                    <button
                      onClick={() =>
                        onToggleLesson(
                          lesson.id,
                          lesson.xp,
                          moduleCompletedCount + (isDone ? 0 : 1) >= activeModule.lessons.length
                            ? activeModule.badgeTitle
                            : undefined
                        )
                      }
                      aria-label={`Mark ${lesson.title} complete`}
                      className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl hover:bg-white/10 shrink-0"
                    >
                      {isDone ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                      ) : (
                        <Circle className="w-5 h-5 text-slate-400" />
                      )}
                    </button>
                  </div>

                  {isOpen && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="px-4 pb-4 pt-1 border-t border-slate-200/70 dark:border-white/10 space-y-3 text-xs"
                    >
                      <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                        {lesson.summary}
                      </p>
                      <ul className="space-y-1.5 list-disc pl-4 text-slate-600 dark:text-slate-300">
                        {lesson.keyTakeaways.map((pt, i) => (
                          <li key={i}>{pt}</li>
                        ))}
                      </ul>
                      <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20 text-slate-800 dark:text-slate-200">
                        <span className="font-semibold">Hands-on Drill:</span> {lesson.practicePrompt}
                      </div>
                    </motion.div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Right: Interactive Quiz & Completion Certificate */}
        <div className="lg:col-span-5 space-y-6">
          <section className="rounded-3xl border border-slate-200/80 dark:border-white/10 bg-white/80 dark:bg-[#111629]/85 backdrop-blur-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-violet-500" />
                <h2 className="text-lg font-bold font-display text-slate-900 dark:text-white">
                  Mastery Quiz
                </h2>
              </div>
              {moduleQuizScore !== undefined && (
                <span className="font-mono text-xs font-semibold text-emerald-500 tabular-nums">
                  Best: {moduleQuizScore}%
                </span>
              )}
            </div>

            <div className="space-y-4">
              {activeModule.quiz.map((q, qIdx) => (
                <div key={qIdx} className="space-y-2">
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                    {qIdx + 1}. {q.question}
                  </p>
                  <div className="space-y-1.5">
                    {q.options.map((opt, oIdx) => {
                      const chosen = quizAnswers[`${activeModule.id}-${qIdx}`] === oIdx;
                      return (
                        <button
                          key={oIdx}
                          onClick={() =>
                            setQuizAnswers((prev) => ({
                              ...prev,
                              [`${activeModule.id}-${qIdx}`]: oIdx,
                            }))
                          }
                          className={`w-full min-h-[40px] px-3 py-2 rounded-xl border text-left text-xs transition-colors ${
                            chosen
                              ? 'border-violet-500 bg-violet-500/15 text-violet-800 dark:text-violet-200 font-medium'
                              : 'border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:border-violet-500/30'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={submitQuiz}
              className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 text-white text-xs font-semibold transition-all"
            >
              Submit Quiz (+50 XP)
            </button>

            {quizFeedback && (
              <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20 text-xs text-blue-700 dark:text-blue-200">
                {quizFeedback}
              </div>
            )}
          </section>

          {/* Completion Certificate / Badge Card */}
          <section className="rounded-3xl border border-slate-200/80 dark:border-white/10 bg-white/80 dark:bg-[#111629]/85 backdrop-blur-md p-6 flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl overflow-hidden border border-slate-200 dark:border-white/10 shrink-0">
              <ResilientImage
                src={GENERATED_ASSETS.badgeEmblem}
                alt="Skill Academy Completion Emblem"
                className={`w-full h-full object-cover ${earnedCertificate ? '' : 'opacity-40 grayscale'}`}
                fallbackTitle="Certificate"
              />
            </div>
            <div className="min-w-0 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-violet-600 dark:text-violet-400">
                <Award className="w-4 h-4" />
                <span>{earnedCertificate ? 'Certificate Unlocked' : 'Track Certificate'}</span>
              </div>
              <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
                {activeModule.badgeTitle}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {earnedCertificate
                  ? 'All lessons & mastery quiz verified.'
                  : `Finish all ${activeModule.lessons.length} lessons and score 75%+ on the quiz to unlock.`}
              </p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
