'use client';

import type { MeetingEmotions } from '@/app/src/entities/emotion';

interface EmotionScoreChartProps {
  data: MeetingEmotions;
}

function getScoreColor(score: number): string {
  if (score >= 70) return 'bg-green-400';
  if (score >= 45) return 'bg-yellow-400';
  return 'bg-red-400';
}

function getScoreLabel(score: number): string {
  if (score >= 70) return '밝음';
  if (score >= 45) return '차분함';
  return '가라앉음';
}

function ScoreBar({ label, score }: { label: string; score: number }) {
  return (
    <div className="flex items-center gap-3">
      <span className="w-20 truncate text-right text-xs text-gray-400">{label}</span>
      <div className="flex-1 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
        <div
          className={`h-5 rounded-full transition-all ${getScoreColor(score)}`}
          style={{ width: `${Math.min(score, 100)}%` }}
        />
      </div>
      <span className="w-12 text-right text-xs font-medium text-gray-600 dark:text-gray-400">{score.toFixed(1)}</span>
    </div>
  );
}

/** 회의 중 표정 분석 결과: 평균 · 30초 구간별 · 참가자별 */
export function EmotionScoreChart({ data }: EmotionScoreChartProps) {
  if (data.average === null) {
    return <p className="text-sm text-gray-400">표정 분석 기록이 없습니다.</p>;
  }

  return (
    <div className="space-y-6">
      <div className="rounded-lg bg-gray-50 p-4 dark:bg-gray-800">
        <p className="text-sm text-gray-500">평균 분위기 점수</p>
        <p className="text-3xl font-bold text-green-500">{data.average.toFixed(1)}</p>
        <p className="text-sm text-gray-400">{getScoreLabel(data.average)}</p>
      </div>

      <div className="space-y-2">
        <p className="text-sm font-medium text-gray-700 dark:text-gray-300">시간별 분위기 변화 (30초 단위)</p>
        {data.timeline.map((t) => (
          <ScoreBar
            key={t.windowStart}
            label={new Date(t.windowStart).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            score={t.score}
          />
        ))}
      </div>

      <div className="space-y-2">
        <p className="text-sm font-medium text-gray-700 dark:text-gray-300">참가자별 평균</p>
        {data.participants.map((p) => (
          <ScoreBar key={p.userId} label={p.nickname} score={p.score} />
        ))}
      </div>
    </div>
  );
}
