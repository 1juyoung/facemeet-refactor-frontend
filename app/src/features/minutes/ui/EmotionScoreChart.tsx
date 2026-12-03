'use client';

import type { MeetingEmotions } from '@/app/src/entities/emotion';
import { cn } from '@/lib/utils';

function moodLabel(score: number): string {
  if (score >= 70) return '밝음';
  if (score >= 45) return '차분함';
  return '가라앉음';
}

function barColor(score: number): string {
  if (score >= 70) return 'bg-brand';
  if (score >= 45) return 'bg-brand/50';
  return 'bg-ink-faint';
}

function timeLabel(iso: string) {
  return new Date(iso).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });
}

/** 회의 표정 분석 결과: 평균 · 30초 구간별 흐름 · 참가자별 평균 */
export function EmotionScoreChart({ data }: { data: MeetingEmotions }) {
  if (data.average === null) return null;
  const timeline = data.timeline;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-end gap-2">
        <p className="text-4xl font-extrabold tracking-tight text-brand-600">{Math.round(data.average)}</p>
        <p className="pb-1 text-sm font-bold text-ink-sub">{moodLabel(data.average)}</p>
        <p className="ml-auto pb-1 text-xs text-ink-muted">0~100점 · 회의 전체 평균</p>
      </div>

      <div>
        <p className="mb-2 text-xs font-bold text-ink-sub">시간별 흐름 (30초 단위)</p>
        <div className="flex h-28 items-end gap-1 rounded-xl bg-surface p-3" role="img" aria-label="30초 구간별 분위기 점수 막대 그래프">
          {timeline.map((t) => (
            <div
              key={t.windowStart}
              title={`${timeLabel(t.windowStart)} · ${t.score}점 · ${t.participants}명`}
              className={cn('min-w-1 flex-1 rounded-t', barColor(t.score))}
              style={{ height: `${Math.max(t.score, 4)}%` }}
            />
          ))}
        </div>
        {timeline.length > 0 && (
          <div className="mt-1 flex justify-between text-[11px] text-ink-muted">
            <span>{timeLabel(timeline[0].windowStart)}</span>
            {timeline.length > 1 && <span>{timeLabel(timeline[timeline.length - 1].windowStart)}</span>}
          </div>
        )}
      </div>

      <div>
        <p className="mb-2 text-xs font-bold text-ink-sub">참가자별 평균</p>
        <ul className="flex flex-col gap-2">
          {data.participants.map((p) => (
            <li key={p.userId} className="flex items-center gap-3">
              <span className="grid size-7 shrink-0 place-items-center rounded-full bg-brand-50 text-xs font-bold text-brand-600">
                {p.nickname.slice(0, 1)}
              </span>
              <span className="w-16 truncate text-xs font-semibold">{p.nickname}</span>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-line-soft">
                <div className={cn('h-full rounded-full', barColor(p.score))} style={{ width: `${p.score}%` }} />
              </div>
              <span className="w-9 text-right text-xs font-bold">{Math.round(p.score)}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
