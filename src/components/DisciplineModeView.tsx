import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  Bell,
  BellRing,
  CheckCircle2,
  Circle,
  Clock,
  Flame,
  Pause,
  Play,
  Plus,
  RotateCcw,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  CareerTask,
  DISCIPLINE_MESSAGES,
  DisciplineHabit,
  getPast7Days,
  getTodayISO,
  StudySessionLog,
  UserPublicProfile,
} from '../data/careerData';

interface DisciplineModeViewProps {
  profile: UserPublicProfile;
  tasks: CareerTask[];
  habits: DisciplineHabit[];
  studyLogs: StudySessionLog[];
  remindersEnabled: boolean;
  onToggleReminders: (enabled: boolean) => void;
  onToggleTask: (task: CareerTask) => void;
  onAddHabit: (input: { title: string; targetTime: string; category: DisciplineHabit['category'] }) => Promise<void>;
  onToggleHabitToday: (habit: DisciplineHabit) => void;
  onDeleteHabit: (habitId: string) => void;
  onCompleteFocusSession: (subject: string, minutes: number) => Promise<void>;
}

export function DisciplineModeView({
  profile,
  tasks,
  habits,
  studyLogs,
  remindersEnabled,
  onToggleReminders,
  onToggleTask,
  onAddHabit,
  onToggleHabitToday,
  onDeleteHabit,
  onCompleteFocusSession,
}: DisciplineModeViewProps) {
  const [now, setNow] = useState(() => new Date());
  const [presetMinutes, setPresetMinutes] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [focusSubject, setFocusSubject] = useState('Deep Work Sprint');
  const [sessionCompletedMsg, setSessionCompletedMsg] = useState<string | null>(null);

  const [newHabitTitle, setNewHabitTitle] = useState('');
  const [newHabitTime, setNewHabitTime] = useState('08:30');
  const [newHabitCat, setNewHabitCat] = useState<DisciplineHabit['category']>('study');
  const [addingHabit, setAddingHabit] = useState(false);

  const [notifStatus, setNotifStatus] = useState<string>(
    typeof Notification !== 'undefined' ? Notification.permission : 'unsupported'
  );

  useEffect(() => {
    const clock = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(clock);
  }, []);

  useEffect(() => {
    if (!timerRunning) return;
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          onCompleteFocusSession(focusSubject, presetMinutes).then(() => {
            setSessionCompletedMsg(
              `Completed ${presetMinutes}m focus block for "${focusSubject}". +${presetMinutes * 2} XP earned.`
            );
          });
          return presetMinutes * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [timerRunning, focusSubject, presetMinutes, onCompleteFocusSession]);

  const selectPreset = (mins: number) => {
    setTimerRunning(false);
    setPresetMinutes(mins);
    setSecondsLeft(mins * 60);
    setSessionCompletedMsg(null);
  };

  const todayISO = getTodayISO();
  const todaysSchedule = useMemo(
    () =>
      tasks
        .filter((t) => t.dueDate === todayISO)
        .sort((a, b) => a.scheduledTime.localeCompare(b.scheduledTime)),
    [tasks, todayISO]
  );

  const nextUpcomingTask = useMemo(() => {
    const curHHMM = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    return todaysSchedule.find((t) => !t.completed && t.scheduledTime >= curHHMM) || todaysSchedule.find((t) => !t.completed);
  }, [todaysSchedule, now]);

  const overdueTasks = useMemo(
    () => tasks.filter((t) => !t.completed && t.dueDate < todayISO),
    [tasks, todayISO]
  );

  const countdownToNext = useMemo(() => {
    if (!nextUpcomingTask || !nextUpcomingTask.scheduledTime) return null;
    const [hh, mm] = nextUpcomingTask.scheduledTime.split(':').map(Number);
    if (Number.isNaN(hh) || Number.isNaN(mm)) return null;
    const target = new Date(now);
    target.setHours(hh, mm, 0, 0);
    const diffSec = Math.floor((target.getTime() - now.getTime()) / 1000);
    if (diffSec <= 0) return 'Starts now';
    const hrs = Math.floor(diffSec / 3600);
    const mins = Math.floor((diffSec % 3600) / 60);
    const secs = diffSec % 60;
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }, [nextUpcomingTask, now]);

  const weeklyReportData = useMemo(() => {
    const days = getPast7Days();
    return days.map((d) => {
      const dayLogs = studyLogs.filter((l) => l.date === d.date);
      const onTimeMins = dayLogs.filter((l) => l.onTime).reduce((s, l) => s + l.minutes, 0);
      const totalMins = dayLogs.reduce((s, l) => s + l.minutes, 0);
      return { day: d.label, onTime: onTimeMins, total: totalMins };
    });
  }, [studyLogs]);

  const completedTasksCount = tasks.filter((t) => t.completed).length;
  const onTimeTasksCount = tasks.filter((t) => t.completed && t.completedOnTime).length;
  const msgIndex = now.getMinutes() % DISCIPLINE_MESSAGES.length;

  const enableBrowserReminders = async () => {
    if (typeof Notification === 'undefined') {
      onToggleReminders(!remindersEnabled);
      return;
    }
    if (!remindersEnabled && Notification.permission === 'default') {
      const perm = await Notification.requestPermission();
      setNotifStatus(perm);
    }
    onToggleReminders(!remindersEnabled);
  };

  const handleAddHabit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHabitTitle.trim()) return;
    setAddingHabit(true);
    try {
      await onAddHabit({
        title: newHabitTitle,
        targetTime: newHabitTime,
        category: newHabitCat,
      });
      setNewHabitTitle('');
    } finally {
      setAddingHabit(false);
    }
  };

  const timerDisplay = `${String(Math.floor(secondsLeft / 60)).padStart(2, '0')}:${String(
    secondsLeft % 60
  ).padStart(2, '0')}`;

  return (
    <div className="space-y-6">
      {/* Discipline Header & Encouraging Mindset Banner */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-3xl border border-slate-200/80 dark:border-white/10 bg-white/80 dark:bg-[#111629]/85 backdrop-blur-md p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
      >
        <div className="space-y-1.5">
          <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            Discipline Mode · Punctuality & Habit Engine
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-display text-slate-900 dark:text-white">
            &ldquo;{DISCIPLINE_MESSAGES[msgIndex]}&rdquo;
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            Punctuality Score: <span className="font-mono font-bold text-slate-900 dark:text-white tabular-nums">{profile.punctualityScore}%</span> · On-time blocks: <span className="font-mono tabular-nums">{onTimeTasksCount}/{completedTasksCount || 1}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            onClick={enableBrowserReminders}
            className={`min-h-[44px] px-4 py-2 rounded-xl border text-xs font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap ${
              remindersEnabled
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                : 'border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.04] text-slate-700 dark:text-slate-300'
            }`}
          >
            {remindersEnabled ? <BellRing className="w-4 h-4" /> : <Bell className="w-4 h-4" />}
            <span>{remindersEnabled ? 'Reminders Active' : 'Enable Class Reminders'}</span>
          </button>
          {notifStatus === 'denied' && (
            <span className="text-[11px] text-amber-500">In-app reminders active (browser alerts blocked)</span>
          )}
        </div>
      </motion.section>

      {/* Gentle Restart Banner if tasks were missed (Never shame) */}
      {overdueTasks.length > 0 && (
        <section className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs sm:text-sm text-amber-900 dark:text-amber-200">
            <span className="font-semibold">Fresh Restart Ready:</span> You missed {overdueTasks.length} earlier item{overdueTasks.length > 1 ? 's' : ''}. Missing one block never defines you—start a 25-minute focus sprint right now to rebuild momentum.
          </div>
          <button
            onClick={() => {
              selectPreset(25);
              setTimerRunning(true);
            }}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold shrink-0 whitespace-nowrap"
          >
            Restart With 25m Focus
          </button>
        </section>
      )}

      {/* Countdown Timer + Focus Session Studio */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-5 rounded-3xl border border-slate-200/80 dark:border-white/10 bg-white/80 dark:bg-[#111629]/85 backdrop-blur-md p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold font-display text-slate-900 dark:text-white">
                Focus Session Timer
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Stay locked in and earn 2 XP per minute
              </p>
            </div>
            <ShieldCheck className="w-5 h-5 text-violet-500" />
          </div>

          <input
            type="text"
            value={focusSubject}
            onChange={(e) => setFocusSubject(e.target.value)}
            maxLength={100}
            aria-label="Focus session topic"
            className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.04] text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
          />

          <div className="py-5 rounded-2xl bg-slate-100 dark:bg-[#090B14] border border-slate-200 dark:border-white/10 text-center space-y-2">
            <div className="font-mono text-5xl font-bold tracking-tight text-slate-900 dark:text-white tabular-nums">
              {timerDisplay}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {timerRunning ? 'Focus session active' : 'Ready to start'}
            </div>
          </div>

          <div className="flex items-center justify-center gap-2">
            {[15, 25, 45, 60].map((m) => (
              <button
                key={m}
                onClick={() => selectPreset(m)}
                className={`min-h-[38px] px-3 py-1.5 rounded-xl font-mono text-xs font-semibold transition-colors ${
                  presetMinutes === m
                    ? 'bg-violet-600 text-white'
                    : 'bg-slate-100 dark:bg-white/[0.05] text-slate-700 dark:text-slate-300'
                }`}
              >
                {m}m
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setTimerRunning((r) => !r)}
              className="flex-1 min-h-[46px] px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all"
            >
              {timerRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{timerRunning ? 'Pause' : 'Start Focus'}</span>
            </button>
            <button
              onClick={() => selectPreset(presetMinutes)}
              aria-label="Reset timer"
              className="min-h-[46px] min-w-[46px] px-3 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:border-violet-500/40 flex items-center justify-center"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              onClick={async () => {
                setTimerRunning(false);
                await onCompleteFocusSession(focusSubject, presetMinutes);
                setSessionCompletedMsg(`Logged ${presetMinutes}m focus sprint for "${focusSubject}".`);
                setSecondsLeft(presetMinutes * 60);
              }}
              className="min-h-[46px] px-3.5 py-2.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-xs font-semibold whitespace-nowrap"
            >
              Finish & Log
            </button>
          </div>

          {sessionCompletedMsg && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-700 dark:text-emerald-300">
              {sessionCompletedMsg}
            </div>
          )}
        </section>

        {/* Daily Timetable & Live Next-Block Countdown */}
        <section className="lg:col-span-7 rounded-3xl border border-slate-200/80 dark:border-white/10 bg-white/80 dark:bg-[#111629]/85 backdrop-blur-md p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold font-display text-slate-900 dark:text-white">
                Daily Timetable & Punctuality Tracker
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Scheduled classes, study sprints, and deadlines for today
              </p>
            </div>
            {nextUpcomingTask && countdownToNext && (
              <div className="px-3.5 py-2 rounded-xl bg-blue-500/10 border border-blue-500/25 flex items-center gap-2 shrink-0">
                <Clock className="w-4 h-4 text-blue-500" />
                <div className="text-xs">
                  <span className="text-slate-500 dark:text-slate-400">Next block in </span>
                  <span className="font-mono font-bold text-blue-600 dark:text-blue-300 tabular-nums">
                    {countdownToNext}
                  </span>
                </div>
              </div>
            )}
          </div>

          {todaysSchedule.length === 0 ? (
            <div className="py-12 text-center border border-dashed border-slate-200 dark:border-white/10 rounded-2xl">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                No timetable blocks scheduled for today yet
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Add classes or study blocks from the Home dashboard to track punctuality.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-white/10">
              {todaysSchedule.map((item) => (
                <div key={item.id} className="py-3 flex items-center justify-between gap-4">
                  <button
                    onClick={() => onToggleTask(item)}
                    className="flex items-center gap-3.5 text-left flex-1 min-w-0 min-h-[44px]"
                  >
                    <span className="font-mono text-xs font-semibold text-violet-600 dark:text-violet-400 tabular-nums w-12 shrink-0">
                      {item.scheduledTime}
                    </span>
                    {item.completed ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                    ) : (
                      <Circle className="w-5 h-5 text-slate-400 shrink-0" />
                    )}
                    <div className="min-w-0">
                      <div
                        className={`text-sm font-medium truncate ${
                          item.completed
                            ? 'line-through text-slate-400 dark:text-slate-500'
                            : 'text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        {item.title}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        <span className="capitalize">{item.category}</span>
                        <span aria-hidden="true"> · </span>
                        <span className="font-mono tabular-nums">{item.durationMinutes}m</span>
                        {item.completed && (
                          <>
                            <span aria-hidden="true"> · </span>
                            <span className={item.completedOnTime ? 'text-emerald-500' : 'text-amber-500'}>
                              {item.completedOnTime ? 'On Time' : 'Completed'}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Daily Habit Tracker + Weekly Discipline Report */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-6 rounded-3xl border border-slate-200/80 dark:border-white/10 bg-white/80 dark:bg-[#111629]/85 backdrop-blur-md p-6 space-y-4">
          <div>
            <h2 className="text-lg font-bold font-display text-slate-900 dark:text-white">
              Daily Habit Tracker
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Small promises kept daily build unstoppable confidence
            </p>
          </div>

          <form onSubmit={handleAddHabit} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
            <input
              type="text"
              value={newHabitTitle}
              onChange={(e) => setNewHabitTitle(e.target.value)}
              placeholder="New daily discipline habit..."
              maxLength={100}
              className="sm:col-span-6 min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.04] text-sm text-slate-900 dark:text-white"
            />
            <select
              value={newHabitCat}
              onChange={(e) => setNewHabitCat(e.target.value as DisciplineHabit['category'])}
              aria-label="Habit category"
              className="sm:col-span-3 min-h-[44px] px-2.5 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#181E36] text-xs text-slate-800 dark:text-slate-200"
            >
              <option value="morning">Morning</option>
              <option value="study">Study</option>
              <option value="career">Career</option>
              <option value="health">Health</option>
            </select>
            <input
              type="time"
              value={newHabitTime}
              onChange={(e) => setNewHabitTime(e.target.value)}
              aria-label="Habit target time"
              className="sm:col-span-3 min-h-[44px] px-2.5 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#181E36] font-mono text-xs text-slate-800 dark:text-slate-200"
            />
            <button
              type="submit"
              disabled={addingHabit || !newHabitTitle.trim()}
              className="sm:col-span-12 min-h-[42px] px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 disabled:opacity-50"
            >
              <Plus className="w-4 h-4" />
              <span>Add Daily Habit</span>
            </button>
          </form>

          <div className="divide-y divide-slate-100 dark:divide-white/10">
            {habits.map((habit) => {
              const doneToday = habit.completedDates.includes(todayISO);
              return (
                <div key={habit.id} className="py-3 flex items-center justify-between gap-3">
                  <button
                    onClick={() => onToggleHabitToday(habit)}
                    className="flex items-center gap-3 text-left flex-1 min-w-0 min-h-[44px]"
                  >
                    {doneToday ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                    ) : (
                      <Circle className="w-5 h-5 text-slate-400 shrink-0" />
                    )}
                    <div className="min-w-0">
                      <div
                        className={`text-sm font-medium truncate ${
                          doneToday ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-900 dark:text-white'
                        }`}
                      >
                        {habit.title}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
                        <span className="capitalize">{habit.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">Target {habit.targetTime}</span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 font-mono text-amber-500 tabular-nums">
                          <Flame className="w-3 h-3" /> {habit.streak}d
                        </span>
                      </div>
                    </div>
                  </button>
                  <button
                    onClick={() => onDeleteHabit(habit.id)}
                    aria-label={`Delete habit ${habit.title}`}
                    className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-500/10"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        <section className="lg:col-span-6 rounded-3xl border border-slate-200/80 dark:border-white/10 bg-white/80 dark:bg-[#111629]/85 backdrop-blur-md p-6 space-y-4">
          <div>
            <h2 className="text-lg font-bold font-display text-slate-900 dark:text-white">
              Weekly Discipline Report
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              On-time study minutes vs total focus minutes this week
            </p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyReportData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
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
                <Bar dataKey="onTime" name="On-Time Mins" fill="#10B981" radius={[6, 6, 0, 0]} />
                <Bar dataKey="total" name="Total Focus Mins" fill="#8B5CF6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
    </div>
  );
}
