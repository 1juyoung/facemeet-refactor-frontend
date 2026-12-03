import type { Emotions } from '@/app/src/entities/emotion';

// 얼굴 찾기(SSD MobileNet) + 표정(face expression) 모델만 사용한다. 모델 파일은 public/models/face-api 에 있다.
// Human 라이브러리 표정 모델은 같은 사진 비교에서 웃는 얼굴을 sad로 읽는 등 정확도가 낮아 face-api로 교체했다.
const MODEL_URL = '/models/face-api';
const MIN_CONFIDENCE = 0.5;

type FaceApi = typeof import('@vladmandic/face-api');

// face-api 감정 이름 → 서비스 공통 감정 이름
const NAME_MAP: Record<string, keyof Emotions> = {
  happy: 'happy',
  neutral: 'neutral',
  surprised: 'surprise',
  sad: 'sad',
  fearful: 'fear',
  angry: 'angry',
  disgusted: 'disgust',
};

export interface EmotionDetector {
  /** 얼굴이 없으면 null, 있으면 감정 7가지 확률 */
  detect: (video: HTMLVideoElement) => Promise<Partial<Emotions> | null>;
}

let loading: Promise<EmotionDetector> | null = null;

async function create(): Promise<EmotionDetector> {
  const faceapi: FaceApi = await import('@vladmandic/face-api');
  // face-api 타입 정의에 tf 함수 일부가 빠져 있어 필요한 것만 타입을 붙여 사용
  const tf = faceapi.tf as unknown as { setBackend: (name: string) => Promise<boolean>; ready: () => Promise<void> };
  await tf.setBackend('webgl');
  await tf.ready();
  await Promise.all([
    faceapi.nets.ssdMobilenetv1.loadFromUri(MODEL_URL),
    faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL),
  ]);
  const options = new faceapi.SsdMobilenetv1Options({ minConfidence: MIN_CONFIDENCE, maxResults: 1 });

  return {
    async detect(video) {
      const result = await faceapi.detectSingleFace(video, options).withFaceExpressions();
      if (!result) return null;
      const emotions: Partial<Emotions> = {};
      for (const [name, prob] of Object.entries(result.expressions)) {
        const key = NAME_MAP[name];
        if (key && typeof prob === 'number') emotions[key] = prob;
      }
      return emotions;
    },
  };
}

/** 모델을 한 번만 불러온다 (브라우저에서만 호출) */
export function loadEmotionDetector(): Promise<EmotionDetector> {
  loading ??= create().catch((err) => {
    loading = null; // 다음에 다시 시도할 수 있게
    throw err;
  });
  return loading;
}
