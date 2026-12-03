import { useState } from 'react';
import { signInWithPopup } from 'firebase/auth';
import { motion } from 'motion/react';
import { ArrowRight, CheckCircle2, Compass, ShieldCheck, Sun, Moon } from 'lucide-react';
import { auth, googleProvider } from '../lib/firebase';
import { GENERATED_ASSETS } from '../data/careerData';
import { ResilientImage } from './ResilientImage';

interface AuthGateProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
}

export function AuthGate({ theme, onToggleTheme }: AuthGateProps) {
  const [signingIn, setSigningIn] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGoogleSignIn = async () => {
    setSigningIn(true);
    setError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to sign in right now.';
      if (msg.includes('popup-closed-by-user')) {
        setError('Sign-in popup was closed. Tap Continue with Google when ready.');
      } else {
        setError(msg);
      }
    } finally {
      setSigningIn(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#090B14] text-slate-900 dark:text-slate-100 flex flex-col">
      <header className="max-w-7xl w-full mx-auto px-6 py-5 flex items-center justify-between gap-8">
        <div className="text-xl font-extrabold font-display tracking-tight whitespace-nowrap shrink-0 bg-gradient-to-r from-violet-500 to-blue-500 bg-clip-text text-transparent">
          CareerOS
        </div>
        <button
          onClick={onToggleTheme}
          aria-label="Toggle color theme"
          className="min-h-[44px] min-w-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111629] text-slate-700 dark:text-slate-300 hover:border-violet-500/40 transition-colors flex items-center gap-2 text-xs font-medium whitespace-nowrap shrink-0"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
        </button>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8 lg:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <motion.section
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-6 flex flex-col justify-center space-y-6"
        >
          <p className="text-xs font-semibold uppercase tracking-wider text-violet-600 dark:text-violet-400">
            Personal Career Operating System
          </p>
          <h1 className="text-4xl sm:text-5xl font-extrabold font-display leading-tight tracking-tight text-balance">
            Do not just dream about your future.{' '}
            <span className="bg-gradient-to-r from-violet-500 via-indigo-400 to-blue-500 bg-clip-text text-transparent">
              Build it daily.
            </span>
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-300 max-w-xl leading-relaxed">
            Built for ambitious students ready to replace procrastination with daily discipline, master industry skills, and follow an AI-guided path to internships and placements.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            {[
              'Discipline Mode & Punctuality Score',
              'AI Career Mentor & Resume Upgrades',
              '9-Track Skill Development Academy',
              '8-Stage Roadmap & Future Self Vision',
            ].map((item) => (
              <div
                key={item}
                className="flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-200"
              >
                <CheckCircle2 className="w-4 h-4 text-blue-500 shrink-0" />
                <span>{item}</span>
              </div>
            ))}
          </div>

          <div className="pt-2 space-y-3">
            <button
              onClick={handleGoogleSignIn}
              disabled={signingIn}
              className="min-h-[48px] px-6 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 text-white font-semibold text-sm inline-flex items-center justify-center gap-2.5 shadow-lg shadow-violet-600/20 transition-all active:scale-[0.98] disabled:opacity-60 whitespace-nowrap"
            >
              <Compass className="w-4 h-4" />
              <span>{signingIn ? 'Signing in...' : 'Continue with Google'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>Your tasks, streaks, roadmap, and mentor chats sync securely to your cloud profile.</span>
            </div>
            {error && (
              <div
                role="alert"
                className="p-3 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-300 text-xs"
              >
                {error}
              </div>
            )}
          </div>
        </motion.section>

        <motion.section
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-6 flex"
        >
          <div className="relative w-full min-h-[340px] lg:h-full rounded-3xl overflow-hidden border border-slate-200 dark:border-white/10 bg-[#111629]">
            <ResilientImage
              src={GENERATED_ASSETS.futureSelfVision}
              alt="Young software engineer overlooking twilight skyline representing 6-month career readiness"
              className="w-full h-full object-cover"
              fallbackTitle="Meet Your Future Self"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent flex flex-col justify-end p-6 sm:p-8">
              <p className="text-xs font-medium text-blue-300 mb-1.5">
                Meet Your Future Self · 6-Month Horizon
              </p>
              <p className="text-lg sm:text-xl font-bold font-display text-white text-balance">
                &ldquo;Imagine where you could be 6 months from today if you never stopped improving.&rdquo;
              </p>
            </div>
          </div>
        </motion.section>
      </main>
    </div>
  );
}
