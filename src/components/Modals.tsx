import React, { useMemo, useState } from 'react';
import { Channel, HuddleNote, Member, Message, UpcomingMeeting } from '../types';
import { Avatar } from './Avatar';

/* ---------- Search Modal ---------- */
interface SearchModalProps {
  open: boolean;
  channels: Channel[];
  messages: Message[];
  notes: HuddleNote[];
  members: Record<string, Member>;
  onClose: () => void;
  onJumpToChannel: (channelId: string) => void;
  onJumpToDm: (memberId: string) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  open,
  channels,
  messages,
  notes,
  members,
  onClose,
  onJumpToChannel,
  onJumpToDm,
}) => {
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matchedChannels = channels.filter(
      (c) => !q || c.name.toLowerCase().includes(q) || c.topic.toLowerCase().includes(q),
    );
    const matchedMessages = q
      ? messages
          .filter(
            (m) =>
              m.text.toLowerCase().includes(q) ||
              (m.checkin && m.checkin.title.toLowerCase().includes(q)),
          )
          .slice(0, 6)
      : [];
    const matchedNotes = q
      ? notes.filter((n) => n.text.toLowerCase().includes(q)).slice(0, 4)
      : [];
    const matchedMembers = Object.values(members).filter(
      (m) => !q || m.name.toLowerCase().includes(q) || m.role.toLowerCase().includes(q),
    );
    return { matchedChannels, matchedMessages, matchedNotes, matchedMembers };
  }, [query, channels, messages, notes, members]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4"
      role="dialog"
      aria-modal="true"
      aria-label="Search workspace"
    >
      <button
        type="button"
        aria-label="Close search"
        onClick={onClose}
        className="fixed inset-0 bg-black/40 backdrop-blur-[1px]"
      />

      <div className="relative z-10 w-full max-w-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg overflow-hidden shadow-xl">
        <div className="flex items-center gap-2.5 px-gutter-lg py-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant">
          <span
            className="material-symbols-outlined text-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant"
            aria-hidden="true"
          >
            search
          </span>
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search channels, messages, people, or huddle notes..."
            className="flex-1 bg-transparent border-0 focus:outline-none focus:ring-0 font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant"
          />
          <button
            type="button"
            onClick={onClose}
            className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant px-1.5 py-0.5 rounded border border-light-outline-variant dark:border-dark-outline-variant"
          >
            Esc
          </button>
        </div>

        <div className="max-h-[55vh] overflow-y-auto p-gutter-sm flex flex-col gap-gutter-sm">
          {results.matchedChannels.length > 0 && (
            <div>
              <p className="px-gutter-sm py-1 font-label text-label-sm font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Channels
              </p>
              {results.matchedChannels.map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => {
                    onJumpToChannel(ch.id);
                    onClose();
                  }}
                  className="w-full flex items-center justify-between px-gutter-sm py-2 rounded hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container text-left"
                >
                  <span className="flex items-center gap-2 text-light-on-surface dark:text-dark-on-surface font-label text-label-lg">
                    <span className="material-symbols-outlined text-[16px] text-light-primary dark:text-dark-primary" aria-hidden="true">
                      tag
                    </span>
                    {ch.name}
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate max-w-[200px]">
                    {ch.memberCount} members
                  </span>
                </button>
              ))}
            </div>
          )}

          {results.matchedMessages.length > 0 && (
            <div>
              <p className="px-gutter-sm py-1 font-label text-label-sm font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Messages
              </p>
              {results.matchedMessages.map((msg) => {
                const author = members[msg.authorId];
                const isDm = msg.channelId.startsWith('dm-');
                return (
                  <button
                    key={msg.id}
                    type="button"
                    onClick={() => {
                      if (isDm) {
                        onJumpToDm(msg.channelId.replace('dm-', ''));
                      } else {
                        onJumpToChannel(msg.channelId);
                      }
                      onClose();
                    }}
                    className="w-full flex flex-col gap-0.5 px-gutter-sm py-2 rounded hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container text-left"
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-title text-title-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
                        {author?.name || 'Member'}
                      </span>
                      <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {isDm ? 'DM' : `#${msg.channelId}`} · {msg.timestamp}
                      </span>
                    </div>
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                      {msg.checkin ? msg.checkin.title : msg.text}
                    </p>
                  </button>
                );
              })}
            </div>
          )}

          {results.matchedNotes.length > 0 && (
            <div>
              <p className="px-gutter-sm py-1 font-label text-label-sm font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Pinned Huddle Notes
              </p>
              {results.matchedNotes.map((note) => (
                <button
                  key={note.id}
                  type="button"
                  onClick={() => {
                    onJumpToChannel(note.channelId);
                    onClose();
                  }}
                  className="w-full flex items-center gap-2 px-gutter-sm py-2 rounded hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container text-left"
                >
                  <span className="material-symbols-outlined text-[16px] text-light-primary dark:text-dark-primary" aria-hidden="true">
                    {note.done ? 'check_box' : 'check_box_outline_blank'}
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface dark:text-dark-on-surface truncate">
                    {note.text}
                  </span>
                </button>
              ))}
            </div>
          )}

          {results.matchedMembers.length > 0 && (
            <div>
              <p className="px-gutter-sm py-1 font-label text-label-sm font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                People
              </p>
              {results.matchedMembers.map((member) => (
                <button
                  key={member.id}
                  type="button"
                  onClick={() => {
                    onJumpToDm(member.id);
                    onClose();
                  }}
                  className="w-full flex items-center justify-between px-gutter-sm py-2 rounded hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container text-left"
                >
                  <span className="flex items-center gap-2.5">
                    <Avatar member={member} size="sm" />
                    <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                      {member.name}
                    </span>
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {member.role}
                  </span>
                </button>
              ))}
            </div>
          )}

          {query.trim() &&
            results.matchedChannels.length === 0 &&
            results.matchedMessages.length === 0 &&
            results.matchedNotes.length === 0 &&
            results.matchedMembers.length === 0 && (
              <p className="py-8 text-center font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                No matches found for &ldquo;{query}&rdquo;.
              </p>
            )}
        </div>
      </div>
    </div>
  );
};

/* ---------- Create Channel Modal ---------- */
interface CreateChannelModalProps {
  open: boolean;
  onClose: () => void;
  onCreate: (name: string, topic: string) => void;
}

export const CreateChannelModal: React.FC<CreateChannelModalProps> = ({
  open,
  onClose,
  onCreate,
}) => {
  const [name, setName] = useState('');
  const [topic, setTopic] = useState('');

  if (!open) return null;

  const slug = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!slug) return;
    onCreate(slug, topic.trim() || `Team discussions and live huddles for #${slug}`);
    setName('');
    setTopic('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center px-4"
      role="dialog"
      aria-modal="true"
      aria-label="Create channel"
    >
      <button
        type="button"
        aria-label="Close modal"
        onClick={onClose}
        className="fixed inset-0 bg-black/40 backdrop-blur-[1px]"
      />
      <form
        onSubmit={handleSubmit}
        className="relative z-10 w-full max-w-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-xl flex flex-col gap-gutter-lg shadow-xl"
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="font-headline text-title-lg font-semibold text-light-on-surface dark:text-dark-on-surface">
              Create channel
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
              Every channel comes with an audio-first huddle stage and synced notes.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-md font-medium text-light-on-surface dark:text-dark-on-surface">
            Channel name
          </span>
          <div className="flex items-center gap-1 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant px-gutter-sm py-2">
            <span className="font-mono text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              #
            </span>
            <input
              type="text"
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. mobile-beta"
              className="flex-1 bg-transparent border-0 focus:outline-none focus:ring-0 font-body text-body-md text-light-on-surface dark:text-dark-on-surface"
            />
          </div>
          {name && slug && (
            <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Will be created as #{slug}
            </span>
          )}
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-md font-medium text-light-on-surface dark:text-dark-on-surface">
            Topic
          </span>
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="What is this channel about?"
            className="rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant px-gutter-sm py-2 font-body text-body-md text-light-on-surface dark:text-dark-on-surface"
          />
        </label>

        <div className="flex items-center justify-end gap-gutter-sm">
          <button
            type="button"
            onClick={onClose}
            className="px-gutter-md py-gutter-sm rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md font-medium text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!slug}
            className="px-gutter-md py-gutter-sm rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md font-medium hover:bg-light-primary-container dark:hover:opacity-90 disabled:opacity-50"
          >
            Create channel
          </button>
        </div>
      </form>
    </div>
  );
};

/* ---------- Meeting Agenda Modal ---------- */
interface AgendaModalProps {
  open: boolean;
  meeting: UpcomingMeeting;
  members: Record<string, Member>;
  onClose: () => void;
  onToggleAgendaItem: (itemId: string) => void;
  onStartMeetingHuddle: () => void;
}

export const AgendaModal: React.FC<AgendaModalProps> = ({
  open,
  meeting,
  members,
  onClose,
  onToggleAgendaItem,
  onStartMeetingHuddle,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center px-4"
      role="dialog"
      aria-modal="true"
      aria-label={`${meeting.title} agenda`}
    >
      <button
        type="button"
        aria-label="Close agenda"
        onClick={onClose}
        className="fixed inset-0 bg-black/40 backdrop-blur-[1px]"
      />

      <div className="relative z-10 w-full max-w-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-xl flex flex-col gap-gutter-lg shadow-xl">
        <header className="flex items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <span className="font-mono text-mono-sm tabular-nums text-light-secondary dark:text-dark-secondary">
                {meeting.time}
              </span>
              <span className="text-light-outline dark:text-dark-outline" aria-hidden="true">
                ·
              </span>
              <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {meeting.duration}
              </span>
            </div>
            <h2 className="font-headline text-headline-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
              {meeting.title}
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {meeting.description}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              close
            </span>
          </button>
        </header>

        <div className="flex items-center gap-2">
          <div className="flex items-center -space-x-1.5">
            {meeting.attendeeIds.map((id) => {
              const member = members[id];
              if (!member) return null;
              return (
                <Avatar
                  key={id}
                  member={member}
                  size="sm"
                  className="ring-2 ring-light-surface-container-lowest dark:ring-dark-surface-container-low"
                />
              );
            })}
          </div>
          <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {meeting.attendeeIds.length} attendees · Synced to #{meeting.channelId}
          </span>
        </div>

        <ul className="border-t border-light-outline-variant dark:border-dark-outline-variant pt-gutter-md flex flex-col gap-gutter-sm">
          {meeting.agenda.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => onToggleAgendaItem(item.id)}
                className="w-full flex items-start justify-between gap-3 text-left py-1 rounded hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container px-1.5 -mx-1.5 transition-colors"
              >
                <span className="flex items-start gap-2 min-w-0">
                  <span
                    className={`material-symbols-outlined text-[18px] mt-0.5 shrink-0 ${
                      item.done
                        ? 'text-light-primary dark:text-dark-primary'
                        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                    }`}
                    aria-hidden="true"
                  >
                    {item.done ? 'check_box' : 'check_box_outline_blank'}
                  </span>
                  <span
                    className={`font-body text-body-md ${
                      item.done
                        ? 'line-through text-light-on-surface-variant dark:text-dark-on-surface-variant'
                        : 'text-light-on-surface dark:text-dark-on-surface'
                    }`}
                  >
                    {item.topic}
                  </span>
                </span>
                <span className="font-mono text-mono-sm tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0">
                  {item.owner} · {item.duration}
                </span>
              </button>
            </li>
          ))}
        </ul>

        <footer className="flex items-center justify-end gap-gutter-sm">
          <button
            type="button"
            onClick={onClose}
            className="px-gutter-md py-gutter-sm rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md font-medium text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => {
              onStartMeetingHuddle();
              onClose();
            }}
            className="inline-flex items-center gap-1.5 px-gutter-md py-gutter-sm rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md font-medium hover:bg-light-primary-container dark:hover:opacity-90"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              headset_mic
            </span>
            <span>Open huddle stage</span>
          </button>
        </footer>
      </div>
    </div>
  );
};
