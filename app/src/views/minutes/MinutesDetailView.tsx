'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, FileText, Pencil, Plus, Smile, Trash2, Video } from 'lucide-react';
import { AppShell } from '../../shared/ui/AppShell';
import { Button } from '../../shared/ui/form';
import { MeetingMinutes } from '@/app/src/entities/minutes/types';
import { getNotesByMeeting, deleteNote } from '@/app/src/entities/minutes/api/minutesApi';
import { getMeeting } from '@/app/src/entities/meeting/api/meetingApi';
import { Meeting } from '@/app/src/entities/meeting/types';
import { getMeetingEmotions, type MeetingEmotions } from '@/app/src/entities/emotion';
import { EmotionScoreChart } from '../../features/minutes/ui/EmotionScoreChart';

type LoadState = 'loading' | 'ready' | 'error';

function formatDateTime(value: string) {
  return new Date(value).toLocaleString('ko-KR', { month: 'long', day: 'numeric', weekday: 'short', hour: '2-digit', minute: '2-digit' });
}

export function MinutesDetailView({ meetingId }: { meetingId: string }) {
  const router = useRouter();
  const [meeting, setMeeting] = useState<Meeting | null>(null);
  const [notes, setNotes] = useState<MeetingMinutes[]>([]);
  const [emotions, setEmotions] = useState<MeetingEmotions | null>(null);
  const [loadState, setLoadState] = useState<LoadState>('loading');
  const [errorMessage, setErrorMessage] = useState('');

  const load = useCallback(async () => {
    setLoadState('loading');
    try {
      const [m, n] = await Promise.all([getMeeting(meetingId), getNotesByMeeting(meetingId)]);
      setMeeting(m);
      setNotes(n);
      setLoadState('ready');
    } catch (err) {
      setErrorMessage((err as Error).message);
      setLoadState('error');
    }
    // 표정 기록은 없어도 회의록은 보여야 하므로 따로 불러오고 실패해도 무시
    getMeetingEmotions(meetingId).then(setEmotions).catch(() => setEmotions(null));
  }, [meetingId]);

  useEffect(() => {
    load();
  }, [load]);

  const handleDelete = async (id: string) => {
    if (!confirm('회의록을 삭제할까요? 삭제하면 되돌릴 수 없어요.')) return;
    try {
      await deleteNote(id);
      setNotes((prev) => prev.filter((n) => n.id !== id));
    } catch (err) {
      alert((err as Error).message);
    }
  };

  const newNotePath = `/minutes/${meetingId}/new`;

  return (
    <AppShell>
      <div className="mx-auto flex max-w-6xl flex-col gap-4">
        <Link href="/" className="flex w-fit items-center gap-1 text-xs font-bold text-ink-muted hover:text-ink">
          <ArrowLeft size={14} />
          대시보드
        </Link>

        {loadState === 'loading' ? (
          <div className="flex flex-col gap-4">
            <div className="h-14 w-72 animate-pulse rounded-lg bg-line-soft" />
            <div className="h-64 animate-pulse rounded-2xl bg-line-soft" />
          </div>
        ) : loadState === 'error' || !meeting ? (
          <div className="flex flex-col items-center gap-2 rounded-2xl border border-line bg-white py-14 text-center">
            <p className="text-sm font-bold">회의록을 불러오지 못했어요</p>
            <p className="text-xs text-ink-muted">{errorMessage || '잠시 후 다시 시도해 주세요.'}</p>
            <div className="mt-2 flex gap-2">
              <Button variant="outline" onClick={load}>
                다시 시도
              </Button>
              <Link href="/login" className="rounded-lg bg-brand px-3.5 py-2.5 text-sm font-bold text-white hover:bg-brand-600">
                로그인
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="grid size-11 place-items-center rounded-xl bg-brand-50 text-brand-600">
                  <Video size={20} />
                </span>
                <div>
                  <h1 className="text-xl font-extrabold tracking-tight md:text-2xl">{meeting.title}</h1>
                  <p className="mt-0.5 text-sm text-ink-muted">{formatDateTime(meeting.created_at)} 시작</p>
                </div>
              </div>
              <Button onClick={() => router.push(newNotePath)}>
                <Plus size={15} />
                회의록 작성
              </Button>
            </div>

            <div className="grid items-start gap-4 lg:grid-cols-[1.4fr_1fr]">
              <section className="rounded-2xl border border-line bg-white p-5">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="flex items-center gap-1.5 text-sm font-bold">
                    <FileText size={15} />
                    회의록
                  </h2>
                  <span className="text-xs font-semibold text-ink-muted">{notes.length}개</span>
                </div>
                {notes.length === 0 ? (
                  <div className="flex flex-col items-center gap-2 py-10 text-center">
                    <p className="text-sm font-bold">아직 회의록이 없어요</p>
                    <p className="text-xs text-ink-muted">회의에서 나눈 내용과 결정한 일을 남겨 보세요.</p>
                    <Button className="mt-2" onClick={() => router.push(newNotePath)}>
                      회의록 작성
                    </Button>
                  </div>
                ) : (
                  <ul className="flex flex-col gap-3">
                    {notes.map((note) => (
                      <li key={note.id} className="rounded-xl border border-line-soft bg-surface p-4">
                        <div className="flex items-center gap-2">
                          <p className="text-xs font-semibold text-ink-muted">{formatDateTime(note.date)}</p>
                          <div className="ml-auto flex gap-1">
                            <button
                              onClick={() => router.push(`/minutes/${note.id}/edit`)}
                              aria-label="회의록 수정"
                              className="rounded-lg p-1.5 text-ink-muted hover:bg-white hover:text-ink"
                            >
                              <Pencil size={14} />
                            </button>
                            <button
                              onClick={() => handleDelete(note.id)}
                              aria-label="회의록 삭제"
                              className="rounded-lg p-1.5 text-ink-muted hover:bg-red-50 hover:text-red-500"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                        <p className="mt-2 text-sm leading-relaxed whitespace-pre-wrap">{note.content}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section className="rounded-2xl border border-line bg-white p-5">
                <h2 className="mb-4 flex items-center gap-1.5 text-sm font-bold">
                  <Smile size={15} />
                  분위기 분석
                </h2>
                {emotions && emotions.average !== null ? (
                  <EmotionScoreChart data={emotions} />
                ) : (
                  <div className="flex flex-col items-center gap-2 py-8 text-center">
                    <p className="text-sm font-bold">표정 분석 기록이 없어요</p>
                    <p className="text-xs leading-relaxed text-ink-muted">
                      회의실에서 웃는 얼굴 버튼으로 표정 분석을 켜면
                      <br />
                      30초마다 분위기 점수가 기록돼요.
                    </p>
                  </div>
                )}
              </section>
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}
