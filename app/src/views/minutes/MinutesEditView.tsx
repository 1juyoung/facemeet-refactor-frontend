'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { AppShell } from '../../shared/ui/AppShell';
import { MeetingMinutes } from '@/app/src/entities/minutes/types';
import { getNoteById, updateNote, createNote } from '@/app/src/entities/minutes/api/minutesApi';
import { getMeeting } from '@/app/src/entities/meeting/api/meetingApi';
import { MinutesForm } from '../../features/minutes/ui/MinutesForm';

interface MinutesEditViewProps {
  noteId?: string; // 수정: /minutes/{noteId}/edit
  meetingId?: string; // 작성: /minutes/{meetingId}/new
}

export function MinutesEditView({ noteId, meetingId }: MinutesEditViewProps) {
  const router = useRouter();
  const [note, setNote] = useState<MeetingMinutes | undefined>(undefined);
  const [meetingTitle, setMeetingTitle] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // 저장·취소 뒤 돌아갈 회의 (수정이면 회의록이 속한 회의)
  const targetMeetingId = note?.meeting_id ?? meetingId;

  useEffect(() => {
    const load = async () => {
      try {
        const loaded = noteId ? await getNoteById(noteId) : undefined;
        setNote(loaded);
        const id = loaded?.meeting_id ?? meetingId;
        if (id) setMeetingTitle((await getMeeting(id)).title);
      } catch (err) {
        setError((err as Error).message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [noteId, meetingId]);

  const backPath = targetMeetingId ? `/minutes/${targetMeetingId}` : '/';

  const handleSubmit = async (data: { content: string }) => {
    if (noteId) await updateNote(noteId, data);
    else if (meetingId) await createNote(meetingId, data);
    router.push(backPath);
  };

  return (
    <AppShell>
      <div className="mx-auto flex max-w-3xl flex-col gap-4">
        <Link href={backPath} className="flex w-fit items-center gap-1 text-xs font-bold text-ink-muted hover:text-ink">
          <ArrowLeft size={14} />
          회의록으로
        </Link>
        <div>
          <h1 className="text-xl font-extrabold tracking-tight md:text-2xl">{noteId ? '회의록 수정' : '회의록 작성'}</h1>
          {meetingTitle && <p className="mt-1 text-sm text-ink-muted">{meetingTitle}</p>}
        </div>
        {loading ? (
          <div className="h-96 animate-pulse rounded-2xl bg-line-soft" />
        ) : error ? (
          <div className="flex flex-col items-center gap-2 rounded-2xl border border-line bg-white py-14 text-center">
            <p className="text-sm font-bold">회의록을 불러오지 못했어요</p>
            <p className="text-xs text-ink-muted">{error}</p>
          </div>
        ) : (
          <MinutesForm initial={note} onSubmit={handleSubmit} onCancel={() => router.push(backPath)} />
        )}
      </div>
    </AppShell>
  );
}
