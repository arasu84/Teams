export type PresenceStatus = 'in-huddle' | 'active' | 'away' | 'offline';

export interface Member {
  id: string;
  name: string;
  initials: string;
  role: string;
  avatarUrl: string;
  presence: PresenceStatus;
  presenceLabel: string;
  isSelf?: boolean;
}

export interface Reaction {
  id: string;
  icon: 'thumb_up' | 'favorite' | 'celebration' | 'check_circle';
  label: string;
  count: number;
  reactedByMe: boolean;
}

export interface ThreadReply {
  id: string;
  authorId: string;
  text: string;
  timestamp: string;
}

export interface Attachment {
  id: string;
  name: string;
  sizeLabel: string;
  kind: 'file' | 'voice';
  durationLabel?: string;
}

export interface CheckinResponse {
  id: string;
  authorId: string;
  status: 'Go' | 'Caution' | 'No-Go';
  type: 'voice' | 'summary';
  text: string;
  durationLabel?: string;
  timestamp: string;
}

export interface AsyncCheckinData {
  id: string;
  title: string;
  dueLabel: string;
  description: string;
  totalExpected: number;
  responses: CheckinResponse[];
}

export interface Message {
  id: string;
  channelId: string;
  authorId: string;
  text: string;
  timestamp: string;
  reactions: Reaction[];
  replies: ThreadReply[];
  attachment?: Attachment;
  checkin?: AsyncCheckinData;
  isSystemEvent?: boolean;
}

export interface Channel {
  id: string;
  name: string;
  topic: string;
  memberCount: number;
  unreadCount: number;
  isLiveHuddle: boolean;
  huddleTitle: string;
}

export interface DirectMessageThread {
  id: string;
  memberId: string;
  unreadCount: number;
}

export interface HuddleNote {
  id: string;
  channelId: string;
  text: string;
  assignee?: string;
  done: boolean;
}

export interface MeetingAgendaItem {
  id: string;
  topic: string;
  owner: string;
  duration: string;
  done: boolean;
}

export interface UpcomingMeeting {
  id: string;
  title: string;
  time: string;
  duration: string;
  channelId: string;
  attendeeIds: string[];
  description: string;
  agenda: MeetingAgendaItem[];
}

export interface WorkspaceState {
  activeView: { type: 'channel'; id: string } | { type: 'dm'; id: string };
  channels: Channel[];
  directMessages: DirectMessageThread[];
  messages: Message[];
  huddleNotes: HuddleNote[];
  upcomingMeeting: UpcomingMeeting;
  huddle: {
    activeChannelId: string | null;
    elapsedSeconds: number;
    micMuted: boolean;
    camOn: boolean;
    screenSharing: boolean;
    selfViewHidden: boolean;
    speakingMemberId: string;
  };
  theme: 'light' | 'dark';
}
