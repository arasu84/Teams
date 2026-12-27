import React from 'react';
import { Channel, DirectMessageThread, Member, UpcomingMeeting } from '../types';
import { Avatar } from './Avatar';

interface SidebarProps {
  channels: Channel[];
  directMessages: DirectMessageThread[];
  members: Record<string, Member>;
  activeView: { type: 'channel'; id: string } | { type: 'dm'; id: string };
  activeHuddleChannelId: string | null;
  upcomingMeeting: UpcomingMeeting;
  theme: 'light' | 'dark';
  onSelectChannel: (channelId: string) => void;
  onSelectDm: (dmId: string) => void;
  onOpenSearch: () => void;
  onOpenCreateChannel: () => void;
  onOpenAgenda: () => void;
  onToggleTheme: () => void;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  channels,
  directMessages,
  members,
  activeView,
  activeHuddleChannelId,
  upcomingMeeting,
  theme,
  onSelectChannel,
  onSelectDm,
  onOpenSearch,
  onOpenCreateChannel,
  onOpenAgenda,
  onToggleTheme,
  mobileOpen = false,
  onCloseMobile,
}) => {
  const content = (
    <aside
      aria-label="Workspace navigation"
      className="h-full w-[240px] bg-light-surface-container-low dark:bg-dark-surface-container-low border-r border-light-outline-variant dark:border-dark-outline-variant flex flex-col justify-between p-gutter-md select-none"
    >
      <div className="flex flex-col gap-gutter-xl overflow-y-auto min-h-0 pr-0.5">
        {/* Workspace Brand Header */}
        <header className="flex items-center justify-between gap-gutter-sm px-gutter-sm pt-gutter-xs">
          <div className="flex items-center gap-gutter-sm min-w-0">
            <div className="w-7 h-7 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                forum
              </span>
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-title text-title-md font-semibold text-light-on-surface dark:text-dark-on-surface leading-none truncate">
                Relay
              </span>
              <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant truncate mt-0.5">
                Northstar Studio
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Search workspace (Ctrl+K)"
              title="Search workspace (Ctrl+K)"
              className="inline-flex items-center justify-center w-8 h-8 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant border border-light-outline-variant dark:border-dark-outline-variant transition-colors duration-100 hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                search
              </span>
            </button>
          </div>
        </header>

        {/* Channels List */}
        <nav aria-label="Team channels" className="flex flex-col gap-gutter-xs">
          <div className="flex items-center justify-between px-gutter-sm mb-gutter-xs">
            <span className="font-label text-label-md font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Channels
            </span>
            <button
              type="button"
              onClick={onOpenCreateChannel}
              aria-label="Create channel"
              title="Create channel"
              className="w-6 h-6 inline-flex items-center justify-center rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors duration-100"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                add
              </span>
            </button>
          </div>

          {channels.map((channel) => {
            const isActive = activeView.type === 'channel' && activeView.id === channel.id;
            const isHuddleLiveHere = activeHuddleChannelId === channel.id || channel.isLiveHuddle;

            return (
              <button
                key={channel.id}
                type="button"
                onClick={() => {
                  onSelectChannel(channel.id);
                  onCloseMobile?.();
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full flex items-center justify-between gap-2 px-gutter-sm py-gutter-sm rounded font-label text-label-lg transition-colors duration-100 text-left ${
                  isActive
                    ? 'bg-light-surface-variant dark:bg-dark-surface-variant text-light-on-surface dark:text-dark-on-surface font-medium'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container'
                }`}
              >
                <span className="flex items-center gap-gutter-sm min-w-0">
                  <span
                    className={`material-symbols-outlined text-[16px] shrink-0 ${
                      isActive || isHuddleLiveHere
                        ? 'text-light-primary dark:text-dark-primary'
                        : ''
                    }`}
                    aria-hidden="true"
                  >
                    tag
                  </span>
                  <span className="truncate">{channel.name}</span>
                </span>

                {isHuddleLiveHere ? (
                  <span className="px-gutter-xs py-0.5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-sm font-medium leading-none shrink-0">
                    Live
                  </span>
                ) : channel.unreadCount > 0 ? (
                  <span className="font-mono text-mono-sm tabular-nums text-light-secondary dark:text-dark-secondary font-medium shrink-0">
                    {channel.unreadCount}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>

        {/* Direct Messages */}
        <section aria-label="Direct messages" className="flex flex-col gap-gutter-xs">
          <div className="flex items-center justify-between px-gutter-sm mb-gutter-xs">
            <span className="font-label text-label-md font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Direct messages
            </span>
          </div>

          {directMessages.map((dm) => {
            const member = members[dm.memberId];
            if (!member) return null;
            const isActive = activeView.type === 'dm' && activeView.id === dm.id;
            const showDot = member.id === 'maya' || member.id === 'daniel';

            return (
              <button
                key={dm.id}
                type="button"
                onClick={() => {
                  onSelectDm(dm.id);
                  onCloseMobile?.();
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full flex items-center justify-between gap-2 px-gutter-sm py-gutter-xs rounded transition-colors duration-100 text-left ${
                  isActive
                    ? 'bg-light-surface-variant dark:bg-dark-surface-variant text-light-on-surface dark:text-dark-on-surface font-medium'
                    : showDot
                      ? 'text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container'
                }`}
              >
                <span className="flex items-center gap-gutter-sm min-w-0">
                  <Avatar member={member} size="sm" />
                  <span className="font-body text-body-md truncate">{member.name}</span>
                </span>

                {dm.unreadCount > 0 ? (
                  <span className="font-mono text-mono-sm tabular-nums text-light-secondary dark:text-dark-secondary font-medium shrink-0">
                    {dm.unreadCount}
                  </span>
                ) : showDot ? (
                  <span
                    className="w-2 h-2 rounded-full bg-light-primary dark:bg-dark-primary shrink-0"
                    title={member.presenceLabel}
                    aria-label={member.presenceLabel}
                  />
                ) : null}
              </button>
            );
          })}
        </section>
      </div>

      {/* Upcoming Scheduled Meeting + Subtle Theme Control */}
      <div className="flex flex-col gap-gutter-sm pt-gutter-md shrink-0">
        <section
          aria-label="Next meeting"
          className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-sm"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-label-sm font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Next meeting
            </span>
            <span className="font-mono text-mono-sm tabular-nums text-light-secondary dark:text-dark-secondary">
              {upcomingMeeting.time}
            </span>
          </div>
          <p className="font-title text-title-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
            {upcomingMeeting.title}
          </p>
          <button
            type="button"
            onClick={onOpenAgenda}
            className="w-full inline-flex items-center justify-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md font-medium hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high transition-colors duration-100 whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              calendar_today
            </span>
            <span>View agenda</span>
          </button>
        </section>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
          className="flex items-center justify-between px-gutter-sm py-1.5 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container font-label text-label-md transition-colors duration-100"
        >
          <span className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              {theme === 'light' ? 'dark_mode' : 'light_mode'}
            </span>
            <span>{theme === 'light' ? 'Dark appearance' : 'Light appearance'}</span>
          </span>
        </button>
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop persistent left rail */}
      <div className="hidden lg:block h-screen sticky top-0 shrink-0">{content}</div>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={onCloseMobile}
            className="fixed inset-0 bg-black/40 backdrop-blur-[1px]"
          />
          <div className="relative z-10 h-full shadow-xl">{content}</div>
        </div>
      )}
    </>
  );
};
