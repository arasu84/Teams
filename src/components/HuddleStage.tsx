import React, { useEffect, useRef, useState } from 'react';
import { Channel, HuddleNote, Member } from '../types';
import { Avatar } from './Avatar';

interface HuddleStageProps {
  channel: Channel;
  isJoined: boolean;
  elapsedSeconds: number;
  micMuted: boolean;
  camOn: boolean;
  screenSharing: boolean;
  selfViewHidden: boolean;
  speakingMemberId: string;
  members: Record<string, Member>;
  notes: HuddleNote[];
  onToggleMic: () => void;
  onToggleCam: () => void;
  onToggleScreenShare: () => void;
  onToggleSelfView: () => void;
  onLeaveHuddle: () => void;
  onJoinHuddle: () => void;
  onCycleSpeaker: (memberId: string) => void;
  onToggleNote: (noteId: string) => void;
  onAddNote: (text: string) => void;
  onDeleteNote: (noteId: string) => void;
}

function formatTimer(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const HuddleStage: React.FC<HuddleStageProps> = ({
  channel,
  isJoined,
  elapsedSeconds,
  micMuted,
  camOn,
  screenSharing,
  selfViewHidden,
  speakingMemberId,
  members,
  notes,
  onToggleMic,
  onToggleCam,
  onToggleScreenShare,
  onToggleSelfView,
  onLeaveHuddle,
  onJoinHuddle,
  onCycleSpeaker,
  onToggleNote,
  onAddNote,
  onDeleteNote,
}) => {
  const [newNoteText, setNewNoteText] = useState('');
  const [showAddNote, setShowAddNote] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [cameraStreamActive, setCameraStreamActive] = useState(false);

  // Attempt live self webcam preview only when user turns camera on AND self-view is visible
  useEffect(() => {
    let activeStream: MediaStream | null = null;
    const enablePreview = async () => {
      if (isJoined && camOn && !selfViewHidden && navigator.mediaDevices?.getUserMedia) {
        try {
          activeStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
          if (videoRef.current) {
            videoRef.current.srcObject = activeStream;
            setCameraStreamActive(true);
          }
        } catch {
          setCameraStreamActive(false);
        }
      } else {
        setCameraStreamActive(false);
      }
    };
    enablePreview();

    return () => {
      if (activeStream) {
        activeStream.getTracks().forEach((t) => t.stop());
      }
    };
  }, [isJoined, camOn, selfViewHidden]);

  const handleNoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newNoteText.trim();
    if (!cleaned) return;
    onAddNote(cleaned);
    setNewNoteText('');
    setShowAddNote(false);
  };

  const maya = members.maya;
  const daniel = members.daniel;
  const priya = members.priya;
  const lucas = members.lucas;

  const participantOrder = [
    { member: maya, baseStatus: 'Speaking', baseIcon: 'graphic_eq', muted: false },
    { member: daniel, baseStatus: 'Muted', baseIcon: 'mic_off', muted: true },
    { member: priya, baseStatus: 'Listening', baseIcon: 'mic', muted: false },
  ];

  return (
    <section
      aria-label="Live team huddle stage"
      className="bg-light-surface dark:bg-dark-surface flex flex-col justify-between p-gutter-lg gap-gutter-lg h-full lg:h-screen overflow-y-auto"
    >
      <div className="flex flex-col gap-gutter-lg">
        {/* Huddle Stage Header */}
        <header className="flex items-start justify-between gap-gutter-sm">
          <div className="flex flex-col gap-gutter-xs min-w-0">
            <div className="flex items-center gap-gutter-sm flex-wrap">
              <h2 className="font-headline text-title-lg font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                {channel.huddleTitle}
              </h2>
              {isJoined && (
                <span className="font-mono text-mono-sm tabular-nums text-light-primary dark:text-dark-primary bg-light-surface-variant dark:bg-dark-surface-variant px-gutter-sm py-0.5 rounded-full shrink-0">
                  {formatTimer(elapsedSeconds)}
                </span>
              )}
            </div>
            <div className="flex items-center gap-gutter-xs">
              <span
                className="material-symbols-outlined text-[14px] text-light-secondary dark:text-dark-secondary shrink-0"
                aria-hidden="true"
              >
                {selfViewHidden ? 'visibility_off' : 'visibility'}
              </span>
              <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                {isJoined
                  ? selfViewHidden
                    ? 'Audio-first · Self-view hidden'
                    : 'Audio-first · Self-view visible'
                  : 'Huddle idle · Ready when you are'}
              </span>
            </div>
          </div>

          {isJoined && (
            <button
              type="button"
              onClick={onToggleSelfView}
              className="px-gutter-sm py-gutter-xs rounded bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md font-medium text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors duration-100 shrink-0 whitespace-nowrap"
            >
              {selfViewHidden ? 'Show self-view' : 'Hide self-view'}
            </button>
          )}
        </header>

        {/* Active Screen Share Preview */}
        {isJoined && screenSharing && (
          <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-primary dark:border-dark-primary rounded-md p-gutter-md flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className="material-symbols-outlined text-[18px] text-light-primary dark:text-dark-primary shrink-0"
                aria-hidden="true"
              >
                present_to_all
              </span>
              <div className="min-w-0">
                <p className="font-title text-title-sm font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                  Sharing your screen
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                  Everyone in #{channel.name} can view your active window
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onToggleScreenShare}
              className="px-gutter-sm py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high shrink-0 whitespace-nowrap"
            >
              Stop
            </button>
          </div>
        )}

        {/* Participant Grid (2x2) when joined */}
        {isJoined ? (
          <div className="grid grid-cols-2 gap-gutter-md">
            {participantOrder.map(({ member, muted }) => {
              const isSpeaking = speakingMemberId === member.id;
              const statusLabel = isSpeaking ? 'Speaking' : muted ? 'Muted' : 'Listening';
              const iconName = isSpeaking ? 'graphic_eq' : muted ? 'mic_off' : 'mic';

              return (
                <button
                  key={member.id}
                  type="button"
                  onClick={() => onCycleSpeaker(member.id)}
                  title={`Focus ${member.name} as speaker`}
                  className={`bg-light-surface-container-lowest dark:bg-dark-surface-container-low rounded-md p-gutter-lg flex flex-col items-center justify-center gap-gutter-sm transition-colors duration-100 ${
                    isSpeaking
                      ? 'border-2 border-light-primary dark:border-dark-primary'
                      : 'border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container'
                  }`}
                >
                  <div className="relative">
                    <Avatar member={member} size="lg" />
                    <span
                      className={`absolute -bottom-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center border-2 border-light-surface-container-lowest dark:border-dark-surface-container-low ${
                        isSpeaking
                          ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                          : 'bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                        {iconName}
                      </span>
                    </span>
                  </div>
                  <div className="text-center min-w-0 w-full">
                    <p className="font-title text-title-sm font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                      {member.name}
                    </p>
                    <p
                      className={`font-label text-label-md font-medium ${
                        isSpeaking
                          ? 'text-light-primary dark:text-dark-primary'
                          : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                      }`}
                    >
                      {statusLabel}
                    </p>
                  </div>
                </button>
              );
            })}

            {/* Participant 4: You (Lucas Rivera) */}
            <div className="bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg flex flex-col items-center justify-center gap-gutter-sm">
              <div className="relative">
                {!selfViewHidden ? (
                  cameraStreamActive ? (
                    <video
                      ref={videoRef}
                      autoPlay
                      muted
                      playsInline
                      className="w-16 h-16 rounded-full object-cover scale-x-[-1] border border-light-outline-variant dark:border-dark-outline-variant"
                    />
                  ) : (
                    <Avatar member={lucas} size="lg" />
                  )
                ) : (
                  <div className="w-16 h-16 rounded-full bg-light-surface-variant dark:bg-dark-surface-variant text-light-on-surface-variant dark:text-dark-on-surface-variant flex items-center justify-center">
                    <span className="font-headline text-title-lg font-semibold">You</span>
                  </div>
                )}

                {(!selfViewHidden || micMuted) && (
                  <span
                    className={`absolute -bottom-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center border-2 border-light-surface-container-low dark:border-dark-surface-container ${
                      micMuted
                        ? 'bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container'
                        : 'bg-light-surface-container dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                      {micMuted ? 'mic_off' : 'mic'}
                    </span>
                  </span>
                )}
              </div>
              <div className="text-center min-w-0 w-full">
                <p className="font-title text-title-sm font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                  {lucas.name}
                </p>
                <p className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {micMuted ? 'Muted' : camOn ? 'Camera on' : 'Audio ready'}
                </p>
              </div>
            </div>
          </div>
        ) : (
          /* Calm Huddle Ready / Rejoin card when user left */
          <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-xl flex flex-col items-center text-center gap-gutter-md">
            <div className="flex items-center -space-x-2">
              <Avatar member={maya} size="md" className="ring-2 ring-light-surface-container-lowest dark:ring-dark-surface-container-low" />
              <Avatar member={daniel} size="md" className="ring-2 ring-light-surface-container-lowest dark:ring-dark-surface-container-low" />
              <Avatar member={priya} size="md" className="ring-2 ring-light-surface-container-lowest dark:ring-dark-surface-container-low" />
            </div>
            <div className="flex flex-col gap-1">
              <p className="font-title text-title-md font-semibold text-light-on-surface dark:text-dark-on-surface">
                {channel.isLiveHuddle ? '3 teammates are in this huddle' : `Start a huddle in #${channel.name}`}
              </p>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-xs">
                Drop in with audio-first defaults and self-view hidden. Notes stay synced to the channel.
              </p>
            </div>
            <button
              type="button"
              onClick={onJoinHuddle}
              className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg font-medium hover:bg-light-primary-container dark:hover:opacity-90 transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                headset_mic
              </span>
              <span>{channel.isLiveHuddle ? 'Rejoin huddle' : 'Start huddle'}</span>
            </button>
          </div>
        )}

        {/* Pinned Meeting Notes & Action Items */}
        <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
          <header className="flex items-center justify-between gap-gutter-sm">
            <div className="flex items-center gap-gutter-sm min-w-0">
              <span
                className="material-symbols-outlined text-[18px] text-light-primary dark:text-dark-primary shrink-0"
                aria-hidden="true"
              >
                checklist
              </span>
              <h3 className="font-title text-title-md font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                Pinned Huddle Notes
              </h3>
            </div>
            <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0">
              Synced to #{channel.name}
            </span>
          </header>

          <ul className="flex flex-col gap-gutter-sm">
            {notes.length === 0 ? (
              <li className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant py-1">
                No action items yet for #{channel.name}.
              </li>
            ) : (
              notes.map((note) => (
                <li key={note.id} className="group flex items-start gap-gutter-sm">
                  <button
                    type="button"
                    onClick={() => onToggleNote(note.id)}
                    aria-label={note.done ? 'Mark action item incomplete' : 'Mark action item complete'}
                    className="flex items-start gap-gutter-sm text-left flex-1 min-w-0"
                  >
                    <span
                      className={`material-symbols-outlined text-[18px] mt-0.5 shrink-0 ${
                        note.done
                          ? 'text-light-primary dark:text-dark-primary'
                          : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                      }`}
                      aria-hidden="true"
                    >
                      {note.done ? 'check_box' : 'check_box_outline_blank'}
                    </span>
                    <span
                      className={`font-body text-body-md ${
                        note.done
                          ? 'line-through text-light-on-surface-variant dark:text-dark-on-surface-variant'
                          : 'text-light-on-surface dark:text-dark-on-surface'
                      }`}
                    >
                      {note.text}
                      {note.assignee && (
                        <>
                          {' — '}
                          <strong className="font-semibold text-light-on-surface dark:text-dark-on-surface">
                            {note.assignee}
                          </strong>
                        </>
                      )}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteNote(note.id)}
                    aria-label="Remove note"
                    className="opacity-0 group-hover:opacity-100 focus:opacity-100 p-0.5 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-error dark:hover:text-dark-error transition-opacity shrink-0"
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      close
                    </span>
                  </button>
                </li>
              ))
            )}
          </ul>

          {showAddNote ? (
            <form onSubmit={handleNoteSubmit} className="flex items-center gap-gutter-xs pt-1">
              <input
                type="text"
                autoFocus
                value={newNoteText}
                onChange={(e) => setNewNoteText(e.target.value)}
                placeholder="Add action item..."
                className="flex-1 min-w-0 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant px-gutter-sm py-1.5 font-body text-body-sm text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant"
              />
              <button
                type="submit"
                className="px-gutter-sm py-1.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md font-medium shrink-0"
              >
                Add
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowAddNote(false);
                  setNewNoteText('');
                }}
                className="px-2 py-1.5 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container font-label text-label-md shrink-0"
              >
                Cancel
              </button>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => setShowAddNote(true)}
              className="self-start inline-flex items-center gap-1 font-label text-label-md text-light-primary dark:text-dark-primary hover:underline pt-0.5"
            >
              <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                add
              </span>
              <span>Add action item</span>
            </button>
          )}
        </article>
      </div>

      {/* Huddle Controls Bar */}
      {isJoined && (
        <footer className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md flex items-center justify-between gap-gutter-sm shrink-0">
          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              onClick={onToggleMic}
              aria-label={micMuted ? 'Unmute microphone' : 'Mute microphone'}
              title={micMuted ? 'Unmute microphone' : 'Mute microphone'}
              className={`inline-flex items-center justify-center w-10 h-10 rounded border transition-colors duration-100 ${
                micMuted
                  ? 'bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container border-light-error/30 dark:border-dark-error/30'
                  : 'bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high'
              }`}
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                {micMuted ? 'mic_off' : 'mic'}
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleCam}
              aria-label={camOn ? 'Turn off camera' : 'Turn on camera'}
              title={camOn ? 'Turn off camera' : 'Turn on camera'}
              className={`inline-flex items-center justify-center w-10 h-10 rounded border transition-colors duration-100 ${
                camOn
                  ? 'bg-light-surface-variant dark:bg-dark-surface-variant text-light-primary dark:text-dark-primary border-light-primary/40 dark:border-dark-primary/40'
                  : 'bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high'
              }`}
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                {camOn ? 'videocam' : 'videocam_off'}
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleScreenShare}
              aria-label={screenSharing ? 'Stop sharing screen' : 'Share screen'}
              title={screenSharing ? 'Stop sharing screen' : 'Share screen'}
              className={`inline-flex items-center justify-center w-10 h-10 rounded border transition-colors duration-100 ${
                screenSharing
                  ? 'bg-light-surface-variant dark:bg-dark-surface-variant text-light-primary dark:text-dark-primary border-light-primary/40 dark:border-dark-primary/40'
                  : 'bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high'
              }`}
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                present_to_all
              </span>
            </button>
          </div>

          <button
            type="button"
            onClick={onLeaveHuddle}
            className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-light-error dark:bg-dark-error text-light-on-error dark:text-dark-on-error font-label text-label-lg font-medium hover:opacity-90 transition-opacity duration-100 whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              call_end
            </span>
            <span>Leave huddle</span>
          </button>
        </footer>
      )}
    </section>
  );
};
