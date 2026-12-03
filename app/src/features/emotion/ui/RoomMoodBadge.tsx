'use client';

import { Smile } from 'lucide-react';
import type { RoomMood } from '@/app/src/entities/emotion';
import type { EmotionStatus } from '../model/useEmotionAnalysis';
import { moodLabel } from '../model/score';
import { cn } from '@/lib/utils';

interface RoomMoodBadgeProps {
  mood: RoomMood | null;
  myStatus: EmotionStatus;
}

/** 회의실 상단: 표정 분석을 켠 참가자들의 평균 분위기 점수 */
export function RoomMoodBadge({ mood, myStatus }: RoomMoodBadgeProps) {
  const score = mood?.score ?? null;
  // 아무도 분석하지 않고 나도 꺼 두었으면 표시하지 않음
  if (score === null && myStatus === 'off') return null;

  let text: string;
  if (score !== null) text = `분위기 ${Math.round(score)} · ${moodLabel(score)}`;
  else if (myStatus === 'loading') text = '표정 분석 준비 중';
  else if (myStatus === 'error') text = '표정 분석을 시작하지 못했어요';
  else text = '분위기 측정 중 (30초)';

  return (
    <span
      title={score !== null ? `표정 분석을 켠 ${mood?.participants}명의 최근 30초 평균` : undefined}
      className={cn(
        'flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold',
        score !== null ? 'bg-brand/15 text-brand' : 'bg-room-3 text-white/60',
        myStatus === 'error' && score === null && 'text-amber-200'
      )}
    >
      <Smile size={14} />
      {text}
      {score !== null && <span className="font-normal text-white/50">{mood?.participants}명</span>}
    </span>
  );
}
