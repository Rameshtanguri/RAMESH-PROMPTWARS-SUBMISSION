export interface UserPublicProfile {
  uid: string;
  displayName: string;
  college?: string;
  major?: string;
  graduationYear?: number;
  targetRole?: string;
  careerInterests?: string[];
  skills?: string[];
  xp: number;
  level: number;
  streak: number;
  longestStreak?: number;
  punctualityScore: number;
  totalStudyMinutes?: number;
  completedCourses?: string[];
  earnedBadges?: string[];
  leaderboardOptIn: boolean;
  futureSelfVision?: string;
  lastActiveDate?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface UserPrivateInfo {
  uid: string;
  email: string;
  remindersEnabled: boolean;
  dailyGoalMinutes: number;
  theme: 'dark' | 'light';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type TaskCategory = 'study' | 'class' | 'project' | 'interview' | 'habit' | 'deadline';
export type TaskPriority = 'high' | 'medium' | 'low';

export interface CareerTask {
  id: string;
  uid: string;
  title: string;
  category: TaskCategory;
  scheduledTime: string;
  dueDate: string;
  durationMinutes: number;
  priority: TaskPriority;
  completed: boolean;
  completedOnTime: boolean;
  xpReward: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface DisciplineHabit {
  id: string;
  uid: string;
  title: string;
  targetTime: string;
  category: 'morning' | 'study' | 'health' | 'career';
  streak: number;
  completedDates: string[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface StudySessionLog {
  id: string;
  uid: string;
  subject: string;
  date: string;
  minutes: number;
  onTime: boolean;
  xpEarned: number;
  createdAt?: unknown;
}

export interface RoadmapProgress {
  uid: string;
  completedSteps: string[];
  currentStage: string;
  targetTimelineMonths: number;
  updatedAt?: unknown;
}

export interface AcademyProgress {
  uid: string;
  completedLessonIds: string[];
  completedChallengeDates: string[];
  quizScores: Record<string, number>;
  updatedAt?: unknown;
}

export interface MentorMessage {
  id: string;
  uid: string;
  role: 'user' | 'assistant';
  content: string;
  topic: string;
  createdAt?: unknown;
}

export interface AcademyLesson {
  id: string;
  title: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  durationMinutes: number;
  xp: number;
  summary: string;
  keyTakeaways: string[];
  practicePrompt: string;
}

export interface AcademyQuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface AcademyModule {
  id: string;
  category: string;
  tagline: string;
  badgeTitle: string;
  dailyChallenge: string;
  lessons: AcademyLesson[];
  quiz: AcademyQuizQuestion[];
}

export interface RoadmapStage {
  id: string;
  order: number;
  title: string;
  subtitle: string;
  milestones: { id: string; label: string; xp: number }[];
}

export interface AchievementBadge {
  id: string;
  name: string;
  description: string;
  criteria: string;
}

export const GENERATED_ASSETS = {
  mentorAvatar: '/src/assets/images/mentor_companion_avatar_1796321044592.jpg',
  futureSelfVision: '/src/assets/images/future_self_vision_1796321045647.jpg',
  academyHero: '/src/assets/images/academy_hero_visual_1796321045607.jpg',
  badgeEmblem: '/src/assets/images/badge_milestone_emblem_1796321046931.jpg',
};

export const DAILY_QUOTES = [
  'Your competition is not other students. It is the version of you from yesterday.',
  'One focused hour today can change your tomorrow.',
  'Do not wait for motivation. Build discipline.',
  'Being on time is respecting your future.',
  'Small promises kept daily create big achievements.',
  'Consistency beats temporary motivation.',
];

export const DISCIPLINE_MESSAGES = [
  'Being on time is respecting your future.',
  'Small promises kept daily create big achievements.',
  'Consistency beats temporary motivation.',
  'Missed a block? Zero guilt. Reset the clock and win the very next 25 minutes.',
];

export const ACHIEVEMENT_BADGES: AchievementBadge[] = [
  {
    id: 'early-bird',
    name: 'Early Bird',
    description: 'Complete a scheduled study block or habit on time before 09:00.',
    criteria: 'Punctuality & Morning Start',
  },
  {
    id: 'focus-master',
    name: 'Focus Master',
    description: 'Log 60+ minutes of deep uninterrupted study sessions.',
    criteria: '60+ Focus Minutes',
  },
  {
    id: 'consistency-champion',
    name: 'Consistency Champion',
    description: 'Maintain an active daily discipline streak of 3+ days.',
    criteria: '3+ Day Streak',
  },
  {
    id: 'skill-explorer',
    name: 'Skill Explorer',
    description: 'Complete at least 3 lessons inside the Skill Development Academy.',
    criteria: '3 Academy Lessons',
  },
  {
    id: 'future-ready',
    name: 'Future Ready',
    description: 'Define your Future Self vision and complete 3 Career Roadmap milestones.',
    criteria: 'Roadmap & Vision Active',
  },
  {
    id: 'deadline-destroyer',
    name: 'Deadline Destroyer',
    description: 'Achieve 85%+ punctuality score while finishing scheduled tasks.',
    criteria: '85%+ Punctuality',
  },
];

export const ACADEMY_MODULES: AcademyModule[] = [
  {
    id: 'programming',
    category: 'Programming (C, C++, Java, Python)',
    tagline: 'Core syntax, memory mental models, OOP, and clean algorithmic problem solving.',
    badgeTitle: 'Core Coder Certificate',
    dailyChallenge: 'Solve 2 array two-pointer problems in Python or C++ without peeking at solutions.',
    lessons: [
      {
        id: 'prog-1',
        title: 'C & C++ Memory, Pointers, and Complexity',
        level: 'Beginner',
        durationMinutes: 20,
        xp: 40,
        summary: 'Understand stack vs heap allocation, pointer references, and why O(n) beats O(n^2) in coding tests.',
        keyTakeaways: [
          'Stack frames clean up automatically; heap allocations require ownership discipline.',
          'Analyze worst-case time complexity before writing nested loops.',
          'Use C++ STL vectors and unordered_map for clean, fast competitive coding.',
        ],
        practicePrompt: 'Write a function in C++ or Python that finds two numbers summing to target in O(n) time.',
      },
      {
        id: 'prog-2',
        title: 'Java OOP Architecture & Clean Collections',
        level: 'Intermediate',
        durationMinutes: 25,
        xp: 50,
        summary: 'Master interfaces, composition over inheritance, HashMaps, and exception boundaries used in enterprise internships.',
        keyTakeaways: [
          'Program to interfaces so components remain swappable and testable.',
          'Override equals() and hashCode() together when storing objects in Sets or Maps.',
          'Keep methods focused on one clear responsibility.',
        ],
        practicePrompt: 'Design a StudentTask class with priority comparison using Comparable or Comparator.',
      },
      {
        id: 'prog-3',
        title: 'Pythonic Data Pipelines & Async Patterns',
        level: 'Advanced',
        durationMinutes: 30,
        xp: 60,
        summary: 'Write expressive generators, type-annotated services, and concurrent async I/O workers.',
        keyTakeaways: [
          'Generators stream large datasets with constant memory footprint.',
          'Type hints catch contract bugs early with mypy or Pyright.',
          'Use asyncio.gather for parallel API fetches rather than sequential loops.',
        ],
        practicePrompt: 'Build a small async script that validates 5 URLs concurrently and reports latency.',
      },
    ],
    quiz: [
      {
        question: 'What is the average lookup time complexity of a hash map (unordered_map / dict)?',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
        correctIndex: 0,
        explanation: 'Hash maps compute bucket indices directly via hashing, yielding O(1) average lookup.',
      },
      {
        question: 'Which design principle improves flexibility over deep inheritance trees?',
        options: ['Global mutable state', 'Composition over inheritance', 'Hardcoding concrete classes', 'Deep 6-level subclasses'],
        correctIndex: 1,
        explanation: 'Composition lets objects combine modular behaviors without brittle base-class coupling.',
      },
    ],
  },
  {
    id: 'web-dev',
    category: 'Web Development',
    tagline: 'Modern React, TypeScript, accessible CSS architecture, REST APIs, and production deployment.',
    badgeTitle: 'Full-Stack Builder Badge',
    dailyChallenge: 'Build a responsive card grid with keyboard focus states and zero horizontal overflow.',
    lessons: [
      {
        id: 'web-1',
        title: 'Semantic HTML, Responsive Grid & CSS Discipline',
        level: 'Beginner',
        durationMinutes: 20,
        xp: 40,
        summary: 'Structure accessible landmarks, mobile-first breakpoints, and clean spacing scales.',
        keyTakeaways: [
          'Use native button and anchor tags for reliable keyboard navigation.',
          'Constrain reading measures to 65-75ch for effortless scanning.',
          'Design mobile-first, then expand cleanly into multi-column desktop grids.',
        ],
        practicePrompt: 'Convert a div-heavy card into semantic article, header, and button elements.',
      },
      {
        id: 'web-2',
        title: 'React State Architecture & TypeScript Contracts',
        level: 'Intermediate',
        durationMinutes: 25,
        xp: 50,
        summary: 'Keep state normalized, avoid prop-drilling clutter, and model discriminated API states cleanly.',
        keyTakeaways: [
          'Model loading, empty, error, and populated states explicitly.',
          'Derive computed values during render instead of duplicating state.',
          'Type API payloads cleanly with TypeScript interfaces.',
        ],
        practicePrompt: 'Refactor a component to derive completion percentage instead of storing it separately.',
      },
      {
        id: 'web-3',
        title: 'Full-Stack APIs, Auth & Performance Profiling',
        level: 'Advanced',
        durationMinutes: 30,
        xp: 60,
        summary: 'Design secure backend endpoints, enforce server-side validation, and optimize Core Web Vitals.',
        keyTakeaways: [
          'Validate every request payload on the server, never trust client inputs alone.',
          'Protect secrets exclusively in server environment variables.',
          'Animate only compositor properties (transform, opacity) for smooth 60fps UI.',
        ],
        practicePrompt: 'Add input validation and structured HTTP error messages to an Express POST route.',
      },
    ],
    quiz: [
      {
        question: 'Which CSS properties are safest to animate at 60fps without triggering layout reflows?',
        options: ['width and height', 'top and margin', 'transform and opacity', 'padding and border-width'],
        correctIndex: 2,
        explanation: 'transform and opacity run on the GPU compositor thread, avoiding costly layout recalculations.',
      },
      {
        question: 'Where must third-party API secrets always remain?',
        options: ['In React component state', 'In server-side environment variables', 'In localStorage', 'In index.html meta tags'],
        correctIndex: 1,
        explanation: 'Secrets belong strictly on the server so they are never shipped in browser bundles.',
      },
    ],
  },
  {
    id: 'ai',
    category: 'Artificial Intelligence',
    tagline: 'Prompt engineering, LLM application architecture, structured outputs, and AI ethics.',
    badgeTitle: 'AI Engineer Certificate',
    dailyChallenge: 'Design a JSON schema prompt that extracts 3 actionable study steps from lecture notes.',
    lessons: [
      {
        id: 'ai-1',
        title: 'LLM Foundations, Tokens & Context Windows',
        level: 'Beginner',
        durationMinutes: 20,
        xp: 40,
        summary: 'Understand how large language models predict tokens, manage context windows, and reduce hallucinations.',
        keyTakeaways: [
          'Context is finite; pass concise, relevant facts instead of raw noisy logs.',
          'System instructions define persona, constraints, and output format.',
          'Grounding responses in real user data creates reliable product experiences.',
        ],
        practicePrompt: 'Write a crisp system instruction for a study coach that refuses to overwhelm the student.',
      },
      {
        id: 'ai-2',
        title: 'Structured JSON Outputs & Tool Calling',
        level: 'Intermediate',
        durationMinutes: 25,
        xp: 50,
        summary: 'Force deterministic JSON schemas so your UI renders AI recommendations reliably.',
        keyTakeaways: [
          'Define explicit responseSchema types for arrays, enums, and nested objects.',
          'Always handle upstream model errors gracefully in the UI.',
          'Pair AI generation with user-editable state so the student stays in control.',
        ],
        practicePrompt: 'Draft a JSON schema for a weekly skill roadmap with title, hours, and milestone.',
      },
      {
        id: 'ai-3',
        title: 'Evaluating AI Workflows & Retrieval Grounding',
        level: 'Advanced',
        durationMinutes: 30,
        xp: 60,
        summary: 'Build evaluation rubrics, retrieval-augmented context pipelines, and latency-aware UX.',
        keyTakeaways: [
          'Measure helpfulness, factual accuracy, and actionability across test prompts.',
          'Stream or show progressive feedback when reasoning takes longer than 1 second.',
          'Log user feedback to refine prompt templates systematically.',
        ],
        practicePrompt: 'Create 5 evaluation test cases for an AI resume bullet reviewer.',
      },
    ],
    quiz: [
      {
        question: 'Why do production AI apps use structured response schemas?',
        options: ['To increase random creativity', 'To guarantee predictable JSON shapes for UI rendering', 'To disable error handling', 'To avoid server routes'],
        correctIndex: 1,
        explanation: 'Schemas enforce typed JSON structures so frontend components never break on unexpected prose.',
      },
      {
        question: 'What is the best practice when an upstream AI request fails?',
        options: ['Return fake hardcoded responses silently', 'Surface a clear error state and retry action', 'Crash the entire browser tab', 'Hide all UI buttons'],
        correctIndex: 1,
        explanation: 'Transparent error handling helps users recover cleanly without misleading simulated answers.',
      },
    ],
  },
  {
    id: 'communication',
    category: 'Communication Skills',
    tagline: 'Structured speaking, active listening, crisp async writing, and confident presentation.',
    badgeTitle: 'Clear Communicator Badge',
    dailyChallenge: 'Explain one technical project you built in 45 seconds using Problem -> Action -> Impact.',
    lessons: [
      {
        id: 'comm-1',
        title: 'The PREP Framework for Crisp Answers',
        level: 'Beginner',
        durationMinutes: 15,
        xp: 35,
        summary: 'Point, Reason, Example, Point: stop rambling in classes, team standups, and interviews.',
        keyTakeaways: [
          'Lead with your headline conclusion in the first sentence.',
          'Support with one concrete reason and one real example.',
          'Pause for 1 second instead of filling silence with filler words.',
        ],
        practicePrompt: 'Record or write a 60-word PREP answer to "Why do you want this internship?"',
      },
      {
        id: 'comm-2',
        title: 'High-Signal Async Updates & Cold Outreach',
        level: 'Intermediate',
        durationMinutes: 20,
        xp: 45,
        summary: 'Write emails, Slack standups, and LinkedIn DMs that busy engineers actually read and answer.',
        keyTakeaways: [
          'Use scannable subject lines and keep cold messages under 120 words.',
          'Show genuine proof of work before asking for a referral or coffee chat.',
          'Make the next step effortless (e.g., 15-minute call or link to demo).',
        ],
        practicePrompt: 'Draft a 90-word cold outreach message to an alumni engineer at your target company.',
      },
      {
        id: 'comm-3',
        title: 'Persuasive Demo Storytelling',
        level: 'Advanced',
        durationMinutes: 25,
        xp: 55,
        summary: 'Present hackathon and capstone projects by starting with user pain rather than library lists.',
        keyTakeaways: [
          'Show the working user flow within the first 20 seconds.',
          'Translate technical choices into measurable user benefits.',
          'Prepare concise answers for trade-off questions.',
        ],
        practicePrompt: 'Outline a 2-minute demo script for your top portfolio project.',
      },
    ],
    quiz: [
      {
        question: 'In the PREP speaking framework, what comes first?',
        options: ['Background history', 'Your main Point', 'Every technical library used', 'Apologizing for time'],
        correctIndex: 1,
        explanation: 'Leading with your clear Point immediately anchors the listener.',
      },
    ],
  },
  {
    id: 'english',
    category: 'English Speaking',
    tagline: 'Fluency habits, pronunciation clarity, workplace vocabulary, and natural sentence rhythm.',
    badgeTitle: 'Fluent Speaker Certificate',
    dailyChallenge: 'Read 1 tech article paragraph aloud at calm pace, focusing on clear word endings.',
    lessons: [
      {
        id: 'eng-1',
        title: 'Clarity Over Speed: Pace & Pausing',
        level: 'Beginner',
        durationMinutes: 15,
        xp: 35,
        summary: 'Confidence comes from steady pacing and intentional pauses, not speaking fast.',
        keyTakeaways: [
          'Slow down by 15% when explaining technical concepts.',
          'Breathe at punctuation boundaries to sound composed.',
          'Practice shadowing short 30-second native speaker clips daily.',
        ],
        practicePrompt: 'Speak aloud for 60 seconds describing what you studied today without rushing.',
      },
      {
        id: 'eng-2',
        title: 'Professional Vocabulary for Standups & Interviews',
        level: 'Intermediate',
        durationMinutes: 20,
        xp: 45,
        summary: 'Replace vague phrases with crisp action verbs and collaborative phrasing.',
        keyTakeaways: [
          'Use clear phrases like "The root cause was..." or "To optimize latency, I..."',
          'Ask clarifying questions naturally: "Just to confirm, are we prioritizing..."',
          'Build a personal phrase bank of 20 workplace expressions.',
        ],
        practicePrompt: 'Rewrite 3 casual sentences into clear professional interview phrasing.',
      },
      {
        id: 'eng-3',
        title: 'Thinking Directly in English Under Pressure',
        level: 'Advanced',
        durationMinutes: 25,
        xp: 55,
        summary: 'Eliminate mental translation lag during live Q&A and group discussions.',
        keyTakeaways: [
          'Narrate small daily actions silently in English to build reflex fluency.',
          'Use transitional bridges ("That is a great question; from my experience...") to buy thinking time.',
          'Focus on message clarity rather than chasing perfection.',
        ],
        practicePrompt: 'Answer an impromptu question ("What is a skill you improved recently?") for 90 seconds.',
      },
    ],
    quiz: [
      {
        question: 'What most improves listener comprehension during a technical interview?',
        options: ['Speaking as fast as possible', 'Steady pacing with brief pauses at key ideas', 'Using rare obscure words', 'Never asking clarifying questions'],
        correctIndex: 1,
        explanation: 'Steady pacing and clean pauses make your reasoning effortless to follow.',
      },
    ],
  },
  {
    id: 'aptitude',
    category: 'Aptitude and Reasoning',
    tagline: 'Quantitative speed, logical puzzles, probability, and campus placement test strategies.',
    badgeTitle: 'Sharp Analyst Badge',
    dailyChallenge: 'Solve 5 percentage & ratio word problems in under 6 minutes with zero calculator.',
    lessons: [
      {
        id: 'apt-1',
        title: 'Percentages, Ratios & Mental Estimation',
        level: 'Beginner',
        durationMinutes: 20,
        xp: 40,
        summary: 'Master fraction equivalents (1/8 = 12.5%, 1/6 = 16.67%) to solve placement math twice as fast.',
        keyTakeaways: [
          'Convert clunky percentages to fractions immediately.',
          'Estimate bounds first to eliminate wrong multiple-choice options quickly.',
          'Track time per question: skip and return if stuck past 75 seconds.',
        ],
        practicePrompt: 'Convert 12.5%, 37.5%, 66.67%, and 83.33% into simplified fractions.',
      },
      {
        id: 'apt-2',
        title: 'Time, Work, Speed & Probability Core',
        level: 'Intermediate',
        durationMinutes: 25,
        xp: 50,
        summary: 'Use LCM unit-work shortcuts and complementary probability (1 - P(none)) reliably.',
        keyTakeaways: [
          'Assume total work equals the LCM of given days to avoid messy fractions.',
          'Relative speed adds when moving opposite, subtracts in same direction.',
          'Complementary counting solves "at least one" probability problems cleanly.',
        ],
        practicePrompt: 'If A finishes a task in 6 days and B in 12 days, how many days together?',
      },
      {
        id: 'apt-3',
        title: 'Logical Deductions & Seating Arrangements',
        level: 'Advanced',
        durationMinutes: 25,
        xp: 55,
        summary: 'Anchor fixed constraints first and branch cleanly on multi-condition reasoning grids.',
        keyTakeaways: [
          'Draw clean directional diagrams instead of holding conditions in memory.',
          'Lock absolute clues before testing conditional branches.',
          'Re-verify every clue against your final arrangement.',
        ],
        practicePrompt: 'Solve one 6-person circular seating puzzle using step-by-step constraint elimination.',
      },
    ],
    quiz: [
      {
        question: 'If A completes a project in 6 days and B in 12 days, how fast do they finish together?',
        options: ['3 days', '4 days', '5 days', '9 days'],
        correctIndex: 1,
        explanation: 'Total work = 12 units. A does 2/day, B does 1/day. Combined = 3/day -> 12/3 = 4 days.',
      },
    ],
  },
  {
    id: 'interview',
    category: 'Interview Preparation',
    tagline: 'STAR behavioral storytelling, live coding narration, and system design fundamentals.',
    badgeTitle: 'Interview Ready Certificate',
    dailyChallenge: 'Write one complete STAR story about overcoming a tight deadline or team conflict.',
    lessons: [
      {
        id: 'int-1',
        title: 'Mastering the STAR Behavioral Framework',
        level: 'Beginner',
        durationMinutes: 20,
        xp: 45,
        summary: 'Situation, Task, Action, Result: prepare 5 versatile stories that answer 90% of HR questions.',
        keyTakeaways: [
          'Spend 60% of your answer on YOUR specific Actions, not background.',
          'Quantify the Result whenever possible (time saved, bugs reduced, score improved).',
          'Include what you learned if the story involves a mistake.',
        ],
        practicePrompt: 'Write out a STAR story for "Tell me about a time you handled a tough deadline."',
      },
      {
        id: 'int-2',
        title: 'Thinking Aloud in Technical Coding Rounds',
        level: 'Intermediate',
        durationMinutes: 25,
        xp: 55,
        summary: 'Turn silent coding into a collaborative engineering conversation interviewers love.',
        keyTakeaways: [
          'Clarify constraints and edge cases before typing code.',
          'State a brute-force baseline first, then optimize deliberately.',
          'Walk through a concrete test case line-by-line at the end.',
        ],
        practicePrompt: 'Explain your brute-force and optimal approach for detecting duplicates in an array.',
      },
      {
        id: 'int-3',
        title: 'Internship System Design & Smart Questions',
        level: 'Advanced',
        durationMinutes: 30,
        xp: 65,
        summary: 'Discuss APIs, caching, database indexing, and ask insightful closing questions.',
        keyTakeaways: [
          'Start with requirements, data flow, and core entities before scaling details.',
          'Know why indexes speed up reads and add modest write overhead.',
          'Ask interviewers about mentorship, 90-day intern impact, and engineering culture.',
        ],
        practicePrompt: 'Sketch the API endpoints and database schema for a URL shortener.',
      },
    ],
    quiz: [
      {
        question: 'Which part of a STAR behavioral answer should receive the most time?',
        options: ['Situation', 'Task', 'Action', 'Company history'],
        correctIndex: 2,
        explanation: 'Interviewers hire you for the Actions and decisions YOU personally executed.',
      },
    ],
  },
  {
    id: 'leadership',
    category: 'Leadership and Teamwork',
    tagline: 'Ownership mindset, hackathon coordination, conflict resolution, and reliable follow-through.',
    badgeTitle: 'Team Catalyst Badge',
    dailyChallenge: 'Check in with a teammate or classmate today and unblock one shared task.',
    lessons: [
      {
        id: 'lead-1',
        title: 'Extreme Ownership & Reliable Execution',
        level: 'Beginner',
        durationMinutes: 15,
        xp: 35,
        summary: 'Become the person every club, hackathon team, and manager trusts to deliver on schedule.',
        keyTakeaways: [
          'Flag blockers early instead of disappearing before deadlines.',
          'Under-promise slightly and over-deliver consistently.',
          'Summarize decisions in writing after every team meeting.',
        ],
        practicePrompt: 'Write a clean 4-bullet meeting recap template for your next group project.',
      },
      {
        id: 'lead-2',
        title: 'Running Effective Student Teams & Sprints',
        level: 'Intermediate',
        durationMinutes: 20,
        xp: 45,
        summary: 'Split ambiguous group assignments into clear owners, interfaces, and checkpoints.',
        keyTakeaways: [
          'Assign every task one clear owner and one due date.',
          'Define API or design contracts early so teammates work in parallel.',
          'Celebrate small shipped milestones to keep momentum high.',
        ],
        practicePrompt: 'Break a 2-week class project into 4 parallel workstreams.',
      },
      {
        id: 'lead-3',
        title: 'Constructive Feedback & Calm Conflict Resolution',
        level: 'Advanced',
        durationMinutes: 25,
        xp: 55,
        summary: 'Address missed commitments or technical disagreements respectfully without drama.',
        keyTakeaways: [
          'Critique the behavior or code, never the person.',
          'Use "I noticed X, and the impact on our deadline is Y—how can we adjust?"',
          'Listen to understand constraints before proposing fixes.',
        ],
        practicePrompt: 'Draft a respectful check-in message for a teammate behind on a shared deliverable.',
      },
    ],
    quiz: [
      {
        question: 'What prevents last-minute panic in student group projects?',
        options: ['Waiting until night before submission', 'Assigning one owner per task with early checkpoints', 'Avoiding written agreements', 'Doing everyone else work silently'],
        correctIndex: 1,
        explanation: 'Clear single ownership and early milestones catch delays days before submission.',
      },
    ],
  },
  {
    id: 'resume',
    category: 'Resume Building',
    tagline: 'ATS-friendly single-page layout, impact-driven XYZ bullets, and portfolio proof links.',
    badgeTitle: 'Placement Ready Resume Badge',
    dailyChallenge: 'Rewrite 1 weak resume bullet into "Accomplished [X] as measured by [Y] by doing [Z]".',
    lessons: [
      {
        id: 'res-1',
        title: 'Clean Single-Page Structure & ATS Rules',
        level: 'Beginner',
        durationMinutes: 15,
        xp: 40,
        summary: 'Eliminate multi-column graphics and skill-percentage bars that confuse recruiter parsers.',
        keyTakeaways: [
          'Use a crisp 1-column layout with standard headings: Education, Skills, Projects, Experience.',
          'Include clickable GitHub, live demo, and LinkedIn links.',
          'Keep it strictly 1 page as a student or new grad.',
        ],
        practicePrompt: 'Audit your current resume header to ensure email, phone, GitHub, and portfolio work.',
      },
      {
        id: 'res-2',
        title: 'Writing Google XYZ Impact Bullets',
        level: 'Intermediate',
        durationMinutes: 25,
        xp: 50,
        summary: 'Transform passive duty descriptions into quantified engineering outcomes.',
        keyTakeaways: [
          'Start every bullet with a strong action verb (Built, Automated, Reduced, Designed).',
          'Include numbers: latency cut by 40%, 120+ active users, 95% test coverage.',
          'Tailor top 3 skills to match the internship job description.',
        ],
        practicePrompt: 'Upgrade "Worked on a React website" into a quantified XYZ bullet.',
      },
      {
        id: 'res-3',
        title: 'Portfolio Proof & Project Framing',
        level: 'Advanced',
        durationMinutes: 25,
        xp: 55,
        summary: 'Make your 2-3 flagship projects stand out above generic tutorial clones.',
        keyTakeaways: [
          'Replace generic clones with real solved problems or custom datasets.',
          'Add a crisp README with architecture diagram, setup steps, and screenshots.',
          'Prepare a 60-second walkthrough for every project listed.',
        ],
        practicePrompt: 'Write a 3-sentence project summary highlighting problem, architecture, and outcome.',
      },
    ],
    quiz: [
      {
        question: 'Which resume bullet format communicates the strongest engineering impact?',
        options: ['List of duties with no metrics', 'Accomplished X as measured by Y by doing Z', 'Paragraph essay of 150 words', 'Skill rating bars like Java 80%'],
        correctIndex: 1,
        explanation: 'The XYZ formula pairs clear ownership with measurable impact and technical execution.',
      },
    ],
  },
];

export const CAREER_ROADMAP_STAGES: RoadmapStage[] = [
  {
    id: 'discover',
    order: 1,
    title: 'Discover Yourself',
    subtitle: 'Clarify your strengths, curiosity areas, and ideal work style.',
    milestones: [
      { id: 'disc-1', label: 'Define 3 core career interests in your profile', xp: 40 },
      { id: 'disc-2', label: 'Complete an AI Career Mentor discovery chat', xp: 45 },
    ],
  },
  {
    id: 'choose',
    order: 2,
    title: 'Choose Your Career',
    subtitle: 'Lock in a primary target role and realistic 6-month direction.',
    milestones: [
      { id: 'choose-1', label: 'Set your target role and graduation timeline', xp: 40 },
      { id: 'choose-2', label: 'Generate a personalized AI career blueprint', xp: 50 },
    ],
  },
  {
    id: 'learn',
    order: 3,
    title: 'Learn Skills',
    subtitle: 'Build fundamentals across programming, AI, communication, and aptitude.',
    milestones: [
      { id: 'learn-1', label: 'Finish 3 Skill Development Academy lessons', xp: 60 },
      { id: 'learn-2', label: 'Pass 2 Academy knowledge quizzes at 100%', xp: 60 },
    ],
  },
  {
    id: 'projects',
    order: 4,
    title: 'Build Projects',
    subtitle: 'Ship real deployed projects that prove your engineering capability.',
    milestones: [
      { id: 'proj-1', label: 'Complete 1 end-to-end capstone project with live link', xp: 80 },
      { id: 'proj-2', label: 'Write clean documentation and architecture notes', xp: 50 },
    ],
  },
  {
    id: 'resume',
    order: 5,
    title: 'Create Resume',
    subtitle: 'Craft a crisp single-page ATS resume using XYZ impact bullets.',
    milestones: [
      { id: 'res-m1', label: 'Complete the Resume Building module in Academy', xp: 50 },
      { id: 'res-m2', label: 'Review 3 project bullets with the AI Career Mentor', xp: 55 },
    ],
  },
  {
    id: 'interviews',
    order: 6,
    title: 'Practice Interviews',
    subtitle: 'Rehearse DSA coding, STAR stories, and spoken English clarity.',
    milestones: [
      { id: 'int-m1', label: 'Prepare 5 STAR behavioral stories', xp: 60 },
      { id: 'int-m2', label: 'Run a mock interview drill with AI Mentor', xp: 70 },
    ],
  },
  {
    id: 'apply',
    order: 7,
    title: 'Apply for Internships',
    subtitle: 'Execute consistent weekly applications and alumni outreach.',
    milestones: [
      { id: 'app-1', label: 'Send 5 targeted internship or outreach applications', xp: 75 },
      { id: 'app-2', label: 'Track follow-ups on time in Discipline Mode', xp: 60 },
    ],
  },
  {
    id: 'ready',
    order: 8,
    title: 'Become Career Ready',
    subtitle: 'Operate with daily discipline, confidence, and verifiable proof of skill.',
    milestones: [
      { id: 'ready-1', label: 'Maintain 85%+ punctuality and a 7-day habit streak', xp: 100 },
      { id: 'ready-2', label: 'Write your 6-month Future Self commitment', xp: 80 },
    ],
  },
];

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getPast7Days(): { date: string; label: string }[] {
  const days: { date: string; label: string }[] = [];
  for (let i = 6; i >= 0; i--) {
    const dt = new Date();
    dt.setDate(dt.getDate() - i);
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    const d = String(dt.getDate()).padStart(2, '0');
    const label = dt.toLocaleDateString('en-US', { weekday: 'short' });
    days.push({ date: `${y}-${m}-${d}`, label });
  }
  return days;
}

export function computeLevel(xp: number): number {
  return Math.max(1, Math.floor(xp / 250) + 1);
}

export function xpIntoCurrentLevel(xp: number): { current: number; needed: number; pct: number } {
  const current = xp % 250;
  const needed = 250;
  return { current, needed, pct: Math.round((current / needed) * 100) };
}
