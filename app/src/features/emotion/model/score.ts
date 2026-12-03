import type { EmotionName, Emotions } from '@/app/src/entities/emotion';

export const EMOTION_NAMES: EmotionName[] = ['happy', 'neutral', 'surprise', 'sad', 'fear', 'angry', 'disgust'];

/** 감정별 가중치 (원본 졸업작품 공식) */
const WEIGHTS: Emotions = {
  happy: 1.0,
  neutral: 0.5,
  surprise: 0.5,
  sad: 0.3,
  fear: 0.2,
  angry: 0.1,
  disgust: 0.1,
};

export function emptyEmotions(): Emotions {
  return { happy: 0, neutral: 0, surprise: 0, sad: 0, fear: 0, angry: 0, disgust: 0 };
}

/** 감정 확률 × 가중치의 합을 0~100 점수로 */
export function scoreOf(emotions: Emotions): number {
  const total = EMOTION_NAMES.reduce((sum, name) => sum + emotions[name] * WEIGHTS[name], 0);
  return Math.round(Math.min(Math.max(total, 0), 1) * 1000) / 10;
}

export function moodLabel(score: number): string {
  if (score >= 70) return '밝음';
  if (score >= 45) return '차분함';
  return '가라앉음';
}
