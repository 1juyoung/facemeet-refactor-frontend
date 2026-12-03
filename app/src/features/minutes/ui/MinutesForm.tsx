'use client';

import { useState } from 'react';
import { MeetingMinutes } from '@/app/src/entities/minutes/types';
import { Button, FormMessage, inputClass } from '@/app/src/shared/ui/form';
import { cn } from '@/lib/utils';

interface MinutesFormProps {
  initial?: MeetingMinutes;
  onSubmit: (data: { content: string }) => Promise<void>;
  onCancel?: () => void;
}

export function MinutesForm({ initial, onSubmit, onCancel }: MinutesFormProps) {
  const [content, setContent] = useState(initial?.content ?? '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    setError('');
    setLoading(true);
    try {
      await onSubmit({ content: content.trim() });
    } catch (err) {
      setError((err as Error).message);
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5">
      <label htmlFor="content" className="flex flex-col gap-1.5">
        <span className="flex items-center justify-between text-xs font-bold text-ink-sub">
          회의 내용
          <span className="font-semibold text-ink-muted">{content.length.toLocaleString()}자</span>
        </span>
        <textarea
          id="content"
          className={cn(inputClass, 'min-h-[320px] resize-y leading-relaxed')}
          placeholder={'논의한 내용, 결정한 일, 다음에 할 일을 적어 보세요.\n\n예) 다음 주까지 화면 공유 기능 구현'}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          required
        />
      </label>
      {error && <FormMessage type="error">{error}</FormMessage>}
      <div className="flex justify-end gap-2">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            취소
          </Button>
        )}
        <Button type="submit" disabled={loading || !content.trim()}>
          {loading ? '저장 중' : '저장'}
        </Button>
      </div>
    </form>
  );
}
