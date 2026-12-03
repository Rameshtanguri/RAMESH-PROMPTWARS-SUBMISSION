import { useMemo, useState } from 'react';
import { signOut } from 'firebase/auth';
import {
  Award,
  CheckCircle2,
  Eye,
  EyeOff,
  LogOut,
  Moon,
  Save,
  Sun,
  Trophy,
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
import { auth } from '../lib/firebase';
import {
  ACHIEVEMENT_BADGES,
  GENERATED_ASSETS,
  getPast7Days,
  StudySessionLog,
  UserPrivateInfo,
  UserPublicProfile,
} from '../data/careerData';
import { ResilientImage } from './ResilientImage';

interface ProfileAnalyticsViewProps {
  profile: UserPublicProfile;
  privateInfo: UserPrivateInfo | null;
  studyLogs: StudySessionLog[];
  leaderboard: UserPublicProfile[];
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onUpdateProfile: (
    pub: Partial<UserPublicProfile>,
    priv?: Partial<UserPrivateInfo>
  ) => Promise<void>;
}

export function ProfileAnalyticsView({
  profile,
  privateInfo,
  studyLogs,
  leaderboard,
  theme,
  onToggleTheme,
  onUpdateProfile,
}: ProfileAnalyticsViewProps) {
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [college, setCollege] = useState(profile.college || '');
  const [major, setMajor] = useState(profile.major || '');
  const [graduationYear, setGraduationYear] = useState(profile.graduationYear || 2027);
  const [targetRole, setTargetRole] = useState(profile.targetRole || '');
  const [interestsText, setInterestsText] = useState((profile.careerInterests || []).join(', '));
  const [skillsText, setSkillsText] = useState((profile.skills || []).join(', '));
  const [dailyGoalMinutes, setDailyGoalMinutes] = useState(privateInfo?.dailyGoalMinutes || 120);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const earnedBadges = profile.earnedBadges || [];

  const weeklyChartData = useMemo(() => {
    const days = getPast7Days();
    return days.map((d) => {
      const mins = studyLogs
        .filter((l) => l.date === d.date)
        .reduce((s, l) => s + l.minutes, 0);
      const xp = studyLogs
        .filter((l) => l.date === d.date)
        .reduce((s, l) => s + l.xpEarned, 0);
      return { day: d.label, minutes: mins, xp };
    });
  }, [studyLogs]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg(null);
    try {
      const careerInterests = interestsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 10);
      const skills = skillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 20);

      await onUpdateProfile(
        {
          displayName: displayName.trim().slice(0, 80) || profile.displayName,
          college: college.trim().slice(0, 120),
          major: major.trim().slice(0, 100),
          graduationYear: Math.min(2036, Math.max(2020, Number(graduationYear) || 2027)),
          targetRole: targetRole.trim().slice(0, 100),
          careerInterests,
          skills,
        },
        {
          dailyGoalMinutes: Math.min(720, Math.max(15, Number(dailyGoalMinutes) || 120)),
        }
      );
      setSavedMsg('Profile & learning preferences saved.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Summary */}
      <section className="rounded-3xl border border-slate-200/80 dark:border-white/10 bg-white/80 dark:bg-[#111629]/85 backdrop-blur-md p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold font-display text-slate-900 dark:text-white">
            {profile.displayName}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            {profile.major || 'Student'} · {profile.college || 'University'} · Class of{' '}
            <span className="font-mono tabular-nums">{profile.graduationYear || 2027}</span>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            onClick={onToggleTheme}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            <span>{theme === 'dark' ? 'Switch to Light' : 'Switch to Dark'}</span>
          </button>
          <button
            onClick={() => signOut(auth)}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-300 text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </section>

      {/* Analytics Summary + Weekly Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-5 grid grid-cols-2 gap-4">
          <div className="rounded-3xl border border-slate-200/80 dark:border-white/10 bg-white/80 dark:bg-[#111629]/85 p-5">
            <div className="text-xs text-slate-500 dark:text-slate-400">Total XP</div>
            <div className="font-mono text-2xl font-bold text-violet-600 dark:text-violet-400 tabular-nums mt-1">
              {profile.xp}
            </div>
            <div className="text-[11px] text-slate-500 mt-1">Level {profile.level}</div>
          </div>
          <div className="rounded-3xl border border-slate-200/80 dark:border-white/10 bg-white/80 dark:bg-[#111629]/85 p-5">
            <div className="text-xs text-slate-500 dark:text-slate-400">Punctuality Score</div>
            <div className="font-mono text-2xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums mt-1">
              {profile.punctualityScore}%
            </div>
            <div className="text-[11px] text-slate-500 mt-1">On-time reliability</div>
          </div>
          <div className="rounded-3xl border border-slate-200/80 dark:border-white/10 bg-white/80 dark:bg-[#111629]/85 p-5">
            <div className="text-xs text-slate-500 dark:text-slate-400">Study Hours</div>
            <div className="font-mono text-2xl font-bold text-blue-600 dark:text-blue-400 tabular-nums mt-1">
              {((profile.totalStudyMinutes || 0) / 60).toFixed(1)}h
            </div>
            <div className="text-[11px] text-slate-500 mt-1">
              {profile.totalStudyMinutes || 0} total mins
            </div>
          </div>
          <div className="rounded-3xl border border-slate-200/80 dark:border-white/10 bg-white/80 dark:bg-[#111629]/85 p-5">
            <div className="text-xs text-slate-500 dark:text-slate-400">Best Streak</div>
            <div className="font-mono text-2xl font-bold text-amber-500 tabular-nums mt-1">
              {profile.longestStreak || profile.streak}d
            </div>
            <div className="text-[11px] text-slate-500 mt-1">
              {(profile.completedCourses || []).length} courses done
            </div>
          </div>
        </section>

        <section className="lg:col-span-7 rounded-3xl border border-slate-200/80 dark:border-white/10 bg-white/80 dark:bg-[#111629]/85 p-6">
          <h2 className="text-lg font-bold font-display text-slate-900 dark:text-white mb-1">
            Weekly Productivity & XP Analytics
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            Daily study minutes and XP earned over the past 7 days
          </p>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyChartData} margin={{ top: 6, right: 6, left: -18, bottom: 0 }}>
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
                <Bar dataKey="minutes" name="Study Mins" fill="#3B82F6" radius={[6, 6, 0, 0]} />
                <Bar dataKey="xp" name="XP Earned" fill="#8B5CF6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Achievement Badges */}
      <section className="rounded-3xl border border-slate-200/80 dark:border-white/10 bg-white/80 dark:bg-[#111629]/85 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-violet-500" />
            <h2 className="text-lg font-bold font-display text-slate-900 dark:text-white">
              Achievement Badges
            </h2>
          </div>
          <span className="font-mono text-xs text-slate-500 tabular-nums">
            {earnedBadges.length}/{ACHIEVEMENT_BADGES.length} unlocked
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {ACHIEVEMENT_BADGES.map((badge) => {
            const unlocked = earnedBadges.includes(badge.id);
            return (
              <div
                key={badge.id}
                className={`p-4 rounded-2xl border flex items-start gap-3.5 ${
                  unlocked
                    ? 'border-violet-500/40 bg-violet-500/10'
                    : 'border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-white/[0.02] opacity-65'
                }`}
              >
                <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0 border border-white/10">
                  <ResilientImage
                    src={GENERATED_ASSETS.badgeEmblem}
                    alt={badge.name}
                    className={`w-full h-full object-cover ${unlocked ? '' : 'grayscale'}`}
                    fallbackTitle={badge.name}
                  />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-bold text-slate-900 dark:text-white">
                      {badge.name}
                    </span>
                    {unlocked && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                    {badge.description}
                  </p>
                  <div className="text-[11px] font-mono text-violet-600 dark:text-violet-400 mt-1">
                    {badge.criteria}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Productivity Leaderboard with Privacy Control + Profile Edit Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-5 rounded-3xl border border-slate-200/80 dark:border-white/10 bg-white/80 dark:bg-[#111629]/85 p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-500" />
              <h2 className="text-lg font-bold font-display text-slate-900 dark:text-white">
                Productivity Leaderboard
              </h2>
            </div>
            <button
              onClick={() => onUpdateProfile({ leaderboardOptIn: !profile.leaderboardOptIn })}
              className="min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              {profile.leaderboardOptIn ? (
                <>
                  <Eye className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Public</span>
                </>
              ) : (
                <>
                  <EyeOff className="w-3.5 h-3.5 text-slate-400" />
                  <span>Private</span>
                </>
              )}
            </button>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Privacy control: toggle Public or Private anytime. Only opted-in students appear here.
          </p>

          <div className="divide-y divide-slate-100 dark:divide-white/10">
            {leaderboard.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-500">
                Opt in above to compare streaks and XP with peers.
              </div>
            ) : (
              leaderboard.map((entry, idx) => (
                <div key={entry.uid} className="py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="font-mono text-xs font-bold text-slate-400 w-5 tabular-nums">
                      #{idx + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                        {entry.displayName} {entry.uid === profile.uid ? '(You)' : ''}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        Lvl {entry.level} · {entry.streak}d streak · {entry.punctualityScore}% on-time
                      </div>
                    </div>
                  </div>
                  <span className="font-mono text-xs font-bold text-violet-600 dark:text-violet-400 tabular-nums shrink-0">
                    {entry.xp} XP
                  </span>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="lg:col-span-7 rounded-3xl border border-slate-200/80 dark:border-white/10 bg-white/80 dark:bg-[#111629]/85 p-6 space-y-4">
          <h2 className="text-lg font-bold font-display text-slate-900 dark:text-white">
            Education & Career Profile
          </h2>
          <form onSubmit={handleSaveProfile} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="space-y-1 text-xs">
              <span className="text-slate-500 dark:text-slate-400 font-medium">Full Name</span>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                maxLength={80}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.04] text-sm text-slate-900 dark:text-white"
              />
            </label>
            <label className="space-y-1 text-xs">
              <span className="text-slate-500 dark:text-slate-400 font-medium">College / University</span>
              <input
                type="text"
                value={college}
                onChange={(e) => setCollege(e.target.value)}
                maxLength={120}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.04] text-sm text-slate-900 dark:text-white"
              />
            </label>
            <label className="space-y-1 text-xs">
              <span className="text-slate-500 dark:text-slate-400 font-medium">Major / Degree</span>
              <input
                type="text"
                value={major}
                onChange={(e) => setMajor(e.target.value)}
                maxLength={100}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.04] text-sm text-slate-900 dark:text-white"
              />
            </label>
            <label className="space-y-1 text-xs">
              <span className="text-slate-500 dark:text-slate-400 font-medium">Graduation Year</span>
              <input
                type="number"
                min={2020}
                max={2036}
                value={graduationYear}
                onChange={(e) => setGraduationYear(Number(e.target.value))}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.04] font-mono text-sm text-slate-900 dark:text-white"
              />
            </label>
            <label className="space-y-1 text-xs">
              <span className="text-slate-500 dark:text-slate-400 font-medium">Target Career Role</span>
              <input
                type="text"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                maxLength={100}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.04] text-sm text-slate-900 dark:text-white"
              />
            </label>
            <label className="space-y-1 text-xs">
              <span className="text-slate-500 dark:text-slate-400 font-medium">Daily Study Goal (mins)</span>
              <input
                type="number"
                min={15}
                max={720}
                value={dailyGoalMinutes}
                onChange={(e) => setDailyGoalMinutes(Number(e.target.value))}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.04] font-mono text-sm text-slate-900 dark:text-white"
              />
            </label>
            <label className="sm:col-span-2 space-y-1 text-xs">
              <span className="text-slate-500 dark:text-slate-400 font-medium">
                Career Interests (comma-separated)
              </span>
              <input
                type="text"
                value={interestsText}
                onChange={(e) => setInterestsText(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.04] text-sm text-slate-900 dark:text-white"
              />
            </label>
            <label className="sm:col-span-2 space-y-1 text-xs">
              <span className="text-slate-500 dark:text-slate-400 font-medium">
                Skills (comma-separated)
              </span>
              <input
                type="text"
                value={skillsText}
                onChange={(e) => setSkillsText(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.04] text-sm text-slate-900 dark:text-white"
              />
            </label>
            <div className="sm:col-span-2 flex items-center justify-between gap-3 pt-1">
              {savedMsg ? (
                <span className="text-xs text-emerald-500 font-medium">{savedMsg}</span>
              ) : (
                <span className="text-xs text-slate-400">{privateInfo?.email}</span>
              )}
              <button
                type="submit"
                disabled={saving}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 text-white text-xs font-semibold inline-flex items-center gap-2 disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'Saving...' : 'Save Profile'}</span>
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
