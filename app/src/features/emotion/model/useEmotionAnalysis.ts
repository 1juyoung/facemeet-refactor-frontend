'use client';

import { useEffect, useRef, useState } from 'react';
import type { Socket } from 'socket.io-client';
import type { Emotions, EmotionWindowPayload } from '@/app/src/entities/emotion';
import { loadEmotionDetector } from './faceApi';
import { EMOTION_NAMES, emptyEmotions, scoreOf } from './score';

const ANALYZE_INTERVAL_MS = 700; // 1초에 약 1.4번
const WINDOW_MS = 30 * 1000; // 30초마다 결과 전송

export type EmotionStatus = 'off' | 'loading' | 'running' | 'error';

interface UseEmotionAnalysisParams {
  /** 사용자가 켰을 때만 분석 */
  enabled: boolean;
  stream: MediaStream | null;
  socketRef: React.MutableRefObject<Socket | null>;
}

interface WindowAcc {
  start: number;
  samples: number; // 분석한 횟수 (카메라가 꺼진 시간은 세지 않음)
  faceFrames: number; // 그중 얼굴이 잡힌 횟수
  sum: Emotions; // 얼굴이 잡힌 프레임의 감정 확률 합
}

function newWindow(): WindowAcc {
  return { start: Date.now(), samples: 0, faceFrames: 0, sum: emptyEmotions() };
}

/**
 * 내 카메라 영상을 브라우저 안에서만 분석한다. 영상은 어디로도 보내지 않고,
 * 30초마다 점수·감정 비율 숫자만 'emotion:window'로 서버에 보낸다.
 */
export function useEmotionAnalysis({ enabled, stream, socketRef }: UseEmotionAnalysisParams) {
  const [status, setStatus] = useState<EmotionStatus>('off');
  /** 최근 30초 구간의 내 점수 (얼굴이 잡히지 않았으면 null) */
  const [myScore, setMyScore] = useState<number | null>(null);
  const windowRef = useRef<WindowAcc>(newWindow());

  const videoTrack = stream?.getVideoTracks()[0] ?? null;

  useEffect(() => {
    if (!enabled || !stream || !videoTrack) {
      setStatus('off');
      setMyScore(null);
      return;
    }

    let cancelled = false;
    let busy = false;
    let timer: ReturnType<typeof setInterval> | null = null;

    // 분석용 video 요소 (화면에는 붙이지 않음)
    const video = document.createElement('video');
    video.muted = true;
    video.playsInline = true;
    video.srcObject = stream;
    video.play().catch(() => {});

    const flush = () => {
      const w = windowRef.current;
      windowRef.current = newWindow();
      if (w.faceFrames === 0) {
        setMyScore(null);
        return;
      }
      const emotions = {} as Emotions;
      for (const name of EMOTION_NAMES) {
        emotions[name] = Math.round((w.sum[name] / w.faceFrames) * 1000) / 1000;
      }
      const score = scoreOf(emotions);
      setMyScore(score);
      const payload: EmotionWindowPayload = {
        windowStart: new Date(w.start).toISOString(),
        score,
        emotions,
        faceRatio: Math.round((w.faceFrames / w.samples) * 100) / 100,
        samples: w.samples,
      };
      socketRef.current?.emit('emotion:window', payload);
    };

    setStatus('loading');
    loadEmotionDetector()
      .then((detector) => {
        if (cancelled) return;
        setStatus('running');
        windowRef.current = newWindow();

        timer = setInterval(async () => {
          if (Date.now() - windowRef.current.start >= WINDOW_MS) flush();
          // 카메라를 꺼 두었거나 영상이 아직 준비되지 않았으면 건너뜀
          if (busy || !videoTrack.enabled || video.readyState < 2) return;

          busy = true;
          try {
            const emotions = await detector.detect(video);
            if (cancelled) return;
            const w = windowRef.current;
            w.samples += 1;
            if (emotions) {
              // 확률 합이 1이 되도록 맞춘 뒤 누적
              const total = EMOTION_NAMES.reduce((sum, name) => sum + (emotions[name] ?? 0), 0) || 1;
              for (const name of EMOTION_NAMES) w.sum[name] += (emotions[name] ?? 0) / total;
              w.faceFrames += 1;
            }
          } catch (err) {
            console.warn('[Emotion] 분석 실패:', err);
          } finally {
            busy = false;
          }
        }, ANALYZE_INTERVAL_MS);
      })
      .catch((err) => {
        console.warn('[Emotion] 모델을 불러오지 못했습니다:', err);
        if (!cancelled) setStatus('error');
      });

    return () => {
      cancelled = true;
      if (timer) clearInterval(timer);
      video.pause();
      video.srcObject = null;
    };
  }, [enabled, stream, videoTrack, socketRef]);

  return { status, myScore };
}
