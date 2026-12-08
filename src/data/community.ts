export interface ChannelPostingPolicy {
  allowLearnerPosts: boolean;
  requireTitle: boolean;
  requireDescription: boolean;
  minDescriptionLength?: number;
  mediaRule:
    'none' | 'optional' | 'photo_only' | 'photo_required' | 'video_required' | 'media_required';
  maxAttachments: number;
}

export interface ChannelReactionPolicy {
  allowLikes: boolean;
  allowComments: boolean;
  showLikeCount: boolean;
  showCommentCount: boolean;
  childOverridable: boolean;
}

export interface Channel {
  id: string;
  name: string;
  unread?: number;
  locked?: boolean;
  description: string;
  minRoleRank?: number;
  minWriteRoleRank?: number;
  canPost?: boolean;
  postingPolicy?: ChannelPostingPolicy;
  reactionPolicy?: ChannelReactionPolicy;
}
export interface ChannelGroup {
  id: string;
  title: string;
  tag?: string;
  hasNew?: boolean;
  channels: Channel[];
}

export const CHANNEL_GROUPS: ChannelGroup[] = [
  {
    id: 'masterclass',
    title: 'Masterclass Participants',
    channels: [
      {
        id: 'kurti-qa',
        name: 'Kurti Masterclass Q&A',
        description:
          'Dec 10 Zoom cohort channel — ask questions before and after the live session.',
      },
      {
        id: 'introduce',
        name: 'Introduce Yourself',
        description: 'Say hello — where you sew from and what you love to make.',
      },
    ],
  },
  {
    id: 'pattern-club',
    title: 'Pattern Club Members',
    tag: '[Demo Tier — Unlocked]',
    hasNew: true,
    channels: [
      {
        id: 'fit-help',
        name: 'Drafting & Fit Help Desk',
        unread: 14,
        description: 'Stuck on a draft? Share photos and measurements for fit help.',
      },
      {
        id: 'stitched-kurtis',
        name: 'Show Your Stitched Kurtis',
        unread: 28,
        description: 'Show off finished kurtis made from your own patterns.',
      },
      {
        id: 'formula-clinic',
        name: 'Measurement & Formula Clinic',
        unread: 5,
        description: 'Drafting formulas, measurement charts and calculations.',
      },
      {
        id: 'why-upgrade',
        name: 'Why Upgrade to Boutique Pro?',
        description: 'What the Boutique Pro tier includes [Placeholder].',
      },
    ],
  },
  {
    id: 'boutique-pro',
    title: 'Boutique Pro Tier',
    tag: '[Locked Placeholder]',
    channels: [
      { id: 'blouse-studio', name: 'Blouse & Princess Cut Studio', locked: true, description: '' },
      {
        id: 'pricing-fitting',
        name: 'Boutique Pricing & Client Fitting',
        locked: true,
        description: '',
      },
      {
        id: 'fabric-sourcing',
        name: 'Wholesale Fabric & Sourcing List',
        locked: true,
        description: '',
      },
      { id: 'wall-of-fame', name: 'Wall of Fame — Boutique Owners', locked: true, description: '' },
    ],
  },
];

export const TOPIC_TAGS = ['#ArmholeFit', '#MeasurementHelp', '#FirstKurti', '#FabricCalc'];
export const TIERS = ['Masterclass Participants', 'Pattern Club Members [Demo]'];

export interface Comment {
  id?: string;
  postId?: string;
  parentCommentId?: string | null;
  author: string;
  text: string;
  likesCount?: number | null;
  likedByMe?: boolean;
  createdAt?: string;
}
export interface PostAttachment {
  id: string;
  fileName: string;
  mimeType: string;
  title?: string | null;
}
export interface Post {
  id: string;
  author: string;
  initials: string;
  role: string;
  time: string;
  channelId: string;
  channelName: string;
  channelIds?: string[];
  channelNames?: string[];
  tier: string;
  tags: string[];
  title?: string;
  body: string;
  pinned?: boolean;
  preview?: { title: string; meta: string };
  likes: number | null;
  commentsCount?: number | null;
  likedByMe?: boolean;
  effectiveReactions?: ChannelReactionPolicy;
  attachments?: PostAttachment[];
  comments: Comment[];
}

export const POSTS: Post[] = [
  {
    id: 'pinned',
    author: 'Saranya Rambhilash',
    initials: 'SR',
    role: 'Fashion Educator & Pattern Making Specialist • 6+ Years Experience',
    time: 'Pinned',
    channelId: 'kurti-qa',
    channelName: 'Kurti Masterclass Q&A',
    tier: 'Masterclass Participants',
    tags: [],
    pinned: true,
    body: 'Welcome to the Kurti Pattern Making Masterclass family! 🧵 We meet live on Zoom on 10 Dec, 11:00 AM–2:00 PM IST — your invite goes to your registered email. Attend live to claim your 5 Special Bonuses (₹6,995 value): the measurement chart, measurement guide, formula handbook, marking & symbols guide and fabric calculation chart. Keep a measuring tape, pattern paper, pencil and scale ready!',
    likes: 212,
    comments: [
      { author: 'Meena K. [Demo]', text: 'So excited! Pattern paper is ready 📏' },
      { author: 'Revathi S. [Demo]', text: 'Will the formula handbook cover plus sizes too?' },
    ],
  },
  {
    id: 'lakshmi',
    author: 'Lakshmi [Demo]',
    initials: 'L',
    role: 'Boutique Owner, Chennai',
    time: '2h ago',
    channelId: 'fit-help',
    channelName: 'Drafting & Fit Help Desk',
    tier: 'Pattern Club Members [Demo]',
    tags: ['#ArmholeFit'],
    body: 'My client\'s armhole is gaping at the back after the first trial. Bust 36", I used Armhole = (Bust/4) – 0.5". Should I reduce the back shoulder slope or the armhole depth first?',
    preview: { title: 'Back bodice block — trial 1', meta: 'Paper pattern • size 36' },
    likes: 18,
    comments: [
      {
        author: 'Divya [Demo]',
        text: 'Try lowering the shoulder slope by ¼" first — that fixed mine.',
      },
    ],
  },
  {
    id: 'anitha',
    author: 'Anitha [Demo]',
    initials: 'A',
    role: 'Home Tailor, Coimbatore',
    time: '5h ago',
    channelId: 'stitched-kurtis',
    channelName: 'Show Your Stitched Kurtis',
    tier: 'Pattern Club Members [Demo]',
    tags: ['#FirstKurti'],
    body: 'Finished my very first A-line kurti from my own drafted pattern! The side slit placement finally sits right. Thank you all for the encouragement 💛',
    preview: { title: 'A-line cotton kurti', meta: 'Self-drafted • 2.25 m fabric' },
    likes: 64,
    comments: [
      { author: 'Lakshmi [Demo]', text: 'Beautiful finish on the neckline!' },
      { author: 'Priya R. [Demo]', text: 'Inspiring — what fabric is this?' },
    ],
  },
  {
    id: 'divya',
    author: 'Divya [Demo]',
    initials: 'D',
    role: 'Fashion Design Student, Bangalore',
    time: 'Yesterday',
    channelId: 'formula-clinic',
    channelName: 'Measurement & Formula Clinic',
    tags: ['#FabricCalc', '#MeasurementHelp'],
    tier: 'Pattern Club Members [Demo]',
    body: 'Quick check: for a 44" kurti length with ¾ sleeves on 44" wide fabric, is 2.5 m enough, or should I buy 2.75 m to be safe for pattern matching?',
    likes: 22,
    comments: [],
  },
];

export const LEADERBOARD = {
  'All Time': [
    { name: 'Saranya Rambhilash', role: 'Mentor', points: 9820 },
    { name: 'Lakshmi [Demo]', role: 'Boutique Owner', points: 4310 },
    { name: 'Anitha [Demo]', role: 'Home Tailor', points: 3875 },
    { name: 'Divya [Demo]', role: 'Student', points: 2940 },
  ],
  'This Month': [
    { name: 'Anitha [Demo]', role: 'Home Tailor', points: 820 },
    { name: 'Saranya Rambhilash', role: 'Mentor', points: 760 },
    { name: 'Divya [Demo]', role: 'Student', points: 540 },
    { name: 'Priya R. [Demo]', role: 'Boutique Owner', points: 410 },
  ],
  'This Week': [
    { name: 'Divya [Demo]', role: 'Student', points: 215 },
    { name: 'Lakshmi [Demo]', role: 'Boutique Owner', points: 190 },
    { name: 'Priya R. [Demo]', role: 'Boutique Owner', points: 140 },
    { name: 'Anitha [Demo]', role: 'Home Tailor', points: 120 },
  ],
} as const;

export interface Message {
  id: string;
  from: 'me' | 'them';
  author?: string;
  senderName?: string;
  isSupport?: boolean;
  text: string;
  time: string;
}
export interface Thread {
  id: string;
  name: string;
  role: string;
  kind: 'mentor' | 'group' | 'support';
  masterclass?: boolean;
  time: string;
  unread: number;
  messages: Message[];
}

export const THREADS: Thread[] = [
  {
    id: 'saranya',
    name: 'Saranya Rambhilash',
    role: 'Mentor Support',
    kind: 'mentor',
    masterclass: true,
    time: '11:45 AM',
    unread: 1,
    messages: [
      {
        id: 'm1',
        from: 'me',
        text: "Hi ma'am, I've registered for the 10 Dec masterclass.",
        time: '11:30 AM',
      },
      {
        id: 'm2',
        from: 'them',
        text: 'Welcome! Share your chest & armhole measurements if you need help.',
        time: '11:45 AM',
      },
    ],
  },
  {
    id: 'fit-help-group',
    name: 'Drafting & Fit Help Desk',
    role: 'Group',
    kind: 'group',
    time: 'Yesterday',
    unread: 1,
    messages: [
      {
        id: 'g1',
        from: 'them',
        author: 'Lakshmi [Demo]',
        text: 'Anyone have a quick fix for sleeve cap puckering?',
        time: 'Yesterday',
      },
      {
        id: 'g2',
        from: 'them',
        author: 'Anitha [Demo]',
        text: 'Anitha shared a paper pattern sleeve cap photo',
        time: 'Yesterday',
      },
    ],
  },
  {
    id: 'support',
    name: 'Svarakshiya Support',
    role: 'info@svarakshiya.com',
    kind: 'support',
    masterclass: true,
    time: '2d ago',
    unread: 0,
    messages: [
      {
        id: 's1',
        from: 'them',
        text: 'Your Zoom invite details for 10 Dec will reach your registered email before the session. No recording is provided, so please join live.',
        time: '2d ago',
      },
    ],
  },
];
