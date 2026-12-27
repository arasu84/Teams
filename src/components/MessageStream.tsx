import React, { useEffect, useRef, useState } from 'react';
import {
  Attachment,
  Channel,
  CheckinResponse,
  Member,
  Message,
  Reaction,
} from '../types';
import { AsyncCheckinCard } from './AsyncCheckinCard';
import { Avatar } from './Avatar';

interface MessageStreamProps {
  title: string;
  subtitle: string;
  badgeText?: string;
  isChannel: boolean;
  channel?: Channel;
  activeHuddleChannelId: string | null;
  messages: Message[];
  members: Record<string, Member>;
  selfMemberId: string;
  onSendMessage: (text: string, attachment?: Attachment) => void;
  onToggleReaction: (messageId: string, icon: Reaction['icon'], label: string) => void;
  onAddReply: (messageId: string, text: string) => void;
  onAddCheckinResponse: (
    messageId: string,
    response: Omit<CheckinResponse, 'id' | 'timestamp'>,
  ) => void;
  onHeaderHuddleClick: () => void;
  onOpenMobileMenu: () => void;
  onShowMobileHuddle?: () => void;
}

const QUICK_REACTIONS: Array<{ icon: Reaction['icon']; label: string }> = [
  { icon: 'thumb_up', label: 'Thumbs up' },
  { icon: 'check_circle', label: 'Approved' },
  { icon: 'favorite', label: 'Love' },
  { icon: 'celebration', label: 'Celebrate' },
];

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export const MessageStream: React.FC<MessageStreamProps> = ({
  title,
  subtitle,
  badgeText,
  isChannel,
  channel,
  activeHuddleChannelId,
  messages,
  members,
  selfMemberId,
  onSendMessage,
  onToggleReaction,
  onAddReply,
  onAddCheckinResponse,
  onHeaderHuddleClick,
  onOpenMobileMenu,
  onShowMobileHuddle,
}) => {
  const [composerText, setComposerText] = useState('');
  const [pendingAttachment, setPendingAttachment] = useState<Attachment | undefined>(undefined);
  const [openThreadId, setOpenThreadId] = useState<string | null>(null);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [isRecordingClip, setIsRecordingClip] = useState(false);
  const [clipSeconds, setClipSeconds] = useState(0);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const streamEndRef = useRef<HTMLDivElement | null>(null);
  const clipTimerRef = useRef<number | null>(null);
  const prevLengthRef = useRef<number>(messages.length);

  useEffect(() => {
    if (messages.length > prevLengthRef.current) {
      streamEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
    prevLengthRef.current = messages.length;
  }, [messages.length]);

  useEffect(() => {
    return () => {
      if (clipTimerRef.current) window.clearInterval(clipTimerRef.current);
    };
  }, []);

  const isInThisHuddle = Boolean(channel && activeHuddleChannelId === channel.id);
  const isLiveHere = Boolean(channel && (channel.isLiveHuddle || isInThisHuddle));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = composerText.trim();
    if (!text && !pendingAttachment) return;
    onSendMessage(text, pendingAttachment);
    setComposerText('');
    setPendingAttachment(undefined);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPendingAttachment({
      id: `att-${Date.now()}`,
      name: file.name,
      sizeLabel: formatFileSize(file.size),
      kind: 'file',
    });
    e.target.value = '';
  };

  const handleToggleVoiceClip = () => {
    if (isRecordingClip) {
      if (clipTimerRef.current) {
        window.clearInterval(clipTimerRef.current);
        clipTimerRef.current = null;
      }
      const duration = Math.max(clipSeconds, 3);
      const mins = Math.floor(duration / 60);
      const secs = duration % 60;
      const durationLabel = `${mins}:${String(secs).padStart(2, '0')}`;
      setIsRecordingClip(false);
      setClipSeconds(0);
      setPendingAttachment({
        id: `voice-${Date.now()}`,
        name: `Voice clip (${durationLabel})`,
        sizeLabel: durationLabel,
        kind: 'voice',
        durationLabel,
      });
    } else {
      setIsRecordingClip(true);
      setClipSeconds(0);
      clipTimerRef.current = window.setInterval(() => {
        setClipSeconds((prev) => prev + 1);
      }, 1000);
    }
  };

  const handleReplySubmit = (e: React.FormEvent, messageId: string) => {
    e.preventDefault();
    const draft = (replyDrafts[messageId] || '').trim();
    if (!draft) return;
    onAddReply(messageId, draft);
    setReplyDrafts((prev) => ({ ...prev, [messageId]: '' }));
  };

  return (
    <section
      aria-label="Channel conversation"
      className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-r border-light-outline-variant dark:border-dark-outline-variant flex flex-col justify-between h-full lg:h-screen min-w-0"
    >
      {/* Channel / DM Header */}
      <header className="px-gutter-lg sm:px-gutter-xl py-gutter-lg border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-gutter-md shrink-0">
        <div className="flex items-start gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="lg:hidden mt-0.5 inline-flex items-center justify-center w-8 h-8 rounded border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              menu
            </span>
          </button>

          <div className="flex flex-col gap-gutter-xs min-w-0">
            <div className="flex items-center gap-gutter-sm flex-wrap">
              <h1 className="font-headline text-headline-sm font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                {title}
              </h1>
              {badgeText && (
                <span className="px-gutter-sm py-0.5 rounded-full bg-light-surface-variant dark:bg-dark-surface-variant text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-md font-medium shrink-0">
                  {badgeText}
                </span>
              )}
            </div>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
              {subtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {onShowMobileHuddle && (
            <button
              type="button"
              onClick={onShowMobileHuddle}
              className="lg:hidden inline-flex items-center gap-1 px-2.5 py-gutter-sm rounded border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-label text-label-md whitespace-nowrap"
            >
              <span>Stage</span>
            </button>
          )}
          <button
            type="button"
            onClick={onHeaderHuddleClick}
            className={`inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded font-label text-label-lg font-medium transition-colors duration-100 whitespace-nowrap shrink-0 ${
              isInThisHuddle || isLiveHere
                ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-light-primary-container dark:hover:opacity-90'
                : 'bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              headset_mic
            </span>
            <span>
              {isInThisHuddle ? 'In huddle' : isLiveHere ? 'Join huddle' : 'Start huddle'}
            </span>
          </button>
        </div>
      </header>

      {/* Message Stream */}
      <div className="flex-1 px-gutter-lg sm:px-gutter-xl py-gutter-lg flex flex-col gap-gutter-lg overflow-y-auto min-h-0">
        {messages.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center py-12 gap-2">
            <span
              className="material-symbols-outlined text-[28px] text-light-outline dark:text-dark-outline"
              aria-hidden="true"
            >
              forum
            </span>
            <p className="font-title text-title-md font-semibold text-light-on-surface dark:text-dark-on-surface">
              No messages yet in {title}
            </p>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-xs">
              Start the conversation below, or type /huddle to jump into an audio-first room.
            </p>
          </div>
        ) : (
          messages.map((message) => {
            if (message.checkin) {
              return (
                <AsyncCheckinCard
                  key={message.id}
                  checkin={message.checkin}
                  members={members}
                  selfMemberId={selfMemberId}
                  onAddResponse={(resp) => onAddCheckinResponse(message.id, resp)}
                />
              );
            }

            if (message.isSystemEvent) {
              return (
                <div
                  key={message.id}
                  className="flex items-center gap-2 text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-md max-w-prose"
                >
                  <span
                    className="material-symbols-outlined text-[16px] text-light-primary dark:text-dark-primary shrink-0"
                    aria-hidden="true"
                  >
                    headset_mic
                  </span>
                  <span>{message.text}</span>
                  <span className="font-mono text-mono-sm tabular-nums text-light-outline dark:text-dark-outline">
                    · {message.timestamp}
                  </span>
                </div>
              );
            }

            const author = members[message.authorId] || members[selfMemberId];
            const isThreadOpen = openThreadId === message.id;

            return (
              <article key={message.id} className="group flex items-start gap-gutter-md max-w-prose">
                <Avatar member={author} size="md" className="mt-0.5" />

                <div className="flex flex-col gap-gutter-xs min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="flex items-baseline gap-gutter-sm min-w-0">
                      <span className="font-title text-title-sm font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                        {author.name}
                      </span>
                      <span className="font-mono text-mono-sm tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0">
                        {message.timestamp}
                      </span>
                    </div>

                    {/* Subtle hover actions */}
                    <div className="hidden sm:flex items-center gap-0.5 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity shrink-0">
                      {QUICK_REACTIONS.slice(0, 2).map((r) => (
                        <button
                          key={r.icon}
                          type="button"
                          onClick={() => onToggleReaction(message.id, r.icon, r.label)}
                          aria-label={`React with ${r.label}`}
                          title={r.label}
                          className="w-6 h-6 inline-flex items-center justify-center rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors"
                        >
                          <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                            {r.icon}
                          </span>
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => setOpenThreadId(isThreadOpen ? null : message.id)}
                        aria-label="Reply in thread"
                        title="Reply in thread"
                        className="w-6 h-6 inline-flex items-center justify-center rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors"
                      >
                        <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                          reply
                        </span>
                      </button>
                    </div>
                  </div>

                  {message.text && (
                    <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface text-pretty break-words">
                      {message.text}
                    </p>
                  )}

                  {message.attachment && (
                    <div className="mt-1 inline-flex items-center gap-2 px-gutter-md py-2 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant max-w-xs">
                      <span
                        className="material-symbols-outlined text-[18px] text-light-primary dark:text-dark-primary shrink-0"
                        aria-hidden="true"
                      >
                        {message.attachment.kind === 'voice' ? 'graphic_eq' : 'description'}
                      </span>
                      <div className="min-w-0">
                        <p className="font-label text-label-md font-medium text-light-on-surface dark:text-dark-on-surface truncate">
                          {message.attachment.name}
                        </p>
                        <p className="font-mono text-mono-sm tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {message.attachment.kind === 'voice'
                            ? 'Voice clip'
                            : message.attachment.sizeLabel}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Reactions & reply link */}
                  {(message.reactions.length > 0 || message.replies.length > 0) && (
                    <div className="flex items-center gap-gutter-sm pt-gutter-xs flex-wrap">
                      {message.reactions.map((reaction) => (
                        <button
                          key={reaction.id}
                          type="button"
                          onClick={() =>
                            onToggleReaction(message.id, reaction.icon, reaction.label)
                          }
                          aria-pressed={reaction.reactedByMe}
                          aria-label={`${reaction.label}: ${reaction.count}`}
                          className={`inline-flex items-center gap-gutter-xs px-gutter-sm py-0.5 rounded-full border font-label text-label-md transition-colors duration-100 ${
                            reaction.reactedByMe
                              ? 'bg-light-surface-variant dark:bg-dark-surface-variant border-light-primary dark:border-dark-primary text-light-on-surface dark:text-dark-on-surface'
                              : 'bg-light-surface-container-low dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high'
                          }`}
                        >
                          <span
                            className={`material-symbols-outlined text-[14px] ${
                              reaction.reactedByMe
                                ? 'text-light-primary dark:text-dark-primary'
                                : 'text-light-primary dark:text-dark-primary'
                            }`}
                            aria-hidden="true"
                          >
                            {reaction.icon}
                          </span>
                          <span className="font-mono text-mono-sm tabular-nums">
                            {reaction.count}
                          </span>
                        </button>
                      ))}

                      {message.replies.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setOpenThreadId(isThreadOpen ? null : message.id)}
                          className="inline-flex items-center gap-gutter-xs text-light-primary dark:text-dark-primary font-label text-label-md font-medium hover:underline"
                        >
                          <span>
                            {message.replies.length}{' '}
                            {message.replies.length === 1 ? 'reply' : 'replies'}
                          </span>
                        </button>
                      )}
                    </div>
                  )}

                  {/* Inline Thread Drawer */}
                  {isThreadOpen && (
                    <div className="mt-2 bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-sm">
                      <div className="flex items-center justify-between">
                        <span className="font-label text-label-sm font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          Thread · {message.replies.length}{' '}
                          {message.replies.length === 1 ? 'reply' : 'replies'}
                        </span>
                        <button
                          type="button"
                          onClick={() => setOpenThreadId(null)}
                          className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
                        >
                          Hide
                        </button>
                      </div>

                      {message.replies.map((reply) => {
                        const rAuthor = members[reply.authorId] || members[selfMemberId];
                        return (
                          <div key={reply.id} className="flex items-start gap-2">
                            <Avatar member={rAuthor} size="sm" className="mt-0.5" />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-baseline gap-2">
                                <span className="font-title text-title-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
                                  {rAuthor.name}
                                </span>
                                <span className="font-mono text-mono-sm tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                                  {reply.timestamp}
                                </span>
                              </div>
                              <p className="font-body text-body-sm text-light-on-surface dark:text-dark-on-surface">
                                {reply.text}
                              </p>
                            </div>
                          </div>
                        );
                      })}

                      <form
                        onSubmit={(e) => handleReplySubmit(e, message.id)}
                        className="flex items-center gap-2 pt-1"
                      >
                        <input
                          type="text"
                          value={replyDrafts[message.id] || ''}
                          onChange={(e) =>
                            setReplyDrafts((prev) => ({
                              ...prev,
                              [message.id]: e.target.value,
                            }))
                          }
                          placeholder="Reply in thread..."
                          className="flex-1 min-w-0 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-gutter-sm py-1.5 font-body text-body-sm text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant"
                        />
                        <button
                          type="submit"
                          className="px-gutter-sm py-1.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md font-medium shrink-0"
                        >
                          Reply
                        </button>
                      </form>
                    </div>
                  )}
                </div>
              </article>
            );
          })
        )}
        <div ref={streamEndRef} />
      </div>

      {/* Message Composer */}
      <footer className="px-gutter-lg sm:px-gutter-xl py-gutter-lg border-t border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low shrink-0">
        {pendingAttachment && (
          <div className="mb-2 inline-flex items-center gap-2 px-gutter-sm py-1 rounded bg-light-surface-variant dark:bg-dark-surface-variant text-light-on-surface dark:text-dark-on-surface font-label text-label-md">
            <span className="material-symbols-outlined text-[15px] text-light-primary dark:text-dark-primary" aria-hidden="true">
              {pendingAttachment.kind === 'voice' ? 'graphic_eq' : 'attach_file'}
            </span>
            <span className="truncate max-w-[220px]">{pendingAttachment.name}</span>
            <button
              type="button"
              onClick={() => setPendingAttachment(undefined)}
              aria-label="Remove attachment"
              className="hover:text-light-error dark:hover:text-dark-error"
            >
              <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                close
              </span>
            </button>
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-gutter-sm bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-md px-gutter-md py-gutter-sm"
        >
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            onChange={handleFileChange}
            aria-hidden="true"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            aria-label="Attach file"
            title="Attach file"
            className="text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-100 shrink-0"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              attach_file
            </span>
          </button>

          <input
            type="text"
            value={composerText}
            onChange={(e) => setComposerText(e.target.value)}
            placeholder={
              isRecordingClip
                ? `Recording voice clip (${clipSeconds}s)... click mic to stop`
                : isChannel
                  ? `Message ${title.replace(' ', '')} or type /huddle...`
                  : `Message ${title}...`
            }
            className="flex-1 min-w-0 bg-transparent border-0 focus:ring-0 focus:outline-none font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant p-0"
          />

          <button
            type="button"
            onClick={handleToggleVoiceClip}
            aria-label={isRecordingClip ? 'Stop voice clip' : 'Send voice clip'}
            title={isRecordingClip ? 'Stop voice clip' : 'Record voice clip'}
            className={`transition-colors duration-100 shrink-0 ${
              isRecordingClip
                ? 'text-light-error dark:text-dark-error'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              {isRecordingClip ? 'stop_circle' : 'mic'}
            </span>
          </button>

          <button
            type="submit"
            className="inline-flex items-center justify-center px-gutter-md py-gutter-xs rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md font-medium hover:bg-light-primary-container dark:hover:opacity-90 transition-colors duration-100 shrink-0 whitespace-nowrap"
          >
            Send
          </button>
        </form>
      </footer>
    </section>
  );
};
