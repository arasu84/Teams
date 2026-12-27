import React, { useEffect, useMemo, useState } from 'react';
import { HuddleStage } from './components/HuddleStage';
import { MessageStream } from './components/MessageStream';
import { AgendaModal, CreateChannelModal, SearchModal } from './components/Modals';
import { Sidebar } from './components/Sidebar';
import { INITIAL_WORKSPACE_STATE, MEMBERS, SELF_MEMBER_ID } from './data/seedData';
import {
  Attachment,
  CheckinResponse,
  Reaction,
  WorkspaceState,
} from './types';

const STORAGE_KEY = 'relay_northstar_workspace_v1';

function loadInitialState(): WorkspaceState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_WORKSPACE_STATE;
    const parsed = JSON.parse(raw) as WorkspaceState;
    if (!parsed || !Array.isArray(parsed.channels) || !Array.isArray(parsed.messages)) {
      return INITIAL_WORKSPACE_STATE;
    }
    return parsed;
  } catch {
    return INITIAL_WORKSPACE_STATE;
  }
}

function nowTimeLabel(): string {
  return new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

export default function App() {
  const [state, setState] = useState<WorkspaceState>(loadInitialState);
  const [searchOpen, setSearchOpen] = useState(false);
  const [createChannelOpen, setCreateChannelOpen] = useState(false);
  const [agendaOpen, setAgendaOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileStageTab, setMobileStageTab] = useState<'chat' | 'huddle'>('chat');

  // Persist workspace state to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  // Apply light/dark theme class to document root
  useEffect(() => {
    document.documentElement.classList.toggle('dark', state.theme === 'dark');
  }, [state.theme]);

  // Tick live huddle timer while connected
  useEffect(() => {
    if (!state.huddle.activeChannelId) return;
    const interval = window.setInterval(() => {
      setState((prev) => ({
        ...prev,
        huddle: {
          ...prev.huddle,
          elapsedSeconds: prev.huddle.elapsedSeconds + 1,
        },
      }));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [state.huddle.activeChannelId]);

  // Global keyboard shortcuts: Ctrl/Cmd+K to search, Escape to close modals
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
        setCreateChannelOpen(false);
        setAgendaOpen(false);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const activeChannel = useMemo(() => {
    if (state.activeView.type === 'channel') {
      return state.channels.find((c) => c.id === state.activeView.id) || state.channels[0];
    }
    return undefined;
  }, [state.activeView, state.channels]);

  const activeDm = useMemo(() => {
    if (state.activeView.type === 'dm') {
      return state.directMessages.find((d) => d.id === state.activeView.id);
    }
    return undefined;
  }, [state.activeView, state.directMessages]);

  const activeConversationId =
    state.activeView.type === 'channel'
      ? activeChannel?.id || 'product-launch'
      : activeDm?.id || 'dm-maya';

  const activeMessages = useMemo(
    () => state.messages.filter((m) => m.channelId === activeConversationId),
    [state.messages, activeConversationId],
  );

  // Right huddle stage stays pinned to the active huddle channel, or falls back to the viewed channel
  const stageChannel = useMemo(() => {
    if (state.huddle.activeChannelId) {
      return (
        state.channels.find((c) => c.id === state.huddle.activeChannelId) ||
        state.channels[0]
      );
    }
    return activeChannel || state.channels[0];
  }, [state.huddle.activeChannelId, state.channels, activeChannel]);

  const stageNotes = useMemo(
    () => state.huddleNotes.filter((n) => n.channelId === stageChannel.id),
    [state.huddleNotes, stageChannel.id],
  );

  const handleSelectChannel = (channelId: string) => {
    setState((prev) => ({
      ...prev,
      activeView: { type: 'channel', id: channelId },
      channels: prev.channels.map((ch) =>
        ch.id === channelId ? { ...ch, unreadCount: 0 } : ch,
      ),
    }));
    setMobileStageTab('chat');
  };

  const handleSelectDm = (dmId: string) => {
    setState((prev) => ({
      ...prev,
      activeView: { type: 'dm', id: dmId },
      directMessages: prev.directMessages.map((dm) =>
        dm.id === dmId ? { ...dm, unreadCount: 0 } : dm,
      ),
    }));
    setMobileStageTab('chat');
  };

  const handleJumpToDmByMember = (memberId: string) => {
    const target = state.directMessages.find((d) => d.memberId === memberId);
    if (target) handleSelectDm(target.id);
  };

  const handleSendMessage = (text: string, attachment?: Attachment) => {
    const trimmed = text.trim();

    // Slash command: /huddle starts or focuses the channel huddle
    if (trimmed === '/huddle' && activeChannel) {
      handleJoinOrStartHuddle(activeChannel.id);
      return;
    }

    // Slash command: /checkin inserts a new async check-in card
    if (trimmed === '/checkin' && activeChannel) {
      setState((prev) => ({
        ...prev,
        messages: [
          ...prev.messages,
          {
            id: `msg-${Date.now()}`,
            channelId: activeChannel.id,
            authorId: SELF_MEMBER_ID,
            text: '',
            timestamp: nowTimeLabel(),
            reactions: [],
            replies: [],
            checkin: {
              id: `checkin-${Date.now()}`,
              title: `Async Check-in: #${activeChannel.name} Sync`,
              dueLabel: 'Due 5:00 PM',
              description:
                'Drop a quick 60-second voice note or bullet summary instead of scheduling another meeting.',
              totalExpected: 4,
              responses: [],
            },
          },
        ],
      }));
      return;
    }

    setState((prev) => ({
      ...prev,
      messages: [
        ...prev.messages,
        {
          id: `msg-${Date.now()}`,
          channelId: activeConversationId,
          authorId: SELF_MEMBER_ID,
          text: trimmed,
          timestamp: nowTimeLabel(),
          reactions: [],
          replies: [],
          attachment,
        },
      ],
    }));
  };

  const handleToggleReaction = (
    messageId: string,
    icon: Reaction['icon'],
    label: string,
  ) => {
    setState((prev) => ({
      ...prev,
      messages: prev.messages.map((msg) => {
        if (msg.id !== messageId) return msg;
        const existing = msg.reactions.find((r) => r.icon === icon);
        if (existing) {
          const nextCount = existing.reactedByMe
            ? existing.count - 1
            : existing.count + 1;
          return {
            ...msg,
            reactions:
              nextCount <= 0
                ? msg.reactions.filter((r) => r.icon !== icon)
                : msg.reactions.map((r) =>
                    r.icon === icon
                      ? { ...r, count: nextCount, reactedByMe: !r.reactedByMe }
                      : r,
                  ),
          };
        }
        return {
          ...msg,
          reactions: [
            ...msg.reactions,
            { id: `r-${icon}-${Date.now()}`, icon, label, count: 1, reactedByMe: true },
          ],
        };
      }),
    }));
  };

  const handleAddReply = (messageId: string, text: string) => {
    setState((prev) => ({
      ...prev,
      messages: prev.messages.map((msg) =>
        msg.id === messageId
          ? {
              ...msg,
              replies: [
                ...msg.replies,
                {
                  id: `rep-${Date.now()}`,
                  authorId: SELF_MEMBER_ID,
                  text,
                  timestamp: nowTimeLabel(),
                },
              ],
            }
          : msg,
      ),
    }));
  };

  const handleAddCheckinResponse = (
    messageId: string,
    response: Omit<CheckinResponse, 'id' | 'timestamp'>,
  ) => {
    setState((prev) => ({
      ...prev,
      messages: prev.messages.map((msg) => {
        if (msg.id !== messageId || !msg.checkin) return msg;
        return {
          ...msg,
          checkin: {
            ...msg.checkin,
            responses: [
              ...msg.checkin.responses,
              {
                ...response,
                id: `cr-${Date.now()}`,
                timestamp: nowTimeLabel(),
              },
            ],
          },
        };
      }),
    }));
  };

  const handleJoinOrStartHuddle = (channelId: string) => {
    const channelObj = state.channels.find((c) => c.id === channelId);
    const alreadyInThis = state.huddle.activeChannelId === channelId;
    setState((prev) => ({
      ...prev,
      huddle: {
        ...prev.huddle,
        activeChannelId: channelId,
        elapsedSeconds: alreadyInThis ? prev.huddle.elapsedSeconds : 0,
      },
      messages: alreadyInThis
        ? prev.messages
        : [
            ...prev.messages,
            {
              id: `sys-${Date.now()}`,
              channelId,
              authorId: SELF_MEMBER_ID,
              text: `${MEMBERS[SELF_MEMBER_ID].name} joined ${channelObj?.huddleTitle || 'the huddle'}`,
              timestamp: nowTimeLabel(),
              reactions: [],
              replies: [],
              isSystemEvent: true,
            },
          ],
    }));
    setMobileStageTab('huddle');
  };

  const handleLeaveHuddle = () => {
    const prevChannelId = state.huddle.activeChannelId;
    setState((prev) => ({
      ...prev,
      huddle: {
        ...prev.huddle,
        activeChannelId: null,
        screenSharing: false,
        camOn: false,
        selfViewHidden: true,
      },
      messages: prevChannelId
        ? [
            ...prev.messages,
            {
              id: `sys-${Date.now()}`,
              channelId: prevChannelId,
              authorId: SELF_MEMBER_ID,
              text: `${MEMBERS[SELF_MEMBER_ID].name} left the huddle`,
              timestamp: nowTimeLabel(),
              reactions: [],
              replies: [],
              isSystemEvent: true,
            },
          ]
        : prev.messages,
    }));
  };

  const handleCreateChannel = (slug: string, topic: string) => {
    if (state.channels.some((c) => c.id === slug)) {
      handleSelectChannel(slug);
      return;
    }
    const prettyName = slug
      .split('-')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');
    setState((prev) => ({
      ...prev,
      activeView: { type: 'channel', id: slug },
      channels: [
        ...prev.channels,
        {
          id: slug,
          name: slug,
          topic,
          memberCount: 4,
          unreadCount: 0,
          isLiveHuddle: false,
          huddleTitle: `${prettyName} Huddle`,
        },
      ],
      messages: [
        ...prev.messages,
        {
          id: `sys-create-${Date.now()}`,
          channelId: slug,
          authorId: SELF_MEMBER_ID,
          text: `Created #${slug} — ${topic}`,
          timestamp: nowTimeLabel(),
          reactions: [],
          replies: [],
          isSystemEvent: true,
        },
      ],
    }));
  };

  const handleToggleNote = (noteId: string) => {
    setState((prev) => ({
      ...prev,
      huddleNotes: prev.huddleNotes.map((n) =>
        n.id === noteId ? { ...n, done: !n.done } : n,
      ),
    }));
  };

  const handleAddNote = (text: string) => {
    setState((prev) => ({
      ...prev,
      huddleNotes: [
        ...prev.huddleNotes,
        {
          id: `note-${Date.now()}`,
          channelId: stageChannel.id,
          text,
          done: false,
        },
      ],
    }));
  };

  const handleDeleteNote = (noteId: string) => {
    setState((prev) => ({
      ...prev,
      huddleNotes: prev.huddleNotes.filter((n) => n.id !== noteId),
    }));
  };

  const handleToggleAgendaItem = (itemId: string) => {
    setState((prev) => ({
      ...prev,
      upcomingMeeting: {
        ...prev.upcomingMeeting,
        agenda: prev.upcomingMeeting.agenda.map((item) =>
          item.id === itemId ? { ...item, done: !item.done } : item,
        ),
      },
    }));
  };

  const activeDmMember = activeDm ? MEMBERS[activeDm.memberId] : undefined;
  const headerTitle = activeChannel
    ? `# ${activeChannel.name}`
    : activeDmMember
      ? activeDmMember.name
      : '# product-launch';
  const headerSubtitle = activeChannel
    ? activeChannel.topic
    : activeDmMember
      ? activeDmMember.role
      : '';
  const headerBadge = activeChannel
    ? `${activeChannel.memberCount} members`
    : activeDmMember?.presenceLabel;

  return (
    <div className="min-h-screen h-screen overflow-hidden flex bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
      {/* Left Navigation Rail */}
      <Sidebar
        channels={state.channels}
        directMessages={state.directMessages}
        members={MEMBERS}
        activeView={state.activeView}
        activeHuddleChannelId={state.huddle.activeChannelId}
        upcomingMeeting={state.upcomingMeeting}
        theme={state.theme}
        onSelectChannel={handleSelectChannel}
        onSelectDm={handleSelectDm}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenCreateChannel={() => setCreateChannelOpen(true)}
        onOpenAgenda={() => setAgendaOpen(true)}
        onToggleTheme={() =>
          setState((prev) => ({
            ...prev,
            theme: prev.theme === 'light' ? 'dark' : 'light',
          }))
        }
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      {/* Main Split Stage: Channel Chat (Left) + Live Huddle Stage (Right) */}
      <main className="flex-1 min-w-0 h-screen grid grid-cols-1 lg:grid-cols-[minmax(0,1.4fr)_minmax(360px,1fr)]">
        <div
          className={`h-screen min-w-0 ${
            mobileStageTab === 'chat' ? 'block' : 'hidden'
          } lg:block`}
        >
          <MessageStream
            title={headerTitle}
            subtitle={headerSubtitle}
            badgeText={headerBadge}
            isChannel={Boolean(activeChannel)}
            channel={activeChannel}
            activeHuddleChannelId={state.huddle.activeChannelId}
            messages={activeMessages}
            members={MEMBERS}
            selfMemberId={SELF_MEMBER_ID}
            onSendMessage={handleSendMessage}
            onToggleReaction={handleToggleReaction}
            onAddReply={handleAddReply}
            onAddCheckinResponse={handleAddCheckinResponse}
            onHeaderHuddleClick={() => {
              if (activeChannel) {
                handleJoinOrStartHuddle(activeChannel.id);
              } else {
                handleJoinOrStartHuddle(stageChannel.id);
              }
            }}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
            onShowMobileHuddle={() => setMobileStageTab('huddle')}
          />
        </div>

        <div
          className={`h-screen min-w-0 flex flex-col ${
            mobileStageTab === 'huddle' ? 'flex' : 'hidden'
          } lg:flex`}
        >
          <div className="lg:hidden flex items-center justify-between px-gutter-lg py-2.5 border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low shrink-0">
            <button
              type="button"
              onClick={() => setMobileStageTab('chat')}
              className="inline-flex items-center gap-1 font-label text-label-md font-medium text-light-primary dark:text-dark-primary"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                arrow_back
              </span>
              <span>Back to {headerTitle}</span>
            </button>
          </div>
          <div className="flex-1 min-h-0">
            <HuddleStage
              channel={stageChannel}
              isJoined={state.huddle.activeChannelId === stageChannel.id}
              elapsedSeconds={state.huddle.elapsedSeconds}
              micMuted={state.huddle.micMuted}
              camOn={state.huddle.camOn}
              screenSharing={state.huddle.screenSharing}
              selfViewHidden={state.huddle.selfViewHidden}
              speakingMemberId={state.huddle.speakingMemberId}
              members={MEMBERS}
              notes={stageNotes}
              onToggleMic={() =>
                setState((prev) => ({
                  ...prev,
                  huddle: { ...prev.huddle, micMuted: !prev.huddle.micMuted },
                }))
              }
              onToggleCam={() =>
                setState((prev) => {
                  const nextCam = !prev.huddle.camOn;
                  return {
                    ...prev,
                    huddle: {
                      ...prev.huddle,
                      camOn: nextCam,
                      selfViewHidden: nextCam ? false : prev.huddle.selfViewHidden,
                    },
                  };
                })
              }
              onToggleScreenShare={() =>
                setState((prev) => ({
                  ...prev,
                  huddle: {
                    ...prev.huddle,
                    screenSharing: !prev.huddle.screenSharing,
                  },
                }))
              }
              onToggleSelfView={() =>
                setState((prev) => ({
                  ...prev,
                  huddle: {
                    ...prev.huddle,
                    selfViewHidden: !prev.huddle.selfViewHidden,
                  },
                }))
              }
              onLeaveHuddle={handleLeaveHuddle}
              onJoinHuddle={() => handleJoinOrStartHuddle(stageChannel.id)}
              onCycleSpeaker={(memberId) =>
                setState((prev) => ({
                  ...prev,
                  huddle: { ...prev.huddle, speakingMemberId: memberId },
                }))
              }
              onToggleNote={handleToggleNote}
              onAddNote={handleAddNote}
              onDeleteNote={handleDeleteNote}
            />
          </div>
        </div>
      </main>

      {/* Modals */}
      <SearchModal
        open={searchOpen}
        channels={state.channels}
        messages={state.messages}
        notes={state.huddleNotes}
        members={MEMBERS}
        onClose={() => setSearchOpen(false)}
        onJumpToChannel={handleSelectChannel}
        onJumpToDm={handleJumpToDmByMember}
      />

      <CreateChannelModal
        open={createChannelOpen}
        onClose={() => setCreateChannelOpen(false)}
        onCreate={handleCreateChannel}
      />

      <AgendaModal
        open={agendaOpen}
        meeting={state.upcomingMeeting}
        members={MEMBERS}
        onClose={() => setAgendaOpen(false)}
        onToggleAgendaItem={handleToggleAgendaItem}
        onStartMeetingHuddle={() => {
          handleSelectChannel(state.upcomingMeeting.channelId);
          handleJoinOrStartHuddle(state.upcomingMeeting.channelId);
        }}
      />
    </div>
  );
}
