import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  Circle,
  Flame,
  Plus,
  RefreshCw,
  Sparkles,
  Timer,
  Trash2,
  Trophy,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  CAREER_ROADMAP_STAGES,
  CareerTask,
  DAILY_QUOTES,
  getPast7Days,
  getTodayISO,
  RoadmapProgress,
  StudySessionLog,
  TaskCategory,
  TaskPriority,
  UserPublicProfile,
  xpIntoCurrentLevel,
} from '../data/careerData';
import { ProgressRing } from './ProgressRing';

interface HomeDashboardProps {
  profile: UserPublicProfile;
  tasks: CareerTask[];
  studyLogs: StudySessionLog[];
  roadmap: RoadmapProgress | null;
  dailyGoalMinutes: number;
  onToggleTask: (task: CareerTask) => void;
  onAddTask: (input: {
    title: string;
    category: TaskCategory;
    scheduledTime: string;
    dueDate: string;
    durationMinutes: number;
    priority: TaskPriority;
  }) => Promise<void>;
  onDeleteTask: (taskId: string) => void;
  onLogStudy: (subject: string, minutes: number) => Promise<void>;
  onNavigate: (tab: 'home' | 'mentor' | 'learn' | 'discipline' | 'profile') => void;
  onOpenOverlay: (view: 'roadmap' | 'future-self') => void;
}

interface MotivationInsight {
  encouragement: string;
  nextAction: string;
  weeklyOutlook: string;
}

export function HomeDashboard({
  profile,
  tasks,
  studyLogs,
  roadmap,
  dailyGoalMinutes,
  onToggleTask,
  onAddTask,
  onDeleteTask,
  onLogStudy,
  onNavigate,
  onOpenOverlay,
}: HomeDashboardProps) {
  const [now, setNow] = useState(() => new Date());
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskTime, setNewTaskTime] = useState('18:00');
  const [newTaskCategory, setNewTaskCategory] = useState<TaskCategory>('study');
  const [newTaskPriority, setNewTaskPriority] = useState<TaskPriority>('medium');
  const [addingTask, setAddingTask] = useState(false);

  const [quickStudyMins, setQuickStudyMins] = useState(25);
  const [quickStudySubject, setQuickStudySubject] = useState('DSA & Problem Solving');
  const [loggingStudy, setLoggingStudy] = useState(false);

  const [aiMotivation, setAiMotivation] = useState<MotivationInsight | null>(null);
  const [loadingMotivation, setLoadingMotivation] = useState(false);
  const [motivationError, setMotivationError] = useState<string | null>(null);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const todayISO = getTodayISO();
  const todaysTasks = useMemo(
    () => tasks.filter((t) => t.dueDate === todayISO),
    [tasks, todayISO]
  );
  const completedTodayCount = todaysTasks.filter((t) => t.completed).length;
  const dailyGoalsPct =
    todaysTasks.length > 0 ? Math.round((completedTodayCount / todaysTasks.length) * 100) : 0;

  const studyMinutesToday = useMemo(
    () => studyLogs.filter((l) => l.date === todayISO).reduce((sum, l) => sum + l.minutes, 0),
    [studyLogs, todayISO]
  );
  const studyPct = Math.min(100, Math.round((studyMinutesToday / Math.max(30, dailyGoalMinutes)) * 100));

  const totalMilestones = CAREER_ROADMAP_STAGES.reduce((acc, s) => acc + s.milestones.length, 0);
  const completedMilestones = roadmap?.completedSteps?.length ?? 0;
  const careerPct = Math.round((completedMilestones / totalMilestones) * 100);

  const productivityScore = Math.round(
    dailyGoalsPct * 0.45 + (profile.punctualityScore ?? 85) * 0.35 + studyPct * 0.2
  );

  const upcomingDeadlines = useMemo(
    () => tasks.filter((t) => !t.completed).slice(0, 5),
    [tasks]
  );

  const missedCount = useMemo(
    () => tasks.filter((t) => !t.completed && t.dueDate < todayISO).length,
    [tasks, todayISO]
  );

  const quoteIndex = now.getDate() % DAILY_QUOTES.length;
  const dailyQuote = DAILY_QUOTES[quoteIndex];

  const weeklyChartData = useMemo(() => {
    const days = getPast7Days();
    return days.map((d) => {
      const mins = studyLogs
        .filter((l) => l.date === d.date)
        .reduce((acc, l) => acc + l.minutes, 0);
      return { day: d.label, minutes: mins };
    });
  }, [studyLogs]);

  const levelInfo = xpIntoCurrentLevel(profile.xp || 0);

  const fetchMotivation = async () => {
    setLoadingMotivation(true);
    setMotivationError(null);
    try {
      const res = await fetch('/api/motivation/daily', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          displayName: profile.displayName,
          streak: profile.streak,
          punctualityScore: profile.punctualityScore,
          completedToday: completedTodayCount,
          totalToday: todaysTasks.length,
          studyMinutesToday,
          missedTasks: missedCount,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not load AI motivation.');
      setAiMotivation(data);
    } catch (err) {
      setMotivationError(err instanceof Error ? err.message : 'Unable to reach Motivation Engine.');
    } finally {
      setLoadingMotivation(false);
    }
  };

  const handleQuickAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    setAddingTask(true);
    try {
      await onAddTask({
        title: newTaskTitle,
        category: newTaskCategory,
        scheduledTime: newTaskTime,
        dueDate: todayISO,
        durationMinutes: 40,
        priority: newTaskPriority,
      });
      setNewTaskTitle('');
    } finally {
      setAddingTask(false);
    }
  };

  const handleLogStudy = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoggingStudy(true);
    try {
      await onLogStudy(quickStudySubject, quickStudyMins);
    } finally {
      setLoggingStudy(false);
    }
  };

  const firstName = profile.displayName.split(' ')[0] || profile.displayName;

  return (
    <div className="space-y-6">
      {/* Greeting & Live Clock Hero */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="rounded-3xl border border-slate-200/80 dark:border-white/10 bg-white/80 dark:bg-[#111629]/85 backdrop-blur-md p-6 sm:p-7"
      >
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>{now.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' })}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono font-semibold text-violet-600 dark:text-violet-400 tabular-nums">
                {now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </span>
              <span aria-hidden="true">·</span>
              <span>Target: {profile.targetRole || 'Career Builder'}</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold font-display tracking-tight text-slate-900 dark:text-white text-balance">
              Hey {firstName}, your future is built by what you do today.
            </h1>

            <p className="text-sm text-slate-600 dark:text-slate-300 italic">
              &ldquo;{dailyQuote}&rdquo;
            </p>
          </div>

          {/* Gamification XP & Streak Summary */}
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-4 shrink-0">
            <div className="px-4 py-3 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] min-w-[130px]">
              <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <Flame className="w-4 h-4 text-amber-500" />
                <span>Current Streak</span>
              </div>
              <div className="font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums mt-1">
                {profile.streak}d
              </div>
            </div>

            <div className="px-4 py-3 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] min-w-[170px]">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <Trophy className="w-4 h-4 text-violet-500" />
                  Level {profile.level}
                </span>
                <span className="font-mono tabular-nums">{profile.xp} XP</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-white/10 mt-2.5 overflow-hidden">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-violet-500 to-blue-500"
                  initial={{ width: 0 }}
                  animate={{ width: `${levelInfo.pct}%` }}
                  transition={{ duration: 0.6 }}
                />
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                {levelInfo.current}/{levelInfo.needed} XP to Level {profile.level + 1}
              </div>
            </div>
          </div>
        </div>

        {/* Quick Navigation Strip to Special Views */}
        <div className="mt-5 pt-5 border-t border-slate-200/80 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => onOpenOverlay('roadmap')}
              className="min-h-[40px] px-4 py-2 rounded-xl border border-violet-500/30 bg-violet-500/10 hover:bg-violet-500/20 text-violet-700 dark:text-violet-300 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <span>Career Roadmap ({careerPct}%)</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onOpenOverlay('future-self')}
              className="min-h-[40px] px-4 py-2 rounded-xl border border-blue-500/30 bg-blue-500/10 hover:bg-blue-500/20 text-blue-700 dark:text-blue-300 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <span>Meet Your Future Self</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <button
            onClick={() => onNavigate('discipline')}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold hover:opacity-90 transition-opacity whitespace-nowrap"
          >
            Enter Discipline Mode
          </button>
        </div>
      </motion.section>

      {/* 4 Animated Progress Rings */}
      <section className="rounded-3xl border border-slate-200/80 dark:border-white/10 bg-white/80 dark:bg-[#111629]/85 backdrop-blur-md p-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          <ProgressRing
            value={productivityScore}
            label="Productivity Score"
            sublabel="Tasks + Focus + Time"
            accentFrom="#8B5CF6"
            accentTo="#3B82F6"
          />
          <ProgressRing
            value={dailyGoalsPct}
            label="Daily Goals"
            sublabel={`${completedTodayCount}/${todaysTasks.length} tasks done`}
            accentFrom="#3B82F6"
            accentTo="#06B6D4"
          />
          <ProgressRing
            value={profile.punctualityScore ?? 85}
            label="Punctuality Score"
            sublabel="On-time execution"
            accentFrom="#10B981"
            accentTo="#3B82F6"
          />
          <ProgressRing
            value={careerPct}
            label="Career Progress"
            sublabel={`${completedMilestones}/${totalMilestones} milestones`}
            accentFrom="#EC4899"
            accentTo="#8B5CF6"
          />
        </div>
      </section>

      {/* Main 2-Column Workspace: Daily Tasks + Study Tracker & AI Motivation */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Daily Tasks & Upcoming Deadlines */}
        <section className="lg:col-span-7 rounded-3xl border border-slate-200/80 dark:border-white/10 bg-white/80 dark:bg-[#111629]/85 backdrop-blur-md p-6 space-y-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold font-display text-slate-900 dark:text-white">
                Today&apos;s Execution Queue
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Complete scheduled tasks on time to boost your Punctuality Score and XP.
              </p>
            </div>
            <span className="font-mono text-xs font-semibold text-violet-600 dark:text-violet-400 tabular-nums shrink-0">
              {completedTodayCount}/{todaysTasks.length} Done
            </span>
          </div>

          <form onSubmit={handleQuickAddTask} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
            <input
              type="text"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              placeholder="Add a focused task or deadline..."
              maxLength={140}
              className="sm:col-span-5 min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.04] text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500"
            />
            <select
              value={newTaskCategory}
              onChange={(e) => setNewTaskCategory(e.target.value as TaskCategory)}
              aria-label="Task category"
              className="sm:col-span-3 min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#181E36] text-xs font-medium text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500"
            >
              <option value="study">Study</option>
              <option value="class">Class</option>
              <option value="project">Project</option>
              <option value="interview">Interview</option>
              <option value="deadline">Deadline</option>
            </select>
            <input
              type="time"
              value={newTaskTime}
              onChange={(e) => setNewTaskTime(e.target.value)}
              aria-label="Scheduled time"
              className="sm:col-span-2 min-h-[44px] px-2.5 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#181E36] font-mono text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500"
            />
            <button
              type="submit"
              disabled={addingTask || !newTaskTitle.trim()}
              className="sm:col-span-2 min-h-[44px] px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50 whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Add</span>
            </button>
          </form>

          {tasks.length === 0 ? (
            <div className="py-10 text-center space-y-2 border border-dashed border-slate-200 dark:border-white/10 rounded-2xl">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                Your task list is clear
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Add one focused 30-minute study block above to build momentum.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-white/10">
              {tasks.slice(0, 7).map((task) => (
                <div
                  key={task.id}
                  className="py-3 flex items-center justify-between gap-3 group"
                >
                  <button
                    onClick={() => onToggleTask(task)}
                    className="flex items-start gap-3 text-left flex-1 min-w-0 min-h-[44px] py-1"
                  >
                    {task.completed ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                    ) : (
                      <Circle className="w-5 h-5 text-slate-400 group-hover:text-violet-500 shrink-0 mt-0.5 transition-colors" />
                    )}
                    <div className="min-w-0">
                      <div
                        className={`text-sm font-medium truncate ${
                          task.completed
                            ? 'line-through text-slate-400 dark:text-slate-500'
                            : 'text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        {task.title}
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        <span className="capitalize">{task.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{task.scheduledTime}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{task.durationMinutes}m</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono text-violet-600 dark:text-violet-400 tabular-nums">
                          +{task.xpReward} XP
                        </span>
                      </div>
                    </div>
                  </button>
                  <button
                    onClick={() => onDeleteTask(task.id)}
                    aria-label={`Delete ${task.title}`}
                    className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {upcomingDeadlines.length > 0 && (
            <div className="pt-3 border-t border-slate-100 dark:border-white/10">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                <CalendarClock className="w-4 h-4 text-blue-500" />
                <span>Next Up</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {upcomingDeadlines.slice(0, 2).map((d) => (
                  <div
                    key={d.id}
                    className="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/10 text-xs"
                  >
                    <div className="font-medium text-slate-900 dark:text-slate-100 truncate">
                      {d.title}
                    </div>
                    <div className="text-slate-500 dark:text-slate-400 font-mono tabular-nums mt-0.5">
                      {d.dueDate} · {d.scheduledTime}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Right Column: Study Time Tracker + AI Motivation Engine */}
        <div className="lg:col-span-5 space-y-6">
          {/* Study Time Tracker */}
          <section className="rounded-3xl border border-slate-200/80 dark:border-white/10 bg-white/80 dark:bg-[#111629]/85 backdrop-blur-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold font-display text-slate-900 dark:text-white">
                  Study Time Tracker
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Daily goal: <span className="font-mono tabular-nums">{dailyGoalMinutes} min</span>
                </p>
              </div>
              <div className="text-right">
                <div className="font-mono text-2xl font-bold text-blue-600 dark:text-blue-400 tabular-nums">
                  {studyMinutesToday}m
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">logged today</div>
              </div>
            </div>

            <form onSubmit={handleLogStudy} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  value={quickStudySubject}
                  onChange={(e) => setQuickStudySubject(e.target.value)}
                  placeholder="Subject"
                  maxLength={100}
                  className="sm:col-span-2 min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.04] text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <select
                  value={quickStudyMins}
                  onChange={(e) => setQuickStudyMins(Number(e.target.value))}
                  aria-label="Study duration"
                  className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#181E36] font-mono text-xs text-slate-900 dark:text-white"
                >
                  <option value={15}>15 min</option>
                  <option value={25}>25 min</option>
                  <option value={45}>45 min</option>
                  <option value={60}>60 min</option>
                  <option value={90}>90 min</option>
                </select>
              </div>
              <button
                type="submit"
                disabled={loggingStudy}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-all disabled:opacity-50"
              >
                <Timer className="w-4 h-4" />
                <span>{loggingStudy ? 'Logging...' : `Log ${quickStudyMins}m Focus Session (+${quickStudyMins * 2} XP)`}</span>
              </button>
            </form>
          </section>

          {/* AI Motivation Engine */}
          <section className="rounded-3xl border border-slate-200/80 dark:border-white/10 bg-white/80 dark:bg-[#111629]/85 backdrop-blur-md p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-violet-500" />
                <h2 className="text-lg font-bold font-display text-slate-900 dark:text-white">
                  AI Motivation Engine
                </h2>
              </div>
              <button
                onClick={fetchMotivation}
                disabled={loadingMotivation}
                className="min-h-[40px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 hover:border-violet-500/40 text-xs font-medium inline-flex items-center gap-1.5 transition-colors disabled:opacity-50 whitespace-nowrap"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingMotivation ? 'animate-spin' : ''}`} />
                <span>{aiMotivation ? 'Refresh' : 'Personalize'}</span>
              </button>
            </div>

            {motivationError && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-500 dark:text-rose-300">
                {motivationError}
              </div>
            )}

            {aiMotivation ? (
              <div className="space-y-3 text-sm">
                <p className="text-slate-800 dark:text-slate-100 leading-relaxed">
                  {aiMotivation.encouragement}
                </p>
                <div className="p-3.5 rounded-2xl bg-violet-500/10 border border-violet-500/20">
                  <div className="text-xs font-semibold text-violet-700 dark:text-violet-300 mb-1">
                    Immediate 15-Minute Action
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-200">
                    {aiMotivation.nextAction}
                  </p>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {aiMotivation.weeklyOutlook}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {missedCount > 0
                    ? `You have ${missedCount} uncompleted task${missedCount > 1 ? 's' : ''} from earlier—no shame at all. Restart with one 15-minute focus sprint.`
                    : 'Your momentum is live. Tap Personalize for an AI coaching check-in tuned to your streak, study hours, and goals.'}
                </p>
                <button
                  onClick={fetchMotivation}
                  disabled={loadingMotivation}
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-violet-600/15 hover:bg-violet-600/25 text-violet-700 dark:text-violet-300 text-xs font-semibold transition-colors"
                >
                  {loadingMotivation ? 'Generating coaching...' : 'Get Personalized Motivation'}
                </button>
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Integrated 7-Day Study Productivity Chart */}
      <section className="rounded-3xl border border-slate-200/80 dark:border-white/10 bg-white/80 dark:bg-[#111629]/85 backdrop-blur-md p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
          <div>
            <h2 className="text-lg font-bold font-display text-slate-900 dark:text-white">
              7-Day Focus Velocity
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Minutes of deep study logged across the last 7 days
            </p>
          </div>
          <div className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            Total lifetime: {profile.totalStudyMinutes ?? 0} mins
          </div>
        </div>
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={weeklyChartData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
              <defs>
                <linearGradient id="focusGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.45} />
                  <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.16)" />
              <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#111629',
                  borderColor: 'rgba(255,255,255,0.12)',
                  borderRadius: '12px',
                  color: '#F8FAFC',
                  fontSize: '12px',
                }}
              />
              <Area
                type="monotone"
                dataKey="minutes"
                stroke="#8B5CF6"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#focusGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}
