import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  Briefcase,
  Compass,
  FileText,
  FolderGit2,
  Loader2,
  Send,
  Sparkles,
} from 'lucide-react';
import {
  CareerTask,
  GENERATED_ASSETS,
  MentorMessage,
  UserPublicProfile,
} from '../data/careerData';
import { ResilientImage } from './ResilientImage';

interface AiMentorViewProps {
  profile: UserPublicProfile;
  tasks: CareerTask[];
  messages: MentorMessage[];
  onSaveMessage: (role: 'user' | 'assistant', content: string, topic: string) => Promise<void>;
}

interface CareerBlueprint {
  careerPaths: { title: string; fitReason: string; salaryOrDemandNote: string }[];
  skillRoadmap: { skill: string; weekTarget: string; outcome: string }[];
  projectIdeas: { title: string; stack: string; impact: string }[];
  resumeTips: string[];
  interviewFocus: string[];
}

const TOPICS = [
  { id: 'career-discovery', label: 'Career Discovery', prompt: 'Help me explore which tech career path fits my strengths best.' },
  { id: 'roadmap', label: 'Learning Roadmap', prompt: 'Build me a focused 4-week learning roadmap for my target role.' },
  { id: 'projects', label: 'Project Ideas', prompt: 'Suggest 2 standout portfolio projects matched to my current skill level.' },
  { id: 'resume', label: 'Resume Review', prompt: 'Show me how to upgrade my student project bullets into strong XYZ resume lines.' },
  { id: 'interview', label: 'Interview Prep', prompt: 'Give me a practical internship interview prep plan for coding and behavioral rounds.' },
];

export function AiMentorView({
  profile,
  tasks,
  messages,
  onSaveMessage,
}: AiMentorViewProps) {
  const [activeTopic, setActiveTopic] = useState('career-discovery');
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);

  const [skillLevel, setSkillLevel] = useState<'beginner' | 'intermediate' | 'advanced'>('intermediate');
  const [blueprint, setBlueprint] = useState<CareerBlueprint | null>(null);
  const [loadingBlueprint, setLoadingBlueprint] = useState(false);
  const [blueprintError, setBlueprintError] = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, sending]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || sending) return;

    setInput('');
    setChatError(null);
    setSending(true);

    try {
      await onSaveMessage('user', trimmed, activeTopic);

      const res = await fetch('/api/mentor/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          topic: activeTopic,
          history: messages.slice(-8).map((m) => ({ role: m.role, content: m.content })),
          studentContext: {
            displayName: profile.displayName,
            major: profile.major,
            targetRole: profile.targetRole,
            careerInterests: profile.careerInterests,
            skills: profile.skills,
            streak: profile.streak,
            punctualityScore: profile.punctualityScore,
            level: profile.level,
            completedTasksCount: tasks.filter((t) => t.completed).length,
            totalTasksCount: tasks.length,
          },
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'AI Mentor could not respond.');

      await onSaveMessage('assistant', data.reply, activeTopic);
    } catch (err) {
      setChatError(err instanceof Error ? err.message : 'Unable to send message.');
    } finally {
      setSending(false);
    }
  };

  const generateBlueprint = async () => {
    setLoadingBlueprint(true);
    setBlueprintError(null);
    try {
      const res = await fetch('/api/mentor/blueprint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetRole: profile.targetRole,
          skillLevel,
          interests: profile.careerInterests || [],
          currentSkills: profile.skills || [],
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not generate career blueprint.');
      setBlueprint(data);
    } catch (err) {
      setBlueprintError(err instanceof Error ? err.message : 'Blueprint generation failed.');
    } finally {
      setLoadingBlueprint(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Mentor Header */}
      <section className="rounded-3xl border border-slate-200/80 dark:border-white/10 bg-white/80 dark:bg-[#111629]/85 backdrop-blur-md p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl overflow-hidden border border-violet-500/30 shrink-0">
            <ResilientImage
              src={GENERATED_ASSETS.mentorAvatar}
              alt="CareerOS AI Mentor Avatar"
              className="w-full h-full object-cover"
              fallbackTitle="AI Mentor"
            />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold font-display text-slate-900 dark:text-white">
              AI Career Mentor
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5">
              Personal guidance for {profile.targetRole || 'your career path'} · Tailored to your skills and streak
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <select
            value={skillLevel}
            onChange={(e) => setSkillLevel(e.target.value as 'beginner' | 'intermediate' | 'advanced')}
            aria-label="Current skill level"
            className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#181E36] text-xs font-medium text-slate-800 dark:text-slate-200"
          >
            <option value="beginner">Beginner Level</option>
            <option value="intermediate">Intermediate Level</option>
            <option value="advanced">Advanced Level</option>
          </select>
          <button
            onClick={generateBlueprint}
            disabled={loadingBlueprint}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 text-white text-xs font-semibold inline-flex items-center gap-2 transition-all disabled:opacity-60 whitespace-nowrap"
          >
            {loadingBlueprint ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            <span>Generate Career Blueprint</span>
          </button>
        </div>
      </section>

      {/* Optional Structured Blueprint Output */}
      {blueprintError && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-sm text-rose-500 dark:text-rose-300">
          {blueprintError}
        </div>
      )}

      {blueprint && (
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl border border-violet-500/30 bg-white/85 dark:bg-[#111629]/90 p-6 space-y-6"
        >
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-lg font-bold font-display text-slate-900 dark:text-white">
              Personalized Blueprint for {profile.targetRole || 'Your Next Role'}
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400 capitalize">
              {skillLevel} track
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {(blueprint.careerPaths || []).map((path, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] space-y-1.5"
              >
                <div className="flex items-center gap-2 text-xs font-semibold text-violet-600 dark:text-violet-400">
                  <Compass className="w-4 h-4" />
                  <span>Path {idx + 1}</span>
                </div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">{path.title}</div>
                <p className="text-xs text-slate-600 dark:text-slate-300">{path.fitReason}</p>
                <div className="text-[11px] font-mono text-blue-600 dark:text-blue-400 pt-1">
                  {path.salaryOrDemandNote}
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                <Briefcase className="w-4 h-4 text-blue-500" />
                <span>Priority Skill Sequence</span>
              </div>
              <div className="space-y-2">
                {(blueprint.skillRoadmap || []).map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.02]"
                  >
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-slate-900 dark:text-white">{item.skill}</span>
                      <span className="font-mono text-violet-600 dark:text-violet-400">{item.weekTarget}</span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{item.outcome}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                <FolderGit2 className="w-4 h-4 text-violet-500" />
                <span>Matched Portfolio Projects</span>
              </div>
              <div className="space-y-2">
                {(blueprint.projectIdeas || []).map((proj, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.02]"
                  >
                    <div className="text-xs font-semibold text-slate-900 dark:text-white">{proj.title}</div>
                    <div className="text-[11px] font-mono text-blue-600 dark:text-blue-400 mt-0.5">{proj.stack}</div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{proj.impact}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-200 dark:border-white/10">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-white mb-2">
                <FileText className="w-4 h-4 text-emerald-500" />
                <span>Resume Upgrades</span>
              </div>
              <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 list-disc pl-4">
                {(blueprint.resumeTips || []).map((tip, i) => (
                  <li key={i}>{tip}</li>
                ))}
              </ul>
            </div>
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-white mb-2">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <span>Interview Prep Focus</span>
              </div>
              <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 list-disc pl-4">
                {(blueprint.interviewFocus || []).map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </motion.section>
      )}

      {/* Interactive Chat Workspace */}
      <section className="rounded-3xl border border-slate-200/80 dark:border-white/10 bg-white/80 dark:bg-[#111629]/85 backdrop-blur-md p-5 sm:p-6 space-y-4">
        {/* Topic Filter Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {TOPICS.map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTopic(t.id)}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-medium transition-colors whitespace-nowrap ${
                activeTopic === t.id
                  ? 'bg-violet-600 text-white'
                  : 'bg-slate-100 dark:bg-white/[0.05] text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Message History */}
        <div
          ref={scrollRef}
          className="h-[360px] overflow-y-auto pr-1 space-y-3 border-y border-slate-100 dark:border-white/10 py-4"
        >
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto space-y-3">
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                Ask anything about careers, internships, projects, or resumes
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Try one of these prompts to start your personalized coaching thread:
              </p>
              <div className="flex flex-wrap justify-center gap-2 pt-1">
                {TOPICS.slice(0, 3).map((t) => (
                  <button
                    key={t.id}
                    onClick={() => sendMessage(t.prompt)}
                    className="px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 hover:border-violet-500/40 text-xs text-slate-700 dark:text-slate-200 transition-colors text-left"
                  >
                    {t.prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                    msg.role === 'user'
                      ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white'
                      : 'bg-slate-100 dark:bg-white/[0.06] text-slate-800 dark:text-slate-100 border border-slate-200/70 dark:border-white/10'
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            ))
          )}

          {sending && (
            <div className="flex justify-start">
              <div className="rounded-2xl px-4 py-3 bg-slate-100 dark:bg-white/[0.06] border border-slate-200/70 dark:border-white/10 text-xs text-slate-500 dark:text-slate-400 inline-flex items-center gap-2">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-violet-500" />
                <span>Mentor is thinking...</span>
              </div>
            </div>
          )}
        </div>

        {chatError && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-500 dark:text-rose-300">
            {chatError}
          </div>
        )}

        {/* Quick Prompts Row */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {TOPICS.map((t) => (
            <button
              key={t.id}
              onClick={() => sendMessage(t.prompt)}
              disabled={sending}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 hover:border-violet-500/40 text-[11px] text-slate-600 dark:text-slate-300 whitespace-nowrap shrink-0 transition-colors"
            >
              Ask: {t.label}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="flex items-center gap-2.5"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask your AI Career Mentor anything..."
            maxLength={2000}
            className="flex-1 min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.04] text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            className="min-h-[48px] px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>
      </section>
    </div>
  );
}
