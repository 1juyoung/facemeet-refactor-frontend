/** 표정 분석 감정 7가지 (face-api 표정 모델 분류, 이름은 서버와 공통) */
export type EmotionName = 'happy' | 'neutral' | 'surprise' | 'sad' | 'fear' | 'angry' | 'disgust';
export type Emotions = Record<EmotionName, number>;

/** 30초 구간 결과 (클라이언트 → 서버 'emotion:window') */
export interface EmotionWindowPayload {
  windowStart: string;
  score: number;
  emotions: Emotions;
  faceRatio: number;
  samples: number;
}

/** 회의실 분위기 (서버 → 클라이언트 'emotion:room') */
export interface RoomMood {
  /** 참가자 평균 점수, 분석 중인 사람이 없으면 null */
  score: number | null;
  participants: number;
  updatedAt: string;
}

/** GET /api/meetings/:id/emotions */
export interface MeetingEmotions {
  average: number | null;
  timeline: Array<{ windowStart: string; score: number; participants: number }>;
  participants: Array<{ userId: string; nickname: string; score: number; emotions: Emotions; windows: number }>;
}
