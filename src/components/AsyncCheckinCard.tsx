import React, { useEffect, useRef, useState } from 'react';
import { AsyncCheckinData, CheckinResponse, Member } from '../types';
import { Avatar } from './Avatar';

interface AsyncCheckinCardProps {
  checkin: AsyncCheckinData;
  members: Record<string, Member>;
  selfMemberId: string;
  onAddResponse: (response: Omit<CheckinResponse, 'id' | 'timestamp'>) => void;
}

const STATUS_STYLE: Record<CheckinResponse['status'], string> = {
  Go: 'text-light-primary dark:text-dark-primary',
  Caution: 'text-light-secondary dark:text-dark-secondary',
  'No-Go': 'text-light-error dark:text-dark-error',
};

function formatSeconds(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export const AsyncCheckinCard: React.FC<AsyncCheckinCardProps> = ({
  checkin,
  members,
  selfMemberId,
  onAddResponse,
}) => {
  const [mode, setMode] = useState<'idle' | 'summary' | 'recording' | 'review-voice'>('idle');
  const [expanded, setExpanded] = useState(false);
  const [summaryText, setSummaryText] = useState('');
  const [status, setStatus] = useState<CheckinResponse['status']>('Go');
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [voiceNoteText, setVoiceNoteText] = useState(
    'Product squad is Go. Release checklist synced and monitoring dashboards verified.',
  );
  const timerRef = useRef<number | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (audioUrl) URL.revokeObjectURL(audioUrl);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
    };
  }, [audioUrl]);

  const startRecording = async () => {
    setRecordSeconds(0);
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioUrl(null);
    }
    setMode('recording');

    timerRef.current = window.setInterval(() => {
      setRecordSeconds((prev) => (prev >= 59 ? 60 : prev + 1));
    }, 1000);

    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const recorder = new MediaRecorder(stream);
        const chunks: BlobPart[] = [];
        recorder.ondataavailable = (ev) => {
          if (ev.data.size > 0) chunks.push(ev.data);
        };
        recorder.onstop = () => {
          stream.getTracks().forEach((t) => t.stop());
          if (chunks.length > 0) {
            const blob = new Blob(chunks, { type: 'audio/webm' });
            setAudioUrl(URL.createObjectURL(blob));
          }
        };
        mediaRecorderRef.current = recorder;
        recorder.start();
      }
    } catch {
      // Fallback to timer-only voice note capture when mic access is unavailable
      mediaRecorderRef.current = null;
    }
  };

  const stopRecording = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setMode('review-voice');
  };

  const cancelMode = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setMode('idle');
    setSummaryText('');
  };

  const handleSubmitSummary = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = summaryText.trim();
    if (!cleaned) return;
    onAddResponse({
      authorId: selfMemberId,
      status,
      type: 'summary',
      text: cleaned,
    });
    setSummaryText('');
    setMode('idle');
    setExpanded(true);
  };

  const handleSubmitVoice = () => {
    const duration = Math.max(recordSeconds, 4);
    onAddResponse({
      authorId: selfMemberId,
      status,
      type: 'voice',
      text: voiceNoteText.trim() || 'Recorded a quick squad release check-in.',
      durationLabel: formatSeconds(duration),
    });
    setMode('idle');
    setExpanded(true);
  };

  const respondedCount = checkin.responses.length;
  const totalCount = Math.max(checkin.totalExpected, respondedCount);

  return (
    <article className="bg-light-surface dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md max-w-prose">
      <header className="flex items-center justify-between gap-gutter-sm flex-wrap">
        <div className="flex items-center gap-gutter-sm min-w-0">
          <span
            className="material-symbols-outlined text-[18px] text-light-secondary dark:text-dark-secondary shrink-0"
            aria-hidden="true"
          >
            graphic_eq
          </span>
          <h2 className="font-title text-title-md font-semibold text-light-on-surface dark:text-dark-on-surface">
            {checkin.title}
          </h2>
        </div>
        <span className="px-gutter-sm py-gutter-xs rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-label text-label-md font-medium shrink-0">
          {checkin.dueLabel}
        </span>
      </header>

      <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
        {checkin.description}
      </p>

      {/* Inline recording panel */}
      {mode === 'recording' && (
        <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded p-gutter-md flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="w-2.5 h-2.5 rounded-full bg-light-error dark:bg-dark-error animate-pulse shrink-0" />
              <span className="font-label text-label-md font-medium text-light-on-surface dark:text-dark-on-surface">
                Recording voice note
              </span>
              <span className="font-mono text-mono-sm tabular-nums text-light-secondary dark:text-dark-secondary">
                {formatSeconds(recordSeconds)} / 1:00
              </span>
            </div>
            <div className="flex items-center gap-1" aria-hidden="true">
              {[8, 16, 12, 20, 14, 18, 10, 15].map((h, i) => (
                <span
                  key={i}
                  style={{ height: `${Math.max(6, ((h + recordSeconds * 3 + i * 5) % 18) + 4)}px` }}
                  className="w-1 rounded-full bg-light-primary dark:bg-dark-primary transition-all duration-200"
                />
              ))}
            </div>
          </div>
          <div className="flex items-center gap-gutter-sm pt-1">
            <button
              type="button"
              onClick={stopRecording}
              className="inline-flex items-center gap-1.5 px-gutter-md py-1.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md font-medium hover:bg-light-primary-container dark:hover:opacity-90 transition-colors"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                stop
              </span>
              <span>Stop &amp; review</span>
            </button>
            <button
              type="button"
              onClick={cancelMode}
              className="px-gutter-md py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Voice note review panel */}
      {mode === 'review-voice' && (
        <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded p-gutter-md flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="font-label text-label-md font-medium text-light-on-surface dark:text-dark-on-surface flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[16px] text-light-primary dark:text-dark-primary" aria-hidden="true">
                mic
              </span>
              Voice note ready ({formatSeconds(Math.max(recordSeconds, 4))})
            </span>
            <div className="flex items-center gap-1">
              {(['Go', 'Caution', 'No-Go'] as const).map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setStatus(option)}
                  className={`px-2 py-0.5 rounded font-label text-label-sm border transition-colors ${
                    status === option
                      ? 'bg-light-surface-variant dark:bg-dark-surface-variant border-light-primary dark:border-dark-primary text-light-on-surface dark:text-dark-on-surface font-medium'
                      : 'border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant'
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>

          {audioUrl && <audio src={audioUrl} controls className="w-full h-8" />}

          <input
            type="text"
            value={voiceNoteText}
            onChange={(e) => setVoiceNoteText(e.target.value)}
            placeholder="Optional transcript caption..."
            className="w-full rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-gutter-sm py-1.5 font-body text-body-md text-light-on-surface dark:text-dark-on-surface"
          />

          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              onClick={handleSubmitVoice}
              className="px-gutter-md py-1.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md font-medium hover:bg-light-primary-container dark:hover:opacity-90 transition-colors"
            >
              Post voice note
            </button>
            <button
              type="button"
              onClick={cancelMode}
              className="px-gutter-md py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors"
            >
              Discard
            </button>
          </div>
        </div>
      )}

      {/* Summary inline form */}
      {mode === 'summary' && (
        <form
          onSubmit={handleSubmitSummary}
          className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded p-gutter-md flex flex-col gap-gutter-sm"
        >
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="font-label text-label-md font-medium text-light-on-surface dark:text-dark-on-surface">
              Squad status
            </span>
            <div className="flex items-center gap-1">
              {(['Go', 'Caution', 'No-Go'] as const).map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setStatus(option)}
                  className={`px-2.5 py-0.5 rounded font-label text-label-sm border transition-colors ${
                    status === option
                      ? 'bg-light-surface-variant dark:bg-dark-surface-variant border-light-primary dark:border-dark-primary text-light-on-surface dark:text-dark-on-surface font-medium'
                      : 'border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant'
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>

          <textarea
            rows={2}
            value={summaryText}
            onChange={(e) => setSummaryText(e.target.value)}
            placeholder="Share a concise bullet summary for your squad..."
            className="w-full rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-gutter-sm py-2 font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant resize-none"
          />

          <div className="flex items-center gap-gutter-sm">
            <button
              type="submit"
              disabled={!summaryText.trim()}
              className="px-gutter-md py-1.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md font-medium hover:bg-light-primary-container dark:hover:opacity-90 disabled:opacity-50 transition-colors"
            >
              Submit summary
            </button>
            <button
              type="button"
              onClick={cancelMode}
              className="px-gutter-md py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Expandable responses */}
      {expanded && checkin.responses.length > 0 && (
        <ul className="border-t border-light-outline-variant dark:border-dark-outline-variant pt-gutter-sm flex flex-col gap-gutter-sm">
          {checkin.responses.map((resp) => {
            const member = members[resp.authorId];
            if (!member) return null;
            return (
              <li key={resp.id} className="flex items-start gap-2.5">
                <Avatar member={member} size="sm" className="mt-0.5" />
                <div className="flex flex-col gap-0.5 min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-title text-title-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
                      {member.name}
                    </span>
                    <span className={`font-label text-label-sm font-medium ${STATUS_STYLE[resp.status]}`}>
                      {resp.status}
                    </span>
                    <span className="text-light-outline dark:text-dark-outline text-xs" aria-hidden="true">
                      ·
                    </span>
                    <span className="font-mono text-mono-sm tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {resp.type === 'voice' && resp.durationLabel ? `Voice ${resp.durationLabel}` : resp.timestamp}
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {resp.text}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <footer className="flex items-center justify-between gap-gutter-sm flex-wrap">
        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={startRecording}
            disabled={mode === 'recording'}
            className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md font-medium hover:bg-light-primary-container dark:hover:opacity-90 disabled:opacity-60 transition-colors duration-100 whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              mic
            </span>
            <span>Record voice note</span>
          </button>
          <button
            type="button"
            onClick={() => setMode(mode === 'summary' ? 'idle' : 'summary')}
            className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-label text-label-md font-medium hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors duration-100 whitespace-nowrap"
          >
            <span>Add summary</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary transition-colors whitespace-nowrap"
        >
          {respondedCount} of {totalCount} responded
        </button>
      </footer>
    </article>
  );
};
