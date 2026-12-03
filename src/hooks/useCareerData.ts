import { useEffect, useState, useCallback, useRef } from 'react';
import { User } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  AcademyProgress,
  CareerTask,
  computeLevel,
  DisciplineHabit,
  getTodayISO,
  MentorMessage,
  RoadmapProgress,
  StudySessionLog,
  TaskCategory,
  TaskPriority,
  UserPrivateInfo,
  UserPublicProfile,
} from '../data/careerData';

export interface MilestoneEvent {
  id: string;
  title: string;
  subtitle: string;
  xpBonus?: number;
}

export function useCareerData(user: User | null) {
  const [profile, setProfile] = useState<UserPublicProfile | null>(null);
  const [privateInfo, setPrivateInfo] = useState<UserPrivateInfo | null>(null);
  const [tasks, setTasks] = useState<CareerTask[]>([]);
  const [habits, setHabits] = useState<DisciplineHabit[]>([]);
  const [studyLogs, setStudyLogs] = useState<StudySessionLog[]>([]);
  const [roadmap, setRoadmap] = useState<RoadmapProgress | null>(null);
  const [academy, setAcademy] = useState<AcademyProgress | null>(null);
  const [mentorChats, setMentorChats] = useState<MentorMessage[]>([]);
  const [leaderboard, setLeaderboard] = useState<UserPublicProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [milestoneToast, setMilestoneToast] = useState<MilestoneEvent | null>(null);
  const previousLevelRef = useRef<number | null>(null);
  const bootstrappingRef = useRef(false);

  const dismissMilestone = useCallback(() => setMilestoneToast(null), []);

  // Bootstrap starter records for brand-new verified users
  const ensureStarterData = useCallback(async (currentUser: User) => {
    if (bootstrappingRef.current) return;
    bootstrappingRef.current = true;
    const uid = currentUser.uid;
    const today = getTodayISO();

    try {
      const userRef = doc(db, 'users', uid);
      const userSnap = await getDoc(userRef);

      if (!userSnap.exists()) {
        const batch = writeBatch(db);
        const displayName = (currentUser.displayName || 'Student Builder').slice(0, 80);

        batch.set(userRef, {
          uid,
          displayName,
          college: 'Tech & Innovation Institute',
          major: 'Computer Science & Engineering',
          graduationYear: 2027,
          targetRole: 'Full-Stack & AI Engineer',
          careerInterests: ['Artificial Intelligence', 'Web Development', 'Product Engineering'],
          skills: ['Python', 'TypeScript', 'React', 'Communication'],
          xp: 120,
          level: 1,
          streak: 1,
          longestStreak: 1,
          punctualityScore: 92,
          totalStudyMinutes: 45,
          completedCourses: [],
          earnedBadges: ['early-bird'],
          leaderboardOptIn: true,
          futureSelfVision:
            'In 6 months, I will ship 3 production projects, stay consistent for 100+ focus hours, and walk into internship interviews calm and ready.',
          lastActiveDate: today,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        batch.set(doc(db, 'users', uid, 'private', 'info'), {
          uid,
          email: (currentUser.email || '').slice(0, 160),
          remindersEnabled: true,
          dailyGoalMinutes: 120,
          theme: 'dark',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        batch.set(doc(db, 'roadmapProgress', uid), {
          uid,
          completedSteps: ['disc-1'],
          currentStage: 'discover',
          targetTimelineMonths: 6,
          updatedAt: serverTimestamp(),
        });

        batch.set(doc(db, 'academyProgress', uid), {
          uid,
          completedLessonIds: [],
          completedChallengeDates: [],
          quizScores: {},
          updatedAt: serverTimestamp(),
        });

        const starterTasks: Omit<CareerTask, 'id'>[] = [
          {
            uid,
            title: 'Morning DSA warm-up: 2 array problems',
            category: 'study',
            scheduledTime: '08:30',
            dueDate: today,
            durationMinutes: 45,
            priority: 'high',
            completed: false,
            completedOnTime: false,
            xpReward: 50,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          },
          {
            uid,
            title: 'Attend Software Engineering lecture on time',
            category: 'class',
            scheduledTime: '10:30',
            dueDate: today,
            durationMinutes: 60,
            priority: 'medium',
            completed: false,
            completedOnTime: false,
            xpReward: 35,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          },
          {
            uid,
            title: 'Refine 1 XYZ bullet on internship resume',
            category: 'deadline',
            scheduledTime: '17:00',
            dueDate: today,
            durationMinutes: 30,
            priority: 'high',
            completed: false,
            completedOnTime: false,
            xpReward: 45,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          },
        ];

        starterTasks.forEach((task) => {
          const ref = doc(collection(db, 'tasks'));
          batch.set(ref, task);
        });

        const starterHabits: Omit<DisciplineHabit, 'id'>[] = [
          {
            uid,
            title: 'Start first study block before 09:00',
            targetTime: '08:45',
            category: 'morning',
            streak: 1,
            completedDates: [],
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          },
          {
            uid,
            title: '25-minute distraction-free coding sprint',
            targetTime: '16:00',
            category: 'study',
            streak: 1,
            completedDates: [],
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          },
          {
            uid,
            title: 'Speak or write 1 technical summary in English',
            targetTime: '20:00',
            category: 'career',
            streak: 1,
            completedDates: [],
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          },
        ];

        starterHabits.forEach((habit) => {
          const ref = doc(collection(db, 'habits'));
          batch.set(ref, habit);
        });

        const logRef = doc(collection(db, 'studyLogs'));
        batch.set(logRef, {
          uid,
          subject: 'Career Foundations',
          date: today,
          minutes: 45,
          onTime: true,
          xpEarned: 45,
          createdAt: serverTimestamp(),
        });

        await batch.commit();
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${uid}`);
    } finally {
      bootstrappingRef.current = false;
    }
  }, []);

  useEffect(() => {
    if (!user) {
      setProfile(null);
      setPrivateInfo(null);
      setTasks([]);
      setHabits([]);
      setStudyLogs([]);
      setRoadmap(null);
      setAcademy(null);
      setMentorChats([]);
      setLeaderboard([]);
      setLoading(false);
      previousLevelRef.current = null;
      return;
    }

    setLoading(true);
    let active = true;
    const uid = user.uid;

    ensureStarterData(user).catch(() => {});

    const unsubProfile = onSnapshot(
      doc(db, 'users', uid),
      (snap) => {
        if (!active) return;
        if (snap.exists()) {
          const data = snap.data() as UserPublicProfile;
          if (previousLevelRef.current !== null && data.level > previousLevelRef.current) {
            setMilestoneToast({
              id: `lvl-${data.level}-${Date.now()}`,
              title: `Level ${data.level} Unlocked`,
              subtitle: 'Your daily discipline just compounded into a new CareerOS rank.',
              xpBonus: 250,
            });
          }
          previousLevelRef.current = data.level;
          setProfile(data);
        }
        setLoading(false);
      },
      (err) => handleFirestoreError(err, OperationType.GET, `users/${uid}`)
    );

    const unsubPrivate = onSnapshot(
      doc(db, 'users', uid, 'private', 'info'),
      (snap) => {
        if (!active) return;
        if (snap.exists()) {
          setPrivateInfo(snap.data() as UserPrivateInfo);
        }
      },
      (err) => handleFirestoreError(err, OperationType.GET, `users/${uid}/private/info`)
    );

    const unsubTasks = onSnapshot(
      query(collection(db, 'tasks'), where('uid', '==', uid)),
      (snap) => {
        if (!active) return;
        const rows = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<CareerTask, 'id'>),
        }));
        rows.sort((a, b) => a.dueDate.localeCompare(b.dueDate) || a.scheduledTime.localeCompare(b.scheduledTime));
        setTasks(rows);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'tasks')
    );

    const unsubHabits = onSnapshot(
      query(collection(db, 'habits'), where('uid', '==', uid)),
      (snap) => {
        if (!active) return;
        setHabits(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<DisciplineHabit, 'id'>) })));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'habits')
    );

    const unsubLogs = onSnapshot(
      query(collection(db, 'studyLogs'), where('uid', '==', uid), limit(60)),
      (snap) => {
        if (!active) return;
        setStudyLogs(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<StudySessionLog, 'id'>) })));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'studyLogs')
    );

    const unsubRoadmap = onSnapshot(
      doc(db, 'roadmapProgress', uid),
      (snap) => {
        if (!active) return;
        if (snap.exists()) {
          setRoadmap(snap.data() as RoadmapProgress);
        }
      },
      (err) => handleFirestoreError(err, OperationType.GET, `roadmapProgress/${uid}`)
    );

    const unsubAcademy = onSnapshot(
      doc(db, 'academyProgress', uid),
      (snap) => {
        if (!active) return;
        if (snap.exists()) {
          setAcademy(snap.data() as AcademyProgress);
        }
      },
      (err) => handleFirestoreError(err, OperationType.GET, `academyProgress/${uid}`)
    );

    const unsubChats = onSnapshot(
      query(collection(db, 'mentorChats'), where('uid', '==', uid), limit(60)),
      (snap) => {
        if (!active) return;
        const msgs = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<MentorMessage, 'id'>),
        }));
        msgs.sort((a, b) => {
          const aMs = (a.createdAt as { toMillis?: () => number } | undefined)?.toMillis?.() ?? Date.now();
          const bMs = (b.createdAt as { toMillis?: () => number } | undefined)?.toMillis?.() ?? Date.now();
          return aMs - bMs;
        });
        setMentorChats(msgs);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'mentorChats')
    );

    const unsubLeaderboard = onSnapshot(
      query(collection(db, 'users'), where('leaderboardOptIn', '==', true), limit(25)),
      (snap) => {
        if (!active) return;
        const rows = snap.docs.map((d) => d.data() as UserPublicProfile);
        rows.sort((a, b) => (b.xp || 0) - (a.xp || 0));
        setLeaderboard(rows.slice(0, 10));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'users')
    );

    return () => {
      active = false;
      unsubProfile();
      unsubPrivate();
      unsubTasks();
      unsubHabits();
      unsubLogs();
      unsubRoadmap();
      unsubAcademy();
      unsubChats();
      unsubLeaderboard();
    };
  }, [user, ensureStarterData]);

  // Helper to award XP + badges cleanly
  const awardProgress = useCallback(
    async (xpDelta: number, extra?: Partial<UserPublicProfile>, newBadgeId?: string) => {
      if (!user || !profile) return;
      const nextXp = Math.max(0, (profile.xp || 0) + xpDelta);
      const nextLevel = computeLevel(nextXp);
      const existingBadges = profile.earnedBadges || [];
      const earnedBadges =
        newBadgeId && !existingBadges.includes(newBadgeId) && existingBadges.length < 20
          ? [...existingBadges, newBadgeId]
          : existingBadges;

      if (newBadgeId && !existingBadges.includes(newBadgeId)) {
        setMilestoneToast({
          id: `badge-${newBadgeId}-${Date.now()}`,
          title: 'Achievement Badge Unlocked',
          subtitle: `You earned a new CareerOS badge for consistent execution.`,
          xpBonus: xpDelta,
        });
      }

      try {
        await updateDoc(doc(db, 'users', user.uid), {
          ...extra,
          xp: nextXp,
          level: nextLevel,
          earnedBadges,
          lastActiveDate: getTodayISO(),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `users/${user.uid}`);
      }
    },
    [user, profile]
  );

  const addTask = useCallback(
    async (input: {
      title: string;
      category: TaskCategory;
      scheduledTime: string;
      dueDate: string;
      durationMinutes: number;
      priority: TaskPriority;
      xpReward?: number;
    }) => {
      if (!user) return;
      try {
        await addDoc(collection(db, 'tasks'), {
          uid: user.uid,
          title: input.title.trim().slice(0, 140),
          category: input.category,
          scheduledTime: input.scheduledTime.slice(0, 20),
          dueDate: input.dueDate.slice(0, 20),
          durationMinutes: Math.min(480, Math.max(5, Math.round(input.durationMinutes))),
          priority: input.priority,
          completed: false,
          completedOnTime: false,
          xpReward: Math.min(500, Math.max(10, Math.round(input.xpReward ?? 40))),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, 'tasks');
      }
    },
    [user]
  );

  const toggleTask = useCallback(
    async (task: CareerTask) => {
      if (!user || !profile) return;
      const nextCompleted = !task.completed;
      const now = new Date();
      const nowTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const today = getTodayISO();
      const isOnTime =
        nextCompleted &&
        (task.dueDate > today || (task.dueDate === today && (!task.scheduledTime || nowTime <= task.scheduledTime)));

      try {
        await updateDoc(doc(db, 'tasks', task.id), {
          completed: nextCompleted,
          completedOnTime: isOnTime,
          updatedAt: serverTimestamp(),
        });

        const currentPunctuality = profile.punctualityScore ?? 85;
        const nextPunctuality = nextCompleted
          ? Math.min(100, Math.round(currentPunctuality + (isOnTime ? 2 : 0.5)))
          : currentPunctuality;

        const isEarly = nextCompleted && now.getHours() < 9;
        const badgeToGrant =
          isEarly && !(profile.earnedBadges || []).includes('early-bird')
            ? 'early-bird'
            : nextPunctuality >= 85 && !(profile.earnedBadges || []).includes('deadline-destroyer')
            ? 'deadline-destroyer'
            : undefined;

        await awardProgress(
          nextCompleted ? task.xpReward : -task.xpReward,
          { punctualityScore: nextPunctuality },
          badgeToGrant
        );
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `tasks/${task.id}`);
      }
    },
    [user, profile, awardProgress]
  );

  const deleteTask = useCallback(async (taskId: string) => {
    try {
      await deleteDoc(doc(db, 'tasks', taskId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `tasks/${taskId}`);
    }
  }, []);

  const addHabit = useCallback(
    async (input: { title: string; targetTime: string; category: DisciplineHabit['category'] }) => {
      if (!user) return;
      try {
        await addDoc(collection(db, 'habits'), {
          uid: user.uid,
          title: input.title.trim().slice(0, 100),
          targetTime: input.targetTime.slice(0, 20),
          category: input.category,
          streak: 0,
          completedDates: [],
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, 'habits');
      }
    },
    [user]
  );

  const toggleHabitToday = useCallback(
    async (habit: DisciplineHabit) => {
      if (!user || !profile) return;
      const today = getTodayISO();
      const alreadyDone = habit.completedDates.includes(today);
      const nextDates = alreadyDone
        ? habit.completedDates.filter((d) => d !== today)
        : [...habit.completedDates, today].slice(-90);
      const nextStreak = alreadyDone ? Math.max(0, habit.streak - 1) : habit.streak + 1;

      try {
        await updateDoc(doc(db, 'habits', habit.id), {
          completedDates: nextDates,
          streak: nextStreak,
          updatedAt: serverTimestamp(),
        });

        const nextUserStreak = Math.max(profile.streak || 0, nextStreak);
        const badgeToGrant =
          nextUserStreak >= 3 && !(profile.earnedBadges || []).includes('consistency-champion')
            ? 'consistency-champion'
            : undefined;

        await awardProgress(
          alreadyDone ? -25 : 25,
          {
            streak: nextUserStreak,
            longestStreak: Math.max(profile.longestStreak || 0, nextUserStreak),
          },
          badgeToGrant
        );
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `habits/${habit.id}`);
      }
    },
    [user, profile, awardProgress]
  );

  const deleteHabit = useCallback(async (habitId: string) => {
    try {
      await deleteDoc(doc(db, 'habits', habitId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `habits/${habitId}`);
    }
  }, []);

  const logStudySession = useCallback(
    async (subject: string, minutes: number, onTime = true) => {
      if (!user || !profile) return;
      const cleanMins = Math.min(600, Math.max(1, Math.round(minutes)));
      const xpEarned = Math.min(500, cleanMins * 2);

      try {
        await addDoc(collection(db, 'studyLogs'), {
          uid: user.uid,
          subject: subject.trim().slice(0, 100) || 'Deep Focus',
          date: getTodayISO(),
          minutes: cleanMins,
          onTime,
          xpEarned,
          createdAt: serverTimestamp(),
        });

        const nextTotal = (profile.totalStudyMinutes || 0) + cleanMins;
        const badgeToGrant =
          nextTotal >= 60 && !(profile.earnedBadges || []).includes('focus-master')
            ? 'focus-master'
            : undefined;

        await awardProgress(
          xpEarned,
          {
            totalStudyMinutes: nextTotal,
            punctualityScore: onTime
              ? Math.min(100, Math.round((profile.punctualityScore ?? 85) + 1))
              : profile.punctualityScore,
          },
          badgeToGrant
        );
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, 'studyLogs');
      }
    },
    [user, profile, awardProgress]
  );

  const toggleLessonComplete = useCallback(
    async (lessonId: string, xpReward: number, moduleBadgeCategory?: string) => {
      if (!user || !academy || !profile) return;
      const exists = academy.completedLessonIds.includes(lessonId);
      const nextLessons = exists
        ? academy.completedLessonIds.filter((id) => id !== lessonId)
        : [...academy.completedLessonIds, lessonId].slice(0, 100);

      try {
        await setDoc(
          doc(db, 'academyProgress', user.uid),
          {
            uid: user.uid,
            completedLessonIds: nextLessons,
            completedChallengeDates: academy.completedChallengeDates || [],
            quizScores: academy.quizScores || {},
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );

        const nextCourses =
          moduleBadgeCategory &&
          !exists &&
          !(profile.completedCourses || []).includes(moduleBadgeCategory)
            ? [...(profile.completedCourses || []), moduleBadgeCategory].slice(0, 30)
            : profile.completedCourses || [];

        const badgeToGrant =
          nextLessons.length >= 3 && !(profile.earnedBadges || []).includes('skill-explorer')
            ? 'skill-explorer'
            : undefined;

        await awardProgress(
          exists ? -xpReward : xpReward,
          { completedCourses: nextCourses },
          badgeToGrant
        );
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `academyProgress/${user.uid}`);
      }
    },
    [user, academy, profile, awardProgress]
  );

  const saveQuizScore = useCallback(
    async (moduleId: string, scorePct: number) => {
      if (!user || !academy) return;
      const nextScores = { ...(academy.quizScores || {}), [moduleId]: scorePct };
      try {
        await updateDoc(doc(db, 'academyProgress', user.uid), {
          quizScores: nextScores,
          updatedAt: serverTimestamp(),
        });
        if (scorePct >= 75) {
          await awardProgress(50);
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `academyProgress/${user.uid}`);
      }
    },
    [user, academy, awardProgress]
  );

  const completeDailyChallenge = useCallback(
    async (challengeKey: string) => {
      if (!user || !academy) return;
      const key = `${getTodayISO()}-${challengeKey}`;
      const list = academy.completedChallengeDates || [];
      if (list.includes(key)) return;
      try {
        await updateDoc(doc(db, 'academyProgress', user.uid), {
          completedChallengeDates: [...list, key].slice(-60),
          updatedAt: serverTimestamp(),
        });
        await awardProgress(45);
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `academyProgress/${user.uid}`);
      }
    },
    [user, academy, awardProgress]
  );

  const toggleRoadmapStep = useCallback(
    async (stepId: string, stageId: string, xpReward: number) => {
      if (!user || !roadmap || !profile) return;
      const exists = roadmap.completedSteps.includes(stepId);
      const nextSteps = exists
        ? roadmap.completedSteps.filter((id) => id !== stepId)
        : [...roadmap.completedSteps, stepId].slice(0, 64);

      try {
        await updateDoc(doc(db, 'roadmapProgress', user.uid), {
          completedSteps: nextSteps,
          currentStage: stageId.slice(0, 60),
          updatedAt: serverTimestamp(),
        });

        const badgeToGrant =
          nextSteps.length >= 3 && !(profile.earnedBadges || []).includes('future-ready')
            ? 'future-ready'
            : undefined;

        await awardProgress(exists ? -xpReward : xpReward, undefined, badgeToGrant);
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `roadmapProgress/${user.uid}`);
      }
    },
    [user, roadmap, profile, awardProgress]
  );

  const updateProfileSettings = useCallback(
    async (
      publicUpdates: Partial<UserPublicProfile>,
      privateUpdates?: Partial<UserPrivateInfo>
    ) => {
      if (!user) return;
      try {
        if (Object.keys(publicUpdates).length > 0) {
          await updateDoc(doc(db, 'users', user.uid), {
            ...publicUpdates,
            updatedAt: serverTimestamp(),
          });
        }
        if (privateUpdates && Object.keys(privateUpdates).length > 0) {
          await updateDoc(doc(db, 'users', user.uid, 'private', 'info'), {
            ...privateUpdates,
            updatedAt: serverTimestamp(),
          });
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `users/${user.uid}`);
      }
    },
    [user]
  );

  const saveMentorMessage = useCallback(
    async (role: 'user' | 'assistant', content: string, topic: string) => {
      if (!user) return;
      try {
        await addDoc(collection(db, 'mentorChats'), {
          uid: user.uid,
          role,
          content: content.slice(0, 8000),
          topic: topic.slice(0, 60),
          createdAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, 'mentorChats');
      }
    },
    [user]
  );

  return {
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
    awardProgress,
  };
}
