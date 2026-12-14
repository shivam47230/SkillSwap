/**
 * SkillSwap Time-Bank Business Logic
 *
 * Pure state-transition functions and persistence helpers.
 * The UI never mutates credits, bookings, or ratings directly;
 * all mutations go through this module.
 */

export const STORAGE_KEY = 'skillswap_state_v1';
export const INITIAL_CREDITS = 10;
export const MAX_ACTIVE_BOOKINGS = 3;
export const LATE_CANCEL_WINDOW_MS = 2 * 60 * 60 * 1000;

export const CATEGORIES = [
  'Coding',
  'Design',
  'Data & Math',
  'Languages',
  'Music',
  'Career & Writing',
];

export const LEVELS = ['Beginner', 'Intermediate', 'Advanced'];
export const DURATIONS = [30, 60];

const MIN_MS = 60 * 1000;
const HOUR_MS = 60 * MIN_MS;
const DAY_MS = 24 * HOUR_MS;

function cloneState(state) {
  return JSON.parse(JSON.stringify(state));
}

function intervalsOverlap(startA, durationAMin, startB, durationBMin) {
  const endA = startA + durationAMin * MIN_MS;
  const endB = startB + durationBMin * MIN_MS;
  // Back-to-back sessions (endA === startB or endB === startA) are allowed.
  return startA < endB && startB < endA;
}

/**
 * Generates the deterministic fictional seed dataset relative to `nowMs`.
 * Every ledger entry reconciles 1:1 with bookings and refunds.
 */
export function createSeedState(nowMs = Date.now()) {
  // Round base anchor to the nearest minute so relative labels look clean
  const base = Math.floor(nowMs / MIN_MS) * MIN_MS;
  const sharedSlotTime = base + 20 * HOUR_MS;

  const members = [
    {
      id: 'aarav',
      name: 'Aarav Mehta',
      role: 'CS Sophomore · Web & CSS',
      initials: 'AM',
      accent: '#1B1F8A',
      bio: 'Loves clean CSS layouts and learning systems architecture.',
    },
    {
      id: 'diya',
      name: 'Diya Nair',
      role: 'Data Science Junior',
      initials: 'DN',
      accent: '#FF5A5F',
      bio: 'Practicing public speaking and linear algebra for ML.',
    },
    {
      id: 'kabir',
      name: 'Kabir Sharma',
      role: 'Product & Design Curious',
      initials: 'KS',
      accent: '#0F766E',
      bio: 'Exploring languages, resumes, and visual hierarchy.',
    },
    {
      id: 'meera',
      name: 'Meera Iyer',
      role: 'UI/UX & Python Mentor',
      initials: 'MI',
      accent: '#6D28D9',
      bio: 'Teaches Figma prototyping, typography, and Pandas data workflows.',
    },
    {
      id: 'rohan',
      name: 'Rohan Verma',
      role: 'Full-Stack Learner',
      initials: 'RV',
      accent: '#D97706',
      bio: 'Building full-stack React & UI design chops.',
    },
    {
      id: 'priya',
      name: 'Priya Kapoor',
      role: 'React, SQL & Music Mentor',
      initials: 'PK',
      accent: '#0369A1',
      bio: 'Frontend engineer and weekend fingerstyle guitarist.',
    },
    {
      id: 'vikram',
      name: 'Vikram Rao',
      role: 'Systems & Speaking Mentor',
      initials: 'VR',
      accent: '#BE123C',
      bio: 'Senior peer mentor for distributed systems and pitches.',
    },
    {
      id: 'zoya',
      name: 'Zoya Khan',
      role: 'ML, Career & Theory Mentor',
      initials: 'ZK',
      accent: '#047857',
      bio: 'Helps peers level up in math, resumes, and music theory.',
    },
  ];

  const offers = [
    {
      id: 'off-1',
      title: 'UI Prototyping in Figma',
      description: 'Interactive components, auto-layout, and clickable user flows in 60 minutes.',
      mentorId: 'meera',
      category: 'Design',
      level: 'Intermediate',
      duration: 60,
      cost: 3,
      slots: [
        { id: 'slot-101', startTime: base - 20 * MIN_MS }, // Booked by Rohan (started!)
        { id: 'slot-102', startTime: base - 1 * DAY_MS }, // Past unbooked
        { id: 'slot-103', startTime: base + 5.5 * HOUR_MS }, // Open, 5+ hrs away (3 credits)
        { id: 'slot-104', startTime: base + 2 * DAY_MS }, // Open
        { id: 'slot-105', startTime: base - 3 * DAY_MS }, // Completed by Zoya (rated 5)
      ],
    },
    {
      id: 'off-2',
      title: 'React Hooks & State Patterns',
      description: 'Custom hooks, reducer architecture, and avoiding stale closures.',
      mentorId: 'priya',
      category: 'Coding',
      level: 'Intermediate',
      duration: 60,
      cost: 2,
      slots: [
        { id: 'slot-201', startTime: base - 1 * DAY_MS }, // Completed by Rohan (unrated)
        { id: 'slot-202', startTime: base - 2 * DAY_MS }, // Completed by Vikram (rated 4)
        { id: 'slot-203', startTime: base + 3 * HOUR_MS }, // Open
        { id: 'slot-204', startTime: base + 3 * DAY_MS }, // Open
      ],
    },
    {
      id: 'off-3',
      title: 'Conversational Spanish Basics',
      description: 'Everyday greetings, pronunciation drills, and café roleplay.',
      mentorId: 'vikram',
      category: 'Languages',
      level: 'Beginner',
      duration: 30,
      cost: 1,
      slots: [
        { id: 'slot-301', startTime: base + 4 * HOUR_MS }, // Booked by Kabir (future booked)
        { id: 'slot-302', startTime: base + 1 * DAY_MS }, // Open
        { id: 'slot-303', startTime: base + 4 * DAY_MS }, // Open
      ],
    },
    {
      id: 'off-4',
      title: 'Python Data Cleaning with Pandas',
      description: 'Handle missing values, merges, and fast vectorized transforms.',
      mentorId: 'meera',
      category: 'Data & Math',
      level: 'Intermediate',
      duration: 60,
      cost: 3,
      slots: [
        { id: 'slot-401', startTime: base + 90 * MIN_MS }, // Open, ~90 min away (3 credits)
        { id: 'slot-402', startTime: base + 6 * HOUR_MS }, // Reopened from Vikram's cancel
        { id: 'slot-403', startTime: base + 2 * DAY_MS + 4 * HOUR_MS }, // Open
      ],
    },
    {
      id: 'off-5',
      title: 'System Design & Scaling 101',
      description: 'Load balancers, caching, sharding, and real interview architecture.',
      mentorId: 'vikram',
      category: 'Coding',
      level: 'Advanced',
      duration: 60,
      cost: 5,
      slots: [
        { id: 'slot-501', startTime: base + 1 * DAY_MS + 3 * HOUR_MS }, // Open
        { id: 'slot-502', startTime: base + 3 * DAY_MS + 3 * HOUR_MS }, // Open
        { id: 'slot-503', startTime: base + 5 * DAY_MS }, // Open
        { id: 'slot-504', startTime: base - 4 * DAY_MS + 3 * HOUR_MS }, // Completed by Priya (rated 5)
      ],
    },
    {
      id: 'off-6',
      title: 'Acoustic Fingerpicking Workshop',
      description: 'Travis picking fundamentals and clean chord transitions.',
      mentorId: 'priya',
      category: 'Music',
      level: 'Beginner',
      duration: 30,
      cost: 1,
      slots: [
        { id: 'slot-601', startTime: base + 1 * DAY_MS + 5 * HOUR_MS }, // Open
        { id: 'slot-602', startTime: base + 2 * DAY_MS + 5 * HOUR_MS }, // Open
        { id: 'slot-603', startTime: base - 3 * DAY_MS + 2 * HOUR_MS }, // Completed by Zoya (rated 5)
      ],
    },
    {
      id: 'off-7',
      title: 'Linear Algebra for ML',
      description: 'Eigenvalues, SVD intuition, and matrix calculus for neural nets.',
      mentorId: 'zoya',
      category: 'Data & Math',
      level: 'Advanced',
      duration: 60,
      cost: 4,
      slots: [
        { id: 'slot-701', startTime: base + 26 * HOUR_MS }, // Booked by Diya
        { id: 'slot-702', startTime: base + 50 * HOUR_MS }, // Booked by Priya -> Fully Booked!
      ],
    },
    {
      id: 'off-8',
      title: 'CSS Grid & Responsive Layouts',
      description: 'Build editorial grids that scale cleanly from 360px to desktop.',
      mentorId: 'aarav',
      category: 'Coding',
      level: 'Beginner',
      duration: 30,
      cost: 2,
      slots: [
        { id: 'slot-801', startTime: base + 26 * HOUR_MS }, // Open (Aarav's own offer)
        { id: 'slot-802', startTime: base + 3 * DAY_MS + 2 * HOUR_MS }, // Open
      ],
    },
    {
      id: 'off-9',
      title: 'Portfolio & Resume Critique',
      description: 'Line-by-line feedback to make your projects and impact stand out.',
      mentorId: 'zoya',
      category: 'Career & Writing',
      level: 'Intermediate',
      duration: 30,
      cost: 2,
      slots: [
        { id: 'slot-901', startTime: sharedSlotTime }, // Same start time as off-10 slot-1001
        { id: 'slot-902', startTime: base + 2 * DAY_MS }, // Booked by Kabir
        { id: 'slot-903', startTime: base + 5 * DAY_MS + 2 * HOUR_MS }, // Open
      ],
    },
    {
      id: 'off-10',
      title: 'SQL Query Optimization',
      description: 'Execution plans, composite indexes, and window functions.',
      mentorId: 'priya',
      category: 'Data & Math',
      level: 'Advanced',
      duration: 60,
      cost: 3,
      slots: [
        { id: 'slot-1001', startTime: sharedSlotTime }, // Same start time as off-9 slot-901
        { id: 'slot-1002', startTime: sharedSlotTime + 30 * MIN_MS }, // Back-to-back after slot-901
        { id: 'slot-1003', startTime: base + 7.5 * HOUR_MS }, // Open
      ],
    },
    {
      id: 'off-11',
      title: 'Typography & Visual Hierarchy',
      description: 'Pairing display typefaces, scale ratios, and contrast checks.',
      mentorId: 'meera',
      category: 'Design',
      level: 'Beginner',
      duration: 30,
      cost: 2,
      slots: [
        { id: 'slot-1101', startTime: base + 28 * HOUR_MS }, // Booked by Kabir
        { id: 'slot-1102', startTime: base + 4 * DAY_MS + 1 * HOUR_MS }, // Open
      ],
    },
    {
      id: 'off-12',
      title: 'Public Speaking & Pitch Polish',
      description: 'Structure a crisp 3-minute demo pitch with calm pacing.',
      mentorId: 'vikram',
      category: 'Career & Writing',
      level: 'Intermediate',
      duration: 30,
      cost: 2,
      slots: [
        { id: 'slot-1201', startTime: base - 2 * DAY_MS }, // Completed by Diya (rated 5)
        { id: 'slot-1202', startTime: base + 3 * DAY_MS + 4 * HOUR_MS }, // Open
        { id: 'slot-1203', startTime: base + 6 * DAY_MS }, // Open
      ],
    },
    {
      id: 'off-13',
      title: 'Music Theory & Chord Progressions',
      description: 'Intervals, seventh chords, and writing catchy progressions.',
      mentorId: 'zoya',
      category: 'Music',
      level: 'Intermediate',
      duration: 60,
      cost: 3,
      slots: [
        { id: 'slot-1301', startTime: base - 4 * DAY_MS }, // Completed by Vikram (rated 4)
        { id: 'slot-1302', startTime: base + 95 * MIN_MS }, // Open (~95 min away, 3 credits)
        { id: 'slot-1303', startTime: base + 4 * DAY_MS + 3 * HOUR_MS }, // Open
      ],
    },
    {
      id: 'off-14',
      title: 'French Pronunciation Lab',
      description: 'Nasal vowels, liaisons, and natural conversational cadence.',
      mentorId: 'priya',
      category: 'Languages',
      level: 'Beginner',
      duration: 30,
      cost: 1,
      slots: [
        { id: 'slot-1401', startTime: base + 12 * HOUR_MS }, // Open
        { id: 'slot-1402', startTime: base + 4 * DAY_MS + 5 * HOUR_MS }, // Open
      ],
    },
  ];

  const bookings = [
    {
      id: 'BK-1001',
      offerId: 'off-1',
      slotId: 'slot-101',
      learnerId: 'rohan',
      mentorId: 'meera',
      skillTitle: 'UI Prototyping in Figma',
      category: 'Design',
      startTime: base - 20 * MIN_MS,
      duration: 60,
      cost: 3,
      status: 'Booked',
      rating: null,
      createdAt: base - 1 * DAY_MS,
    },
    {
      id: 'BK-1002',
      offerId: 'off-2',
      slotId: 'slot-201',
      learnerId: 'rohan',
      mentorId: 'priya',
      skillTitle: 'React Hooks & State Patterns',
      category: 'Coding',
      startTime: base - 1 * DAY_MS,
      duration: 60,
      cost: 2,
      status: 'Completed',
      rating: null, // Rohan's completed, unrated session
      createdAt: base - 2 * DAY_MS,
      completedAt: base - 22 * HOUR_MS,
    },
    {
      id: 'BK-1003',
      offerId: 'off-2',
      slotId: 'slot-202',
      learnerId: 'vikram',
      mentorId: 'priya',
      skillTitle: 'React Hooks & State Patterns',
      category: 'Coding',
      startTime: base - 2 * DAY_MS,
      duration: 60,
      cost: 2,
      status: 'Completed',
      rating: 4,
      createdAt: base - 3 * DAY_MS,
      completedAt: base - 46 * HOUR_MS,
    },
    {
      id: 'BK-1004',
      offerId: 'off-3',
      slotId: 'slot-301',
      learnerId: 'kabir',
      mentorId: 'vikram',
      skillTitle: 'Conversational Spanish Basics',
      category: 'Languages',
      startTime: base + 4 * HOUR_MS,
      duration: 30,
      cost: 1,
      status: 'Booked',
      rating: null,
      createdAt: base - 12 * HOUR_MS,
    },
    {
      id: 'BK-1005',
      offerId: 'off-9',
      slotId: 'slot-902',
      learnerId: 'kabir',
      mentorId: 'zoya',
      skillTitle: 'Portfolio & Resume Critique',
      category: 'Career & Writing',
      startTime: base + 2 * DAY_MS,
      duration: 30,
      cost: 2,
      status: 'Booked',
      rating: null,
      createdAt: base - 8 * HOUR_MS,
    },
    {
      id: 'BK-1006',
      offerId: 'off-11',
      slotId: 'slot-1101',
      learnerId: 'kabir',
      mentorId: 'meera',
      skillTitle: 'Typography & Visual Hierarchy',
      category: 'Design',
      startTime: base + 28 * HOUR_MS,
      duration: 30,
      cost: 2,
      status: 'Booked',
      rating: null,
      createdAt: base - 6 * HOUR_MS,
    },
    {
      id: 'BK-1007',
      offerId: 'off-7',
      slotId: 'slot-701',
      learnerId: 'diya',
      mentorId: 'zoya',
      skillTitle: 'Linear Algebra for ML',
      category: 'Data & Math',
      startTime: base + 26 * HOUR_MS,
      duration: 60,
      cost: 4,
      status: 'Booked',
      rating: null,
      createdAt: base - 10 * HOUR_MS,
    },
    {
      id: 'BK-1008',
      offerId: 'off-7',
      slotId: 'slot-702',
      learnerId: 'priya',
      mentorId: 'zoya',
      skillTitle: 'Linear Algebra for ML',
      category: 'Data & Math',
      startTime: base + 50 * HOUR_MS,
      duration: 60,
      cost: 4,
      status: 'Booked',
      rating: null,
      createdAt: base - 5 * HOUR_MS,
    },
    {
      id: 'BK-1009',
      offerId: 'off-12',
      slotId: 'slot-1201',
      learnerId: 'diya',
      mentorId: 'vikram',
      skillTitle: 'Public Speaking & Pitch Polish',
      category: 'Career & Writing',
      startTime: base - 2 * DAY_MS,
      duration: 30,
      cost: 2,
      status: 'Completed',
      rating: 5,
      createdAt: base - 3 * DAY_MS,
      completedAt: base - 47 * HOUR_MS,
    },
    {
      id: 'BK-1010',
      offerId: 'off-4',
      slotId: 'slot-402',
      learnerId: 'vikram',
      mentorId: 'meera',
      skillTitle: 'Python Data Cleaning with Pandas',
      category: 'Data & Math',
      startTime: base + 6 * HOUR_MS,
      duration: 60,
      cost: 3,
      status: 'Cancelled',
      rating: null,
      createdAt: base - 14 * HOUR_MS,
      cancelledAt: base - 4 * HOUR_MS,
      refundAmount: 3,
    },
    {
      id: 'BK-1011',
      offerId: 'off-1',
      slotId: 'slot-105',
      learnerId: 'zoya',
      mentorId: 'meera',
      skillTitle: 'UI Prototyping in Figma',
      category: 'Design',
      startTime: base - 3 * DAY_MS,
      duration: 60,
      cost: 3,
      status: 'Completed',
      rating: 5,
      createdAt: base - 4 * DAY_MS,
      completedAt: base - 70 * HOUR_MS,
    },
    {
      id: 'BK-1012',
      offerId: 'off-6',
      slotId: 'slot-603',
      learnerId: 'zoya',
      mentorId: 'priya',
      skillTitle: 'Acoustic Fingerpicking Workshop',
      category: 'Music',
      startTime: base - 3 * DAY_MS + 2 * HOUR_MS,
      duration: 30,
      cost: 1,
      status: 'Completed',
      rating: 5,
      createdAt: base - 4 * DAY_MS,
      completedAt: base - 69 * HOUR_MS,
    },
    {
      id: 'BK-1013',
      offerId: 'off-13',
      slotId: 'slot-1301',
      learnerId: 'vikram',
      mentorId: 'zoya',
      skillTitle: 'Music Theory & Chord Progressions',
      category: 'Music',
      startTime: base - 4 * DAY_MS,
      duration: 60,
      cost: 3,
      status: 'Completed',
      rating: 4,
      createdAt: base - 5 * DAY_MS,
      completedAt: base - 94 * HOUR_MS,
    },
    {
      id: 'BK-1014',
      offerId: 'off-5',
      slotId: 'slot-504',
      learnerId: 'priya',
      mentorId: 'vikram',
      skillTitle: 'System Design & Scaling 101',
      category: 'Coding',
      startTime: base - 4 * DAY_MS + 3 * HOUR_MS,
      duration: 60,
      cost: 5,
      status: 'Completed',
      rating: 5,
      createdAt: base - 5 * DAY_MS,
      completedAt: base - 91 * HOUR_MS,
    },
  ];

  // Every booking has matching ledger entries; Aarav has 0 entries (10 credits, no history)
  const ledger = [
    { id: 'led-1', memberId: 'rohan', type: 'booking', amount: -3, bookingId: 'BK-1001', skill: 'UI Prototyping in Figma', date: base - 1 * DAY_MS },
    { id: 'led-2', memberId: 'rohan', type: 'booking', amount: -2, bookingId: 'BK-1002', skill: 'React Hooks & State Patterns', date: base - 2 * DAY_MS },
    { id: 'led-3', memberId: 'priya', type: 'earning', amount: 2, bookingId: 'BK-1002', skill: 'React Hooks & State Patterns', date: base - 22 * HOUR_MS },

    { id: 'led-4', memberId: 'vikram', type: 'booking', amount: -2, bookingId: 'BK-1003', skill: 'React Hooks & State Patterns', date: base - 3 * DAY_MS },
    { id: 'led-5', memberId: 'priya', type: 'earning', amount: 2, bookingId: 'BK-1003', skill: 'React Hooks & State Patterns', date: base - 46 * HOUR_MS },

    { id: 'led-6', memberId: 'kabir', type: 'booking', amount: -1, bookingId: 'BK-1004', skill: 'Conversational Spanish Basics', date: base - 12 * HOUR_MS },
    { id: 'led-7', memberId: 'kabir', type: 'booking', amount: -2, bookingId: 'BK-1005', skill: 'Portfolio & Resume Critique', date: base - 8 * HOUR_MS },
    { id: 'led-8', memberId: 'kabir', type: 'booking', amount: -2, bookingId: 'BK-1006', skill: 'Typography & Visual Hierarchy', date: base - 6 * HOUR_MS },

    { id: 'led-9', memberId: 'diya', type: 'booking', amount: -4, bookingId: 'BK-1007', skill: 'Linear Algebra for ML', date: base - 10 * HOUR_MS },
    { id: 'led-10', memberId: 'priya', type: 'booking', amount: -4, bookingId: 'BK-1008', skill: 'Linear Algebra for ML', date: base - 5 * HOUR_MS },

    { id: 'led-11', memberId: 'diya', type: 'booking', amount: -2, bookingId: 'BK-1009', skill: 'Public Speaking & Pitch Polish', date: base - 3 * DAY_MS },
    { id: 'led-12', memberId: 'vikram', type: 'earning', amount: 2, bookingId: 'BK-1009', skill: 'Public Speaking & Pitch Polish', date: base - 47 * HOUR_MS },

    { id: 'led-13', memberId: 'vikram', type: 'booking', amount: -3, bookingId: 'BK-1010', skill: 'Python Data Cleaning with Pandas', date: base - 14 * HOUR_MS },
    { id: 'led-14', memberId: 'vikram', type: 'refund', amount: 3, bookingId: 'BK-1010', skill: 'Python Data Cleaning with Pandas', date: base - 4 * HOUR_MS },

    { id: 'led-15', memberId: 'zoya', type: 'booking', amount: -3, bookingId: 'BK-1011', skill: 'UI Prototyping in Figma', date: base - 4 * DAY_MS },
    { id: 'led-16', memberId: 'meera', type: 'earning', amount: 3, bookingId: 'BK-1011', skill: 'UI Prototyping in Figma', date: base - 70 * HOUR_MS },

    { id: 'led-17', memberId: 'zoya', type: 'booking', amount: -1, bookingId: 'BK-1012', skill: 'Acoustic Fingerpicking Workshop', date: base - 4 * DAY_MS },
    { id: 'led-18', memberId: 'priya', type: 'earning', amount: 1, bookingId: 'BK-1012', skill: 'Acoustic Fingerpicking Workshop', date: base - 69 * HOUR_MS },

    { id: 'led-19', memberId: 'vikram', type: 'booking', amount: -3, bookingId: 'BK-1013', skill: 'Music Theory & Chord Progressions', date: base - 5 * DAY_MS },
    { id: 'led-20', memberId: 'zoya', type: 'earning', amount: 3, bookingId: 'BK-1013', skill: 'Music Theory & Chord Progressions', date: base - 94 * HOUR_MS },

    { id: 'led-21', memberId: 'priya', type: 'booking', amount: -5, bookingId: 'BK-1014', skill: 'System Design & Scaling 101', date: base - 5 * DAY_MS },
    { id: 'led-22', memberId: 'vikram', type: 'earning', amount: 5, bookingId: 'BK-1014', skill: 'System Design & Scaling 101', date: base - 91 * HOUR_MS },
  ];

  return {
    version: 1,
    selectedMemberId: 'aarav',
    darkMode: false,
    nextBookingNum: 1015,
    nextOfferNum: 15,
    nextSlotNum: 1500,
    nextLedgerNum: 23,
    members,
    offers,
    bookings,
    ledger,
  };
}

/**
 * Loads persisted state from localStorage or initializes seed data on first load.
 */
export function loadState(storage = typeof window !== 'undefined' ? window.localStorage : null, nowMs = Date.now()) {
  if (!storage) return createSeedState(nowMs);
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) {
      const seeded = createSeedState(nowMs);
      storage.setItem(STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.members) || !Array.isArray(parsed.offers)) {
      const seeded = createSeedState(nowMs);
      storage.setItem(STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    return parsed;
  } catch {
    const seeded = createSeedState(nowMs);
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify(seeded));
    } catch {
      // Ignore storage quota errors
    }
    return seeded;
  }
}

export function saveState(state, storage = typeof window !== 'undefined' ? window.localStorage : null) {
  if (!storage) return;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage write failure
  }
}

export function resetDemoState(storage = typeof window !== 'undefined' ? window.localStorage : null, nowMs = Date.now()) {
  const fresh = createSeedState(nowMs);
  saveState(fresh, storage);
  return fresh;
}

export function setSelectedMember(state, memberId) {
  const exists = state.members.some((m) => m.id === memberId);
  if (!exists) return state;
  return { ...state, selectedMemberId: memberId };
}

export function setDarkMode(state, darkMode) {
  return { ...state, darkMode: Boolean(darkMode) };
}

export function getMemberById(state, memberId) {
  return state.members.find((m) => m.id === memberId) || state.members[0];
}

/**
 * Always calculates balance directly from: INITIAL_CREDITS (10) + sum(ledger entries).
 */
export function calculateMemberBalance(state, memberId) {
  const ledgerSum = state.ledger
    .filter((entry) => entry.memberId === memberId)
    .reduce((acc, entry) => acc + entry.amount, 0);
  return INITIAL_CREDITS + ledgerSum;
}

export function getWalletSummary(state, memberId) {
  const entries = state.ledger
    .filter((entry) => entry.memberId === memberId)
    .slice()
    .sort((a, b) => b.date - a.date);
  const ledgerSum = entries.reduce((acc, entry) => acc + entry.amount, 0);
  const balance = INITIAL_CREDITS + ledgerSum;
  return {
    initial: INITIAL_CREDITS,
    ledgerSum,
    balance,
    formulaMatches: balance === INITIAL_CREDITS + ledgerSum,
    entries,
  };
}

export function getActiveBookingsCount(state, memberId) {
  return state.bookings.filter(
    (b) => b.learnerId === memberId && b.status === 'Booked'
  ).length;
}

/**
 * Computes derived offer statistics: average rating, rating count,
 * slot availability states, open future slot count, and Fully Booked flag.
 */
export function getOfferStats(state, offerId, nowMs = Date.now()) {
  const offer = state.offers.find((o) => o.id === offerId);
  if (!offer) return null;

  const ratedBookings = state.bookings.filter(
    (b) => b.offerId === offerId && b.status === 'Completed' && typeof b.rating === 'number'
  );
  const ratingCount = ratedBookings.length;
  const averageRating =
    ratingCount > 0
      ? Number((ratedBookings.reduce((sum, b) => sum + b.rating, 0) / ratingCount).toFixed(1))
      : null;

  const annotatedSlots = offer.slots
    .slice()
    .sort((a, b) => a.startTime - b.startTime)
    .map((slot) => {
      const activeOrDoneBooking = state.bookings.find(
        (b) =>
          b.offerId === offerId &&
          b.slotId === slot.id &&
          (b.status === 'Booked' || b.status === 'Completed')
      );
      let availability = 'open';
      if (activeOrDoneBooking) {
        availability = activeOrDoneBooking.status === 'Completed' ? 'completed' : 'booked';
      } else if (slot.startTime <= nowMs) {
        availability = 'past';
      }
      return {
        ...slot,
        availability,
        bookedById: activeOrDoneBooking ? activeOrDoneBooking.learnerId : null,
      };
    });

  const openSlots = annotatedSlots.filter((s) => s.availability === 'open');
  const openSlotsCount = openSlots.length;

  return {
    averageRating,
    ratingCount,
    annotatedSlots,
    openSlots,
    openSlotsCount,
    isFullyBooked: openSlotsCount === 0,
  };
}

/**
 * Filters and sorts marketplace offers.
 */
export function filterAndSortOffers(
  state,
  { search = '', category = 'All', level = 'All', sortBy = 'default' } = {},
  nowMs = Date.now()
) {
  const query = search.trim().toLowerCase();

  const enriched = state.offers
    .map((offer) => {
      const mentor = getMemberById(state, offer.mentorId);
      const stats = getOfferStats(state, offer.id, nowMs);
      return {
        ...offer,
        mentorName: mentor ? mentor.name : 'Unknown',
        mentorInitials: mentor ? mentor.initials : '?',
        mentorAccent: mentor ? mentor.accent : '#1B1F8A',
        ...stats,
      };
    })
    .filter((item) => {
      if (category !== 'All' && item.category !== category) return false;
      if (level !== 'All' && item.level !== level) return false;
      if (query) {
        const matchesTitle = item.title.toLowerCase().includes(query);
        const matchesMentor = item.mentorName.toLowerCase().includes(query);
        if (!matchesTitle && !matchesMentor) return false;
      }
      return true;
    });

  if (sortBy === 'cost-asc') {
    enriched.sort((a, b) => a.cost - b.cost || (b.averageRating || 0) - (a.averageRating || 0));
  } else if (sortBy === 'cost-desc') {
    enriched.sort((a, b) => b.cost - a.cost || (b.averageRating || 0) - (a.averageRating || 0));
  } else if (sortBy === 'rating-desc') {
    enriched.sort((a, b) => (b.averageRating ?? -1) - (a.averageRating ?? -1) || a.cost - b.cost);
  } else if (sortBy === 'rating-asc') {
    enriched.sort((a, b) => (a.averageRating ?? 99) - (b.averageRating ?? 99) || a.cost - b.cost);
  }

  return enriched;
}

/**
 * Books a slot on an offer for `memberId`, enforcing all 6 exact blocking reasons.
 */
export function bookSlot(state, { memberId, offerId, slotId }, nowMs = Date.now()) {
  const offer = state.offers.find((o) => o.id === offerId);
  if (!offer) {
    return { ok: false, error: 'Offer not found' };
  }

  const slot = offer.slots.find((s) => s.id === slotId);
  if (!slot) {
    return { ok: false, error: 'Slot not found' };
  }

  // 1. Own offer check
  if (offer.mentorId === memberId) {
    return { ok: false, error: 'You cannot book your own offer' };
  }

  // 2. Slot already booked check (Booked or Completed holds the slot; Cancelled reopens it)
  const existingHoldingBooking = state.bookings.find(
    (b) =>
      b.offerId === offerId &&
      b.slotId === slotId &&
      (b.status === 'Booked' || b.status === 'Completed')
  );
  if (existingHoldingBooking) {
    return { ok: false, error: 'Slot unavailable: already booked' };
  }

  // 3. Past slot check
  if (slot.startTime <= nowMs) {
    return { ok: false, error: 'Slot unavailable: time has passed' };
  }

  // 4. Max 3 active bookings check
  const activeBookings = state.bookings.filter(
    (b) => b.learnerId === memberId && b.status === 'Booked'
  );
  if (activeBookings.length >= MAX_ACTIVE_BOOKINGS) {
    return { ok: false, error: 'Booking limit reached: 3 active bookings' };
  }

  // 5. Credits check
  const balance = calculateMemberBalance(state, memberId);
  if (balance < offer.cost) {
    return { ok: false, error: 'Not enough credits' };
  }

  // 6. Overlapping active session check (back-to-back allowed; cancelled excluded)
  const hasOverlap = activeBookings.some((b) =>
    intervalsOverlap(slot.startTime, offer.duration, b.startTime, b.duration)
  );
  if (hasOverlap) {
    return { ok: false, error: 'You already have a session that overlaps this time' };
  }

  const nextState = cloneState(state);
  const bookingId = `BK-${nextState.nextBookingNum}`;
  nextState.nextBookingNum += 1;

  const newBooking = {
    id: bookingId,
    offerId: offer.id,
    slotId: slot.id,
    learnerId: memberId,
    mentorId: offer.mentorId,
    skillTitle: offer.title,
    category: offer.category,
    startTime: slot.startTime,
    duration: offer.duration,
    cost: offer.cost,
    status: 'Booked',
    rating: null,
    createdAt: nowMs,
  };

  const ledgerId = `led-${nextState.nextLedgerNum}`;
  nextState.nextLedgerNum += 1;

  nextState.bookings.push(newBooking);
  nextState.ledger.push({
    id: ledgerId,
    memberId,
    type: 'booking',
    amount: -offer.cost,
    bookingId,
    skill: offer.title,
    date: nowMs,
  });

  return { ok: true, state: nextState, booking: newBooking };
}

/**
 * Cancels a Booked session.
 * >= 2 hours before start: 100% refund.
 * < 2 hours before start: 50% rounded down (forfeited remainder is NOT paid to mentor).
 */
export function cancelBooking(state, { memberId, bookingId }, nowMs = Date.now()) {
  const booking = state.bookings.find((b) => b.id === bookingId && b.learnerId === memberId);
  if (!booking) {
    return { ok: false, error: 'Booking not found' };
  }

  if (booking.status !== 'Booked') {
    return {
      ok: false,
      error:
        booking.status === 'Cancelled'
          ? 'This session is already cancelled'
          : 'Completed sessions cannot be cancelled',
    };
  }

  if (booking.startTime <= nowMs) {
    return { ok: false, error: 'Cannot cancel a session that has already started' };
  }

  const msUntilStart = booking.startTime - nowMs;
  const isFullRefund = msUntilStart >= LATE_CANCEL_WINDOW_MS;
  const refundAmount = isFullRefund ? booking.cost : Math.floor(booking.cost / 2);

  const nextState = cloneState(state);
  const target = nextState.bookings.find((b) => b.id === bookingId);
  target.status = 'Cancelled';
  target.cancelledAt = nowMs;
  target.refundAmount = refundAmount;

  const ledgerId = `led-${nextState.nextLedgerNum}`;
  nextState.nextLedgerNum += 1;

  nextState.ledger.push({
    id: ledgerId,
    memberId,
    type: 'refund',
    amount: refundAmount,
    bookingId: target.id,
    skill: target.skillTitle,
    date: nowMs,
  });

  return {
    ok: true,
    state: nextState,
    refundAmount,
    isFullRefund,
    forfeitedAmount: booking.cost - refundAmount,
  };
}

/**
 * Rates a Completed session once (1-5). Updates the offer's computed average rating.
 */
export function rateBooking(state, { memberId, bookingId, rating }) {
  const booking = state.bookings.find((b) => b.id === bookingId && b.learnerId === memberId);
  if (!booking) {
    return { ok: false, error: 'Booking not found' };
  }

  if (booking.status !== 'Completed') {
    return { ok: false, error: 'Only completed sessions can be rated' };
  }

  if (booking.rating !== null && booking.rating !== undefined) {
    return { ok: false, error: 'You have already rated this session' };
  }

  const numericRating = Number(rating);
  if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
    return { ok: false, error: 'Rating must be a whole number from 1 to 5' };
  }

  const nextState = cloneState(state);
  const target = nextState.bookings.find((b) => b.id === bookingId);
  target.rating = numericRating;

  return { ok: true, state: nextState, booking: target };
}

/**
 * Creates a new mentor offer with validation for empty fields, costs 1-5,
 * duration 30/60, no past slots, and no overlapping slots.
 */
export function createOffer(
  state,
  { memberId, title, description = '', category, level, duration, cost, slots },
  nowMs = Date.now()
) {
  const cleanTitle = String(title || '').trim();
  const cleanDesc = String(description || '').trim();
  if (!cleanTitle) {
    return { ok: false, error: 'Please enter a skill title' };
  }
  if (!CATEGORIES.includes(category)) {
    return { ok: false, error: 'Please select a valid category' };
  }
  if (!LEVELS.includes(level)) {
    return { ok: false, error: 'Please select a valid skill level' };
  }

  const numericDuration = Number(duration);
  if (!DURATIONS.includes(numericDuration)) {
    return { ok: false, error: 'Duration must be 30 or 60 minutes' };
  }

  const numericCost = Number(cost);
  if (!Number.isInteger(numericCost) || numericCost < 1 || numericCost > 5) {
    return { ok: false, error: 'Cost must be a whole number between 1 and 5 credits' };
  }

  if (!Array.isArray(slots) || slots.length === 0) {
    return { ok: false, error: 'Please add at least one future time slot' };
  }

  const parsedTimes = [];
  for (const rawSlot of slots) {
    const startTime = typeof rawSlot === 'number' ? rawSlot : new Date(rawSlot).getTime();
    if (!Number.isFinite(startTime)) {
      return { ok: false, error: 'All slots must have a valid date and time' };
    }
    if (startTime <= nowMs) {
      return { ok: false, error: 'Slots cannot be in the past' };
    }
    parsedTimes.push(startTime);
  }

  // Check pairwise overlap among the submitted slots (back-to-back is allowed)
  const sortedTimes = parsedTimes.slice().sort((a, b) => a - b);
  for (let i = 0; i < sortedTimes.length - 1; i += 1) {
    if (intervalsOverlap(sortedTimes[i], numericDuration, sortedTimes[i + 1], numericDuration)) {
      return { ok: false, error: 'Offer slots cannot overlap each other' };
    }
  }

  // Check overlap against mentor's existing future active/open slots
  const mentorOffers = state.offers.filter((o) => o.mentorId === memberId);
  for (const existingOffer of mentorOffers) {
    for (const existingSlot of existingOffer.slots) {
      if (existingSlot.startTime + existingOffer.duration * MIN_MS <= nowMs) continue;
      // Only ignore if slot was cancelled? Even simpler: check if existing slot is held or open in the future
      const cancelledBooking = state.bookings.some(
        (b) => b.offerId === existingOffer.id && b.slotId === existingSlot.id && b.status === 'Cancelled'
      );
      const booked = state.bookings.some(
        (b) => b.offerId === existingOffer.id && b.slotId === existingSlot.id && b.status === 'Booked'
      );
      if (cancelledBooking && !booked) {
        // Reopened open slot still represents mentor availability
      }
      for (const candidateTime of sortedTimes) {
        if (
          intervalsOverlap(
            candidateTime,
            numericDuration,
            existingSlot.startTime,
            existingOffer.duration
          )
        ) {
          return {
            ok: false,
            error: `Slot overlaps with your existing offer "${existingOffer.title}"`,
          };
        }
      }
    }
  }

  const nextState = cloneState(state);
  const offerId = `off-${nextState.nextOfferNum}`;
  nextState.nextOfferNum += 1;

  const builtSlots = sortedTimes.map((startTime) => {
    const slotId = `slot-${nextState.nextSlotNum}`;
    nextState.nextSlotNum += 1;
    return { id: slotId, startTime };
  });

  const newOffer = {
    id: offerId,
    title: cleanTitle,
    description: cleanDesc || `Peer-led ${numericDuration}-minute ${category} session.`,
    mentorId: memberId,
    category,
    level,
    duration: numericDuration,
    cost: numericCost,
    slots: builtSlots,
  };

  nextState.offers.unshift(newOffer);
  return { ok: true, state: nextState, offer: newOffer };
}

/**
 * Marks a Booked session as Completed (only after its start time).
 * Credits the mentor via a ledger 'earning' entry.
 */
export function markBookingCompleted(state, { memberId, bookingId }, nowMs = Date.now()) {
  const booking = state.bookings.find((b) => b.id === bookingId && b.mentorId === memberId);
  if (!booking) {
    return { ok: false, error: 'Booking not found on your offers' };
  }

  if (booking.status === 'Cancelled') {
    return { ok: false, error: 'Cancelled sessions cannot be completed' };
  }

  if (booking.status === 'Completed') {
    return { ok: false, error: 'Session is already marked as completed' };
  }

  if (booking.status !== 'Booked') {
    return { ok: false, error: 'Only booked sessions can be completed' };
  }

  if (booking.startTime > nowMs) {
    return { ok: false, error: 'Cannot complete a session before its start time' };
  }

  const nextState = cloneState(state);
  const target = nextState.bookings.find((b) => b.id === bookingId);
  target.status = 'Completed';
  target.completedAt = nowMs;

  const ledgerId = `led-${nextState.nextLedgerNum}`;
  nextState.nextLedgerNum += 1;

  nextState.ledger.push({
    id: ledgerId,
    memberId,
    type: 'earning',
    amount: target.cost,
    bookingId: target.id,
    skill: target.skillTitle,
    date: nowMs,
  });

  return { ok: true, state: nextState, booking: target, earned: target.cost };
}

/**
 * Returns learner sessions sorted by startTime descending (upcoming & recent first).
 */
export function getMemberSessions(state, memberId) {
  return state.bookings
    .filter((b) => b.learnerId === memberId)
    .map((b) => {
      const mentor = getMemberById(state, b.mentorId);
      return {
        ...b,
        mentorName: mentor ? mentor.name : 'Unknown',
      };
    })
    .sort((a, b) => b.startTime - a.startTime);
}

/**
 * Returns bookings on a mentor's own offers, sorted by start time ascending.
 */
export function getMentorBookings(state, mentorId) {
  return state.bookings
    .filter((b) => b.mentorId === mentorId)
    .map((b) => {
      const learner = getMemberById(state, b.learnerId);
      return {
        ...b,
        learnerName: learner ? learner.name : 'Unknown',
      };
    })
    .sort((a, b) => a.startTime - b.startTime);
}

/**
 * Extra: Exports a member's ledger to RFC-4180 CSV format.
 */
export function exportLedgerToCsv(state, memberId) {
  const { entries } = getWalletSummary(state, memberId);
  const header = ['Date', 'Type', 'Amount', 'Booking ID', 'Skill'];
  const escape = (val) => {
    const str = String(val ?? '');
    if (/[",\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const rows = entries.map((e) => [
    new Date(e.date).toISOString(),
    e.type,
    e.amount > 0 ? `+${e.amount}` : `${e.amount}`,
    e.bookingId,
    e.skill,
  ]);
  return [header, ...rows].map((row) => row.map(escape).join(',')).join('\n');
}

/**
 * Extra: Top-mentor leaderboard derived from completed sessions and ratings.
 */
export function getTopMentors(state) {
  return state.members
    .map((member) => {
      const mentorOffers = state.offers.filter((o) => o.mentorId === member.id);
      const completed = state.bookings.filter(
        (b) => b.mentorId === member.id && b.status === 'Completed'
      );
      const rated = completed.filter((b) => typeof b.rating === 'number');
      const avgRating =
        rated.length > 0
          ? Number((rated.reduce((s, b) => s + b.rating, 0) / rated.length).toFixed(2))
          : 0;
      const creditsEarned = state.ledger
        .filter((e) => e.memberId === member.id && e.type === 'earning')
        .reduce((s, e) => s + e.amount, 0);
      return {
        ...member,
        offersCount: mentorOffers.length,
        completedCount: completed.length,
        ratingCount: rated.length,
        averageRating: avgRating,
        creditsEarned,
      };
    })
    .filter((m) => m.offersCount > 0 || m.completedCount > 0)
    .sort(
      (a, b) =>
        b.averageRating - a.averageRating ||
        b.completedCount - a.completedCount ||
        b.creditsEarned - a.creditsEarned
    );
}

/**
 * Extra: Personalized offer recommendations based on previously booked categories.
 */
export function getRecommendedOffers(state, memberId, nowMs = Date.now()) {
  const memberBookings = state.bookings.filter(
    (b) => b.learnerId === memberId && (b.status === 'Booked' || b.status === 'Completed')
  );
  if (memberBookings.length === 0) return [];

  const preferredCategories = Array.from(new Set(memberBookings.map((b) => b.category)));
  const alreadyBookedOfferIds = new Set(memberBookings.map((b) => b.offerId));

  return filterAndSortOffers(state, { sortBy: 'rating-desc' }, nowMs)
    .filter(
      (offer) =>
        offer.mentorId !== memberId &&
        !offer.isFullyBooked &&
        preferredCategories.includes(offer.category) &&
        !alreadyBookedOfferIds.has(offer.id)
    )
    .slice(0, 3);
}

/**
 * Extra: Upcoming booked sessions (both learning and mentoring) grouped chronologically.
 */
export function getUpcomingSessionsCalendar(state, memberId, nowMs = Date.now()) {
  const relevant = state.bookings
    .filter(
      (b) =>
        (b.learnerId === memberId || b.mentorId === memberId) &&
        b.status === 'Booked' &&
        b.startTime + b.duration * MIN_MS > nowMs
    )
    .map((b) => {
      const isMentor = b.mentorId === memberId;
      const counterpart = getMemberById(state, isMentor ? b.learnerId : b.mentorId);
      return {
        ...b,
        role: isMentor ? 'Teaching' : 'Learning',
        counterpartName: counterpart ? counterpart.name : 'Peer',
      };
    })
    .sort((a, b) => a.startTime - b.startTime);

  return relevant;
}
