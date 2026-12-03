import { MessageSquare, Smile, Video } from 'lucide-react';
import { BrandLogo } from './AppShell';

const FEATURES = [
  { icon: Video, text: '여러 명이 함께하는 실시간 화상회의' },
  { icon: MessageSquare, text: '회의 중 채팅과 회의록' },
  { icon: Smile, text: '표정으로 보는 회의 분위기' },
];

interface AuthLayoutProps {
  title: string;
  description: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}

/** 로그인 · 회원가입 공통 화면: 왼쪽 서비스 소개(태블릿 이상), 오른쪽 입력 카드 */
export function AuthLayout({ title, description, children, footer }: AuthLayoutProps) {
  return (
    <main className="grid min-h-screen bg-surface text-ink md:grid-cols-[1fr_1.1fr]">
      <section className="hidden flex-col justify-between bg-brand p-10 text-white md:flex">
        <BrandLogo inverse />
        <div>
          <h2 className="text-3xl leading-snug font-extrabold tracking-tight">
            얼굴을 보며,
            <br />
            분위기까지 나누는 회의
          </h2>
          <ul className="mt-8 flex flex-col gap-3">
            {FEATURES.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-sm font-semibold text-white/90">
                <span className="grid size-8 place-items-center rounded-lg bg-white/15">
                  <Icon size={16} />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>
        <p className="text-xs text-white/60">FaceMeet</p>
      </section>

      <section className="flex flex-col items-center justify-center px-5 py-10">
        <div className="mb-8 md:hidden">
          <BrandLogo />
        </div>
        <div className="w-full max-w-sm rounded-2xl border border-line bg-white p-6 md:p-8">
          <h1 className="text-xl font-extrabold tracking-tight">{title}</h1>
          <p className="mt-1 text-sm text-ink-muted">{description}</p>
          <div className="mt-6">{children}</div>
        </div>
        <p className="mt-5 text-sm text-ink-muted">{footer}</p>
      </section>
    </main>
  );
}
