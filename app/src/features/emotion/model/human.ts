import type { Human } from '@vladmandic/human';

// 얼굴 찾기(blazeface) + 표정(emotion) 모델만 사용한다. 모델 파일은 public/models/human 에 있다.
const CONFIG = {
  modelBasePath: '/models/human/',
  backend: 'webgl' as const,
  cacheSensitivity: 0,
  debug: false,
  warmup: 'none' as const,
  face: {
    enabled: true,
    detector: { enabled: true, rotation: false, maxDetected: 1, minConfidence: 0.3, skipFrames: 0, skipTime: 0 },
    // 감정 7가지 확률을 모두 받기 위해 minConfidence 0
    emotion: { enabled: true, minConfidence: 0, skipFrames: 0, skipTime: 0 },
    mesh: { enabled: false },
    iris: { enabled: false },
    attention: { enabled: false },
    description: { enabled: false },
    antispoof: { enabled: false },
    liveness: { enabled: false },
    gear: { enabled: false },
  },
  body: { enabled: false },
  hand: { enabled: false },
  object: { enabled: false },
  gesture: { enabled: false },
  segmentation: { enabled: false },
  filter: { enabled: false },
};

let loading: Promise<Human> | null = null;

/** Human 인스턴스를 한 번만 만들고 모델을 불러온다 (브라우저에서만 호출) */
export function loadHuman(): Promise<Human> {
  loading ??= import('@vladmandic/human')
    .then(async ({ Human }) => {
      const human = new Human(CONFIG);
      await human.load();
      return human;
    })
    .catch((err) => {
      loading = null; // 다음에 다시 시도할 수 있게
      throw err;
    });
  return loading;
}
