import { useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bot,
  Clock,
  GraduationCap,
  Home,
  Sparkles,
  Trophy,
  User as UserIcon,
  X,
} from 'lucide-react';
import { auth } from './lib/firebase';
import { useCareerData } from './hooks/useCareerData';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AuthGate } from './components/AuthGate';
import { HomeDashboard } from './components/HomeDashboard';
import { AiMentorView } from './components/AiMentorView';
import { SkillAcademyView } from './components/SkillAcademyView';
import { DisciplineModeView } from './components/DisciplineModeView';
import { CareerRoadmapView, FutureSelfView } from './components/RoadmapAndFutureView';
import { ProfileAnalyticsView } from './components/ProfileAnalyticsView';
import { getTodayISO } from './data/careerData';

type PrimaryTab = 'home' | 'mentor' | 'learn' | 'discipline' | 'profile';
type OverlayView = 'none' | 'roadmap' | 'future-self';

const NAV_ITEMS: { id: PrimaryTab; label: string; icon: typeof Home }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'mentor', label: 'AI Mentor', icon: Bot },
  { id: 'learn', label: 'Learn', icon: GraduationCap },
  { id: 'discipline', label: 'Discipline', icon: Clock },
  { id: 'profile', label: 'Profile', icon: UserIcon },
];

function CareerOSApp() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [activeTab, setActiveTab] = useState<PrimaryTab>('home');
  const [overlayView, setOverlayView] = useState<OverlayView>('none');
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const notifiedTasksRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const {
    profile,
    privateInfo,
    tasks,
    habits,
    studyLogs,
    roadmap,
    academy,
    mentorChats,
    leaderboard,
    loading,
    milestoneToast,
    dismissMilestone,
    addTask,
    toggleTask,
    deleteTask,
    addHabit,
    toggleHabitToday,
    deleteHabit,
    logStudySession,
    toggleLessonComplete,
    saveQuizScore,
    completeDailyChallenge,
    toggleRoadmapStep,
    updateProfileSettings,
    saveMentorMessage,
  } = useCareerData(user);

  // Sync theme with privateInfo and HTML class
  useEffect(() => {
    if (privateInfo?.theme) {
      setTheme(privateInfo.theme);
    }
  }, [privateInfo?.theme]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    if (user && privateInfo) {
      updateProfileSettings({}, { theme: next }).catch(() => {});
    }
  };

  // Real working reminder check every 30s for scheduled blocks starting now or in 5 mins
  useEffect(() => {
    if (!privateInfo?.remindersEnabled || tasks.length === 0) return;
    const checkReminders = () => {
      const now = new Date();
      const today = getTodayISO();
      const nowMins = now.getHours() * 60 + now.getMinutes();

      tasks.forEach((t) => {
        if (t.completed || t.dueDate !== today || !t.scheduledTime) return;
        const [hh, mm] = t.scheduledTime.split(':').map(Number);
        if (Number.isNaN(hh) || Number.isNaN(mm)) return;
        const diff = hh * 60 + mm - nowMins;
        if (diff >= 0 && diff <= 5 && !notifiedTasksRef.current.has(t.id)) {
          notifiedTasksRef.current.add(t.id);
          if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
            new Notification('CareerOS Reminder', {
              body: `${t.title} starts at ${t.scheduledTime}. Being on time is respecting your future.`,
            });
          }
        }
      });
    };
    checkReminders();
    const id = setInterval(checkReminders, 30000);
    return () => clearInterval(id);
  }, [privateInfo?.remindersEnabled, tasks]);

  if (!authReady) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[#090B14] flex items-center justify-center">
        <div className="text-sm font-medium text-slate-500 dark:text-slate-400">
          Loading CareerOS...
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthGate theme={theme} onToggleTheme={toggleTheme} />;
  }

  if (loading || !profile) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[#090B14] p-6 max-w-6xl mx-auto space-y-6">
        <div className="h-14 rounded-2xl bg-slate-200/70 dark:bg-white/5 animate-pulse" />
        <div className="h-44 rounded-3xl bg-slate-200/70 dark:bg-white/5 animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="h-64 rounded-3xl bg-slate-200/70 dark:bg-white/5 animate-pulse" />
          <div className="h-64 rounded-3xl bg-slate-200/70 dark:bg-white/5 animate-pulse" />
        </div>
      </div>
    );
  }

  const handleNavClick = (tab: PrimaryTab) => {
    setOverlayView('none');
    setActiveTab(tab);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#090B14] text-slate-900 dark:text-slate-100 pb-24">
      {/* Subtle Ambient Aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden -z-0 opacity-40 dark:opacity-100"
      >
        <div className="absolute -top-40 left-1/4 w-96 h-96 rounded-full bg-violet-600/15 blur-[120px]" />
        <div className="absolute top-1/3 right-1/5 w-96 h-96 rounded-full bg-blue-600/12 blur-[120px]" />
      </div>

      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 backdrop-blur-md bg-white/85 dark:bg-[#090B14]/85 border-b border-slate-200/80 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-8">
          <button
            onClick={() => handleNavClick('home')}
            className="text-lg sm:text-xl font-extrabold font-display tracking-tight whitespace-nowrap shrink-0 bg-gradient-to-r from-violet-500 to-blue-500 bg-clip-text text-transparent"
          >
            CareerOS
          </button>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  overlayView === 'none' && activeTab === item.id
                    ? 'border-violet-500 text-slate-900 dark:text-white font-semibold'
                    : 'border-transparent hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <button
            onClick={() => setOverlayView(overlayView === 'future-self' ? 'none' : 'future-self')}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Future Self</span>
          </button>
        </div>
      </header>

      {/* Level-Up / Milestone Toast Celebration */}
      <AnimatePresence>
        {milestoneToast && (
          <motion.div
            initial={{ opacity: 0, y: -16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.96 }}
            className="fixed top-20 right-4 sm:right-6 z-50 max-w-sm rounded-2xl border border-violet-500/40 bg-[#111629] text-white p-4 shadow-2xl flex items-start gap-3"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-blue-600 flex items-center justify-center shrink-0">
              <Trophy className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-bold font-display">{milestoneToast.title}</div>
              <p className="text-xs text-slate-300 mt-0.5">{milestoneToast.subtitle}</p>
            </div>
            <button
              onClick={dismissMilestone}
              aria-label="Close celebration"
              className="p-1 text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content Canvas */}
      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <AnimatePresence mode="wait">
          {overlayView === 'roadmap' ? (
            <motion.div
              key="roadmap"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              <CareerRoadmapView
                roadmap={roadmap}
                onToggleStep={toggleRoadmapStep}
                onBack={() => setOverlayView('none')}
              />
            </motion.div>
          ) : overlayView === 'future-self' ? (
            <motion.div
              key="future-self"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              <FutureSelfView
                profile={profile}
                dailyGoalMinutes={privateInfo?.dailyGoalMinutes || 120}
                onSaveVision={(futureSelfVision) => updateProfileSettings({ futureSelfVision })}
                onBack={() => setOverlayView('none')}
              />
            </motion.div>
          ) : activeTab === 'home' ? (
            <motion.div
              key="home"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              <HomeDashboard
                profile={profile}
                tasks={tasks}
                studyLogs={studyLogs}
                roadmap={roadmap}
                dailyGoalMinutes={privateInfo?.dailyGoalMinutes || 120}
                onToggleTask={toggleTask}
                onAddTask={addTask}
                onDeleteTask={deleteTask}
                onLogStudy={(subject, mins) => logStudySession(subject, mins, true)}
                onNavigate={handleNavClick}
                onOpenOverlay={(view) => setOverlayView(view)}
              />
            </motion.div>
          ) : activeTab === 'mentor' ? (
            <motion.div
              key="mentor"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              <AiMentorView
                profile={profile}
                tasks={tasks}
                messages={mentorChats}
                onSaveMessage={saveMentorMessage}
              />
            </motion.div>
          ) : activeTab === 'learn' ? (
            <motion.div
              key="learn"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              <SkillAcademyView
                academy={academy}
                onToggleLesson={toggleLessonComplete}
                onSaveQuizScore={saveQuizScore}
                onCompleteDailyChallenge={completeDailyChallenge}
              />
            </motion.div>
          ) : activeTab === 'discipline' ? (
            <motion.div
              key="discipline"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              <DisciplineModeView
                profile={profile}
                tasks={tasks}
                habits={habits}
                studyLogs={studyLogs}
                remindersEnabled={privateInfo?.remindersEnabled ?? true}
                onToggleReminders={(enabled) => updateProfileSettings({}, { remindersEnabled: enabled })}
                onToggleTask={toggleTask}
                onAddHabit={addHabit}
                onToggleHabitToday={toggleHabitToday}
                onDeleteHabit={deleteHabit}
                onCompleteFocusSession={(subject, mins) => logStudySession(subject, mins, true)}
              />
            </motion.div>
          ) : (
            <motion.div
              key="profile"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              <ProfileAnalyticsView
                profile={profile}
                privateInfo={privateInfo}
                studyLogs={studyLogs}
                leaderboard={leaderboard}
                theme={theme}
                onToggleTheme={toggleTheme}
                onUpdateProfile={updateProfileSettings}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Bottom Navigation Bar (5 Primary Tabs with Smooth Motion Indicator) */}
      <nav
        aria-label="Primary navigation"
        className="fixed bottom-0 left-0 right-0 z-40 h-16 bg-white/90 dark:bg-[#0D1120]/90 backdrop-blur-md border-t border-slate-200/80 dark:border-white/10"
      >
        <div className="max-w-xl mx-auto h-full grid grid-cols-5 items-center px-2">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = overlayView === 'none' && activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className="relative h-full min-w-[44px] flex flex-col items-center justify-center gap-1 transition-colors"
              >
                {isActive && (
                  <motion.div
                    layoutId="bottomNavPill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute top-0 w-10 h-0.5 rounded-full bg-gradient-to-r from-violet-500 to-blue-500"
                  />
                )}
                <Icon
                  className={`w-5 h-5 transition-colors ${
                    isActive
                      ? 'text-violet-600 dark:text-violet-400'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                />
                <span
                  className={`text-[10px] font-medium tracking-tight whitespace-nowrap ${
                    isActive
                      ? 'text-violet-600 dark:text-white font-semibold'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <CareerOSApp />
    </ErrorBoundary>
  );
}
