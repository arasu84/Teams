import { Member, WorkspaceState } from '../types';

export const MEMBERS: Record<string, Member> = {
  maya: {
    id: 'maya',
    name: 'Maya Lin',
    initials: 'ML',
    role: 'Staff Backend Engineer',
    avatarUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrCnr45nVhP9zt9iw_QbAeUykrDvifGrX5E-aRntWqRPLBRfsmfkqEpgStgP9lnSoyOavyKHCR3zDEQvMXjYj8eIVA8AMkKE30pWsH4uhZbZP_atLBtqxgmZ9pFy2YwKO0EeHBpk4B0ukN7GEGRBsNKUE6RlBXAQ-ykfEPRlmAY84hvNwdlgvQt7WzlQfr2uanFsu-lddDDJydex125DBH9GEZe6GFE8u19HIniUFenPC0-29SPA',
    presence: 'in-huddle',
    presenceLabel: 'In huddle',
  },
  daniel: {
    id: 'daniel',
    name: 'Daniel Cho',
    initials: 'DC',
    role: 'API Platform Engineer',
    avatarUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrDpAXgUkab4olz4Y7Etmigg-YRxe5nyjUFrPG7xfJoay-I34u_ufb9cxJUIPGxWfJ0T2Bm-9mAwsmvKk60tD30HniSHZabb-URybwuKJKQNoEDFCtzUNUtwHCFXbNsdze6PbP33zpq_rIRSgyiCFC9qI7SWTA5QU8UoOiCpHOspiTKjci_H-LSox9DLQHG-xL4dGU_3hSMzuGTvHXunybCyt260X663lLF60TfGLTfUoNbgj_joSqlY',
    presence: 'active',
    presenceLabel: 'Active',
  },
  priya: {
    id: 'priya',
    name: 'Priya Nair',
    initials: 'PN',
    role: 'Infrastructure Lead',
    avatarUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrDcrxWpYmnsL_Vpvf9dWPBt8DIu2Gxs3mbXmqJxOnZopUqvYdraAJAqpxRavs5ML0Fcvsa8t0vbD2550NgBB7F4rXljL0fzbp5q1oTma6eKazgeNV9lQwstrocyr3DsZE72C4f25BNxOmGgEgymZy3G-MxEHAiPqQWvtReuwtCRk0PEILxqQJJbM4tDofGpXMqUR6l2Ia3sgH1dR8SlASXOzFkG-w3TAHpHoaMzMpgJbTZAzxqO',
    presence: 'in-huddle',
    presenceLabel: 'Listening',
  },
  lucas: {
    id: 'lucas',
    name: 'Lucas Rivera',
    initials: 'LR',
    role: 'Product Lead',
    avatarUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrAP97yJdHi3y2GTfNfiAA5LAucrroRvQISW6A54P5gei5l-ry-_3RiOIl-JhoaT6hadzeIzNr9sPTfmbXSOGuBUg3SVTIzA1zS6No_Q-libwiyzWXb6llf4c9apRH1hq9KeYlk3ldZnWCRT3JWy5Cb1Zz-gMzbVhRlpe1oz6Mry6Vh4WwG1O9Oc5EsT4CimWPa7689tNjaSclMZm9kCy_Z5uZhw7g8OCUXZko2JTBqOf9wpG53i',
    presence: 'active',
    presenceLabel: 'Audio ready',
    isSelf: true,
  },
};

export const SELF_MEMBER_ID = 'lucas';

export const INITIAL_WORKSPACE_STATE: WorkspaceState = {
  activeView: { type: 'channel', id: 'product-launch' },
  channels: [
    {
      id: 'product-launch',
      name: 'product-launch',
      topic: 'Q1 rollout checklist, API readiness, and launch sign-off',
      memberCount: 12,
      unreadCount: 0,
      isLiveHuddle: true,
      huddleTitle: 'API Sync Huddle',
    },
    {
      id: 'engineering',
      name: 'engineering',
      topic: 'Architecture reviews, deploy windows, and incident follow-ups',
      memberCount: 18,
      unreadCount: 3,
      isLiveHuddle: false,
      huddleTitle: 'Engineering Standup Huddle',
    },
    {
      id: 'design-critique',
      name: 'design-critique',
      topic: 'Async Loom reviews, typography audits, and motion explorations',
      memberCount: 9,
      unreadCount: 0,
      isLiveHuddle: false,
      huddleTitle: 'Design Critique Huddle',
    },
    {
      id: 'general',
      name: 'general',
      topic: 'Northstar Studio announcements, team wins, and Friday notes',
      memberCount: 24,
      unreadCount: 0,
      isLiveHuddle: false,
      huddleTitle: 'Studio Lounge Huddle',
    },
  ],
  directMessages: [
    { id: 'dm-maya', memberId: 'maya', unreadCount: 0 },
    { id: 'dm-daniel', memberId: 'daniel', unreadCount: 0 },
    { id: 'dm-priya', memberId: 'priya', unreadCount: 1 },
    { id: 'dm-lucas', memberId: 'lucas', unreadCount: 0 },
  ],
  messages: [
    // #product-launch — exact messages from Stitch design
    {
      id: 'msg-pl-1',
      channelId: 'product-launch',
      authorId: 'priya',
      text: 'Staging API latency is down to 42ms after the connection pool update. We are ready for the final pre-launch check.',
      timestamp: '10:18 AM',
      reactions: [
        { id: 'r-thumb', icon: 'thumb_up', label: 'Thumbs up', count: 4, reactedByMe: false },
      ],
      replies: [
        {
          id: 'rep-1',
          authorId: 'maya',
          text: 'Confirmed from us-west as well — p99 held steady at 48ms across the 15-minute load replay.',
          timestamp: '10:21 AM',
        },
        {
          id: 'rep-2',
          authorId: 'daniel',
          text: 'Nice! I updated the webhook retry budget config to match the new timeout window.',
          timestamp: '10:24 AM',
        },
        {
          id: 'rep-3',
          authorId: 'lucas',
          text: 'Awesome work both. Dropping this into the pinned notes for the 4:00 PM sign-off.',
          timestamp: '10:26 AM',
        },
      ],
    },
    {
      id: 'msg-pl-checkin',
      channelId: 'product-launch',
      authorId: 'lucas',
      text: '',
      timestamp: '10:29 AM',
      reactions: [],
      replies: [],
      checkin: {
        id: 'checkin-q1',
        title: 'Async Check-in: Q1 Release Sign-off',
        dueLabel: 'Due 4:00 PM',
        description:
          "Share your squad's go/no-go status in a 60-second voice note or bullet summary instead of booking another full-team call.",
        totalExpected: 5,
        responses: [
          {
            id: 'cr-1',
            authorId: 'priya',
            status: 'Go',
            type: 'summary',
            text: 'Infra squad is Go. Pool tuning rolled out to staging with zero error spikes.',
            timestamp: '10:20 AM',
          },
          {
            id: 'cr-2',
            authorId: 'maya',
            status: 'Go',
            type: 'voice',
            text: 'Auth and session migration checks passed; ready for production cutover.',
            durationLabel: '0:42',
            timestamp: '10:31 AM',
          },
          {
            id: 'cr-3',
            authorId: 'daniel',
            status: 'Caution',
            type: 'summary',
            text: 'Webhook backoff PR ships by 3:00 PM, then API platform is fully Go.',
            timestamp: '10:35 AM',
          },
        ],
      },
    },
    {
      id: 'msg-pl-2',
      channelId: 'product-launch',
      authorId: 'daniel',
      text: 'Just hopped into the channel audio huddle with Maya to walk through the webhook retry edge cases.',
      timestamp: '10:34 AM',
      reactions: [],
      replies: [],
    },
    {
      id: 'msg-pl-3',
      channelId: 'product-launch',
      authorId: 'lucas',
      text: 'Pinned the release checklist to the huddle notes on the right so everyone can track action items live.',
      timestamp: '10:41 AM',
      reactions: [],
      replies: [],
    },

    // #engineering
    {
      id: 'msg-eng-1',
      channelId: 'engineering',
      authorId: 'maya',
      text: 'Headed into a quiet focus block after lunch — please tag @backend only if a staging migration blocks you.',
      timestamp: '9:45 AM',
      reactions: [
        { id: 'r-check', icon: 'check_circle', label: 'Acknowledged', count: 3, reactedByMe: false },
      ],
      replies: [],
    },
    {
      id: 'msg-eng-2',
      channelId: 'engineering',
      authorId: 'priya',
      text: 'Postgres read replica upgrade finished cleanly in eu-central. Zero replication lag reported.',
      timestamp: '10:02 AM',
      reactions: [
        { id: 'r-thumb', icon: 'thumb_up', label: 'Thumbs up', count: 5, reactedByMe: true },
      ],
      replies: [
        {
          id: 'rep-eng-1',
          authorId: 'daniel',
          text: 'Dashboard confirms write/read ratio looks super balanced now.',
          timestamp: '10:06 AM',
        },
      ],
    },
    {
      id: 'msg-eng-3',
      channelId: 'engineering',
      authorId: 'daniel',
      text: 'Drafted the exponential backoff PR (#482). Adding jitter caps so webhook bursts do not pile up.',
      timestamp: '10:14 AM',
      reactions: [],
      replies: [],
    },

    // #design-critique
    {
      id: 'msg-des-1',
      channelId: 'design-critique',
      authorId: 'lucas',
      text: 'Updated the huddle stage to stay audio-first with self-view hidden by default. Much calmer during long working sessions.',
      timestamp: 'Yesterday',
      reactions: [
        { id: 'r-fav', icon: 'favorite', label: 'Love', count: 6, reactedByMe: false },
      ],
      replies: [],
    },
    {
      id: 'msg-des-2',
      channelId: 'design-critique',
      authorId: 'maya',
      text: 'The hairline borders and Space Mono timestamps read really well on both bright office monitors and low-light laptops.',
      timestamp: 'Yesterday',
      reactions: [],
      replies: [],
    },

    // #general
    {
      id: 'msg-gen-1',
      channelId: 'general',
      authorId: 'priya',
      text: 'Morning team! Reminder that Sprint Triage kicks off at 2:00 PM today. Agenda is linked in the sidebar.',
      timestamp: '9:10 AM',
      reactions: [
        { id: 'r-thumb', icon: 'thumb_up', label: 'Thumbs up', count: 7, reactedByMe: false },
      ],
      replies: [],
    },
    {
      id: 'msg-gen-2',
      channelId: 'general',
      authorId: 'lucas',
      text: 'Shoutout to everyone keeping async check-ins tight this week — we cut 3 recurring status meetings.',
      timestamp: '9:32 AM',
      reactions: [
        { id: 'r-cel', icon: 'celebration', label: 'Celebrate', count: 9, reactedByMe: true },
      ],
      replies: [],
    },

    // DMs
    {
      id: 'msg-dm-maya-1',
      channelId: 'dm-maya',
      authorId: 'maya',
      text: 'Hey Lucas, we are verifying the final webhook signature case right now in the #product-launch huddle.',
      timestamp: '10:36 AM',
      reactions: [],
      replies: [],
    },
    {
      id: 'msg-dm-daniel-1',
      channelId: 'dm-daniel',
      authorId: 'daniel',
      text: 'Sending over PR #482 for a quick sanity glance before 3:00 PM.',
      timestamp: '10:15 AM',
      reactions: [],
      replies: [],
    },
    {
      id: 'msg-dm-priya-1',
      channelId: 'dm-priya',
      authorId: 'priya',
      text: 'Production connection pool config is staged and ready whenever you give the green light.',
      timestamp: '10:19 AM',
      reactions: [],
      replies: [],
    },
    {
      id: 'msg-dm-lucas-1',
      channelId: 'dm-lucas',
      authorId: 'lucas',
      text: 'Scratchpad: Double-check launch comms draft after Sprint Triage at 2:00 PM.',
      timestamp: '8:55 AM',
      reactions: [],
      replies: [],
    },
  ],
  huddleNotes: [
    {
      id: 'note-1',
      channelId: 'product-launch',
      text: 'Confirm 42ms pool config in production',
      assignee: 'Priya',
      done: true,
    },
    {
      id: 'note-2',
      channelId: 'product-launch',
      text: 'Ship webhook exponential backoff PR by 3:00 PM',
      assignee: 'Daniel',
      done: false,
    },
    {
      id: 'note-3',
      channelId: 'product-launch',
      text: 'Collect 5/5 async release sign-offs before 4:00 PM',
      done: false,
    },
    {
      id: 'note-eng-1',
      channelId: 'engineering',
      text: 'Review PR #482 retry jitter caps before merge',
      assignee: 'Maya',
      done: false,
    },
    {
      id: 'note-des-1',
      channelId: 'design-critique',
      text: 'Finalize self-view toggle copy and empty huddle state',
      assignee: 'Lucas',
      done: true,
    },
  ],
  upcomingMeeting: {
    id: 'mtg-sprint-triage',
    title: 'Sprint Triage',
    time: '2:00 PM',
    duration: '30 min',
    channelId: 'product-launch',
    attendeeIds: ['lucas', 'maya', 'daniel', 'priya'],
    description:
      'Review remaining Q1 rollout blockers, confirm webhook retry sign-off, and assign post-launch monitoring rotation.',
    agenda: [
      {
        id: 'ag-1',
        topic: 'Staging pool latency verification (42ms baseline)',
        owner: 'Priya',
        duration: '5 min',
        done: true,
      },
      {
        id: 'ag-2',
        topic: 'Webhook exponential backoff PR #482 readiness',
        owner: 'Daniel',
        duration: '10 min',
        done: false,
      },
      {
        id: 'ag-3',
        topic: 'Async release check-in review (3/5 responses)',
        owner: 'Lucas',
        duration: '10 min',
        done: false,
      },
      {
        id: 'ag-4',
        topic: 'Go/no-go decision window & rollback owner',
        owner: 'Maya',
        duration: '5 min',
        done: false,
      },
    ],
  },
  huddle: {
    activeChannelId: 'product-launch',
    elapsedSeconds: 14 * 60 + 22, // 14:22 matching Stitch design
    micMuted: false,
    camOn: false,
    screenSharing: false,
    selfViewHidden: true,
    speakingMemberId: 'maya',
  },
  theme: 'light',
};
