export type CourseStatus = 'available' | 'in-progress' | 'completed' | 'expired' | 'locked';
export type Program =
  | 'Live Masterclasses (Zoom)'
  | 'Masterclass Bonus Vault (₹6,995 Value)'
  | 'Pattern Drafting Foundation Bundle [Demo]'
  | 'Boutique Pro Membership [Demo]';
export type Duration =
  | '≤ 30 minutes (Quick Reference)'
  | '30 mins - 1 hour'
  | '1 - 3 hours (Live Masterclass)'
  | '3 - 6 hours'
  | '6 - 10 hours';
export type ThumbArt =
  'kurti' | 'vault' | 'blouse' | 'sleeve' | 'tape' | 'boutique' | 'collar' | 'custom';
export type CourseAction = 'masterclass' | 'bonus' | 'continue' | 'start' | 'unlock';

export interface Course {
  id: string;
  title: string;
  status: CourseStatus;
  structure: string;
  modules: string[];
  duration: Duration;
  program: Program;
  cta: string;
  action: CourseAction;
  art: ThumbArt;
  customArtUrl?: string;
  badge?: string;
  isNew?: boolean;
  progress?: number;
  price?: string;
  accessDurationDays?: number | null;
  expiresAt?: string | null;
  update?: { tag?: string; text: string };
}

export const PROGRAMS: Program[] = [
  'Live Masterclasses (Zoom)',
  'Masterclass Bonus Vault (₹6,995 Value)',
  'Pattern Drafting Foundation Bundle [Demo]',
  'Boutique Pro Membership [Demo]',
];

export const DURATIONS: Duration[] = [
  '≤ 30 minutes (Quick Reference)',
  '30 mins - 1 hour',
  '1 - 3 hours (Live Masterclass)',
  '3 - 6 hours',
  '6 - 10 hours',
];

export const MENTOR = 'Saranya Rambhilash';

export const COURSES: Course[] = [
  {
    id: 'kurti-masterclass',
    title: 'Kurti Pattern Making Masterclass (Live Zoom — 10 Dec 2026)',
    status: 'available',
    badge: 'LIVE: 10 DEC 2026 • 11:00 AM–2:00 PM IST',
    structure: '3 modules • 3-Hour Live Session',
    modules: [
      'Master Accurate Measurements',
      'Professional Kurti Pattern Drafting',
      'Custom-Fit Patterns',
    ],
    duration: '1 - 3 hours (Live Masterclass)',
    program: 'Live Masterclasses (Zoom)',
    cta: 'View Session Details',
    action: 'masterclass',
    art: 'kurti',
    update: { tag: 'LIVE', text: 'Live Zoom Session • ₹99 Masterclass Offer' },
  },
  {
    id: 'bonus-vault',
    title: 'Masterclass Special Bonus Vault (Worth ₹6,995)',
    status: 'available',
    badge: 'UNLOCKS AFTER LIVE ATTENDANCE',
    structure: '5 printable reference guides',
    modules: [
      'Measurement Chart',
      'Measurement Guide',
      'Formula Handbook',
      'Marking & Symbols',
      'Fabric Calculation',
    ],
    duration: '≤ 30 minutes (Quick Reference)',
    program: 'Masterclass Bonus Vault (₹6,995 Value)',
    cta: 'Preview 5 Bonuses',
    action: 'bonus',
    art: 'vault',
  },
  {
    id: 'princess-katori',
    title: 'Princess Cut & Katori Blouse Drafting [Demo]',
    status: 'in-progress',
    progress: 45,
    badge: 'VALID TILL DEC 31, 2027 [Demo]',
    structure: '4 sections • 18 lectures',
    modules: ['Princess line basics', 'Katori cup drafting', 'Armhole curves', 'Final fitting'],
    duration: '3 - 6 hours',
    program: 'Pattern Drafting Foundation Bundle [Demo]',
    cta: 'Continue',
    action: 'continue',
    art: 'blouse',
    update: { tag: 'NEW', text: '4 new armhole curve templates added [Demo]' },
  },
  {
    id: 'sleeve-armhole',
    title: 'Sleeve & Armhole Precision Fit Clinic [Demo]',
    status: 'available',
    isNew: true,
    structure: '3 sections • 12 lectures',
    modules: ['Sleeve cap height', 'Armhole depth', 'Ease distribution'],
    duration: '1 - 3 hours (Live Masterclass)',
    program: 'Pattern Drafting Foundation Bundle [Demo]',
    cta: 'Start Learning',
    action: 'start',
    art: 'sleeve',
  },
  {
    id: 'measurement-lab',
    title: 'Standard Body Measurement & Fabric Estimation Lab [Demo]',
    status: 'in-progress',
    progress: 20,
    badge: 'VALID TILL DEC 31, 2027 [Demo]',
    structure: '2 sections • 8 lectures',
    modules: ['Taking measurements', 'Fabric estimation'],
    duration: '30 mins - 1 hour',
    program: 'Pattern Drafting Foundation Bundle [Demo]',
    cta: 'Continue',
    action: 'continue',
    art: 'tape',
  },
  {
    id: 'boutique-pricing',
    title: 'Boutique Pricing, Grading & Production Blueprint [Demo]',
    status: 'locked',
    price: '₹1,499 [Placeholder]',
    structure: '6 sections • 24 lectures',
    modules: [
      'Costing',
      'Grading',
      'Production planning',
      'Client pricing',
      'Sizing sets',
      'Scaling up',
    ],
    duration: '6 - 10 hours',
    program: 'Boutique Pro Membership [Demo]',
    cta: 'Buy Now to Unlock',
    action: 'unlock',
    art: 'boutique',
  },
  {
    id: 'neckline-collar',
    title: 'Advanced Neckline & Collar Pattern Engineering [Demo]',
    status: 'locked',
    price: '₹999 [Placeholder]',
    structure: '5 sections • 15 lectures',
    modules: ['Neckline shapes', 'Facings', 'Mandarin collar', 'Peter Pan collar', 'Shirt collar'],
    duration: '3 - 6 hours',
    program: 'Boutique Pro Membership [Demo]',
    cta: 'Buy Now to Unlock',
    action: 'unlock',
    art: 'collar',
  },
];

export const MASTERCLASS = {
  title: 'Kurti Pattern Making Masterclass (On Zoom Live)',
  dateLabel: '10 DEC 2026 • 11:00 AM–2:00 PM IST',
  startsAt: '2026-12-10T11:00:00+05:30',
  price: '₹99',
  pillars: [
    'Master Accurate Measurements',
    'Learn Professional Kurti Pattern Drafting',
    'Create Custom-Fit Patterns with Confidence',
  ],
  note: 'Live on Zoom only — no recording provided; invite sent to registered email',
};

export const BONUSES = [
  { title: "Women's Standard Body Measurement Chart XS–XXL", worth: '₹1,499' },
  { title: 'Professional Body Measurement Guide', worth: '₹999' },
  { title: 'Kurti Pattern Drafting Formula Handbook', worth: '₹1,999' },
  { title: 'Pattern Marking & Symbols Guide', worth: '₹999' },
  { title: 'Kurti Fabric Calculation Master Chart', worth: '₹1,499' },
];
