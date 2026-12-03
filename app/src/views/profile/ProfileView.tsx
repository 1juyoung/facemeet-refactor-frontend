'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { CalendarDays, Mail, Video } from 'lucide-react';
import { AppShell } from '../../shared/ui/AppShell';
import { Button, FormMessage, TextField } from '../../shared/ui/form';
import { User } from '@/app/src/entities/user/types';
import { getProfile, updateProfile } from '@/app/src/entities/user/api/userApi';
import { resetCurrentUserCache } from '@/app/src/entities/user/model/useCurrentUser';
import { getMeetings } from '@/app/src/entities/meeting/api/meetingApi';

type LoadState = 'loading' | 'ready' | 'guest';

export function ProfileView() {
  const [user, setUser] = useState<User | null>(null);
  const [meetingCount, setMeetingCount] = useState<{ total: number; month: number } | null>(null);
  const [loadState, setLoadState] = useState<LoadState>('loading');

  useEffect(() => {
    getProfile()
      .then((u) => {
        setUser(u);
        setLoadState('ready');
        // 회의 수는 실패해도 프로필은 보여 준다
        getMeetings()
          .then((list) => {
            const now = new Date();
            const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
            setMeetingCount({
              total: list.length,
              month: list.filter((m) => new Date(m.created_at) >= monthStart).length,
            });
          })
          .catch(() => setMeetingCount(null));
      })
      .catch(() => setLoadState('guest'));
  }, []);

  return (
    <AppShell>
      <div className="mx-auto flex max-w-4xl flex-col gap-4">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight md:text-2xl">프로필</h1>
          <p className="mt-1 text-sm text-ink-muted">회의에서 보이는 이름과 계정 정보를 관리하세요</p>
        </div>

        {loadState === 'loading' ? (
          <div className="grid gap-4 md:grid-cols-[1fr_1.4fr]">
            <div className="h-64 animate-pulse rounded-2xl bg-line-soft" />
            <div className="h-64 animate-pulse rounded-2xl bg-line-soft" />
          </div>
        ) : loadState === 'guest' || !user ? (
          <div className="flex flex-col items-center gap-2 rounded-2xl border border-line bg-white py-14 text-center">
            <p className="text-sm font-bold">로그인이 필요해요</p>
            <p className="text-xs text-ink-muted">로그인하면 프로필을 확인하고 수정할 수 있어요.</p>
            <Link href="/login" className="mt-2 rounded-lg bg-brand px-3.5 py-2 text-sm font-bold text-white hover:bg-brand-600">
              로그인
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-[1fr_1.4fr]">
            <AccountCard user={user} meetingCount={meetingCount} />
            <ProfileForm user={user} onSaved={setUser} />
          </div>
        )}
      </div>
    </AppShell>
  );
}

function AccountCard({ user, meetingCount }: { user: User; meetingCount: { total: number; month: number } | null }) {
  const joined = new Date(user.createdAt).toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' });
  return (
    <section className="flex flex-col gap-5 rounded-2xl border border-line bg-white p-5">
      <div className="flex items-center gap-3">
        <span className="grid size-14 place-items-center rounded-full bg-brand text-xl font-extrabold text-white">
          {user.nickname.slice(0, 1)}
        </span>
        <div className="min-w-0">
          <p className="truncate text-lg font-extrabold">{user.nickname}</p>
          <p className="flex items-center gap-1 truncate text-xs text-ink-muted">
            <Mail size={12} />
            {user.email}
          </p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-xl bg-surface p-3">
          <p className="flex items-center gap-1 text-xs font-semibold text-ink-muted">
            <Video size={12} />
            전체 회의
          </p>
          <p className="mt-1 text-xl font-extrabold">
            {meetingCount ? meetingCount.total : '–'}
            <small className="ml-0.5 text-sm font-semibold text-ink-muted">회</small>
          </p>
        </div>
        <div className="rounded-xl bg-surface p-3">
          <p className="flex items-center gap-1 text-xs font-semibold text-ink-muted">
            <CalendarDays size={12} />
            이번 달
          </p>
          <p className="mt-1 text-xl font-extrabold">
            {meetingCount ? meetingCount.month : '–'}
            <small className="ml-0.5 text-sm font-semibold text-ink-muted">회</small>
          </p>
        </div>
      </div>
      <p className="text-xs text-ink-muted">{joined} 가입</p>
    </section>
  );
}

function ProfileForm({ user, onSaved }: { user: User; onSaved: (u: User) => void }) {
  const [nickname, setNickname] = useState(user.nickname);
  const [password, setPassword] = useState('');
  const [passwordCheck, setPasswordCheck] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const nicknameChanged = nickname.trim() !== '' && nickname.trim() !== user.nickname;
  const canSave = (nicknameChanged || password !== '') && !saving;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    setError('');
    if (password && password !== passwordCheck) {
      setError('새 비밀번호가 서로 달라요. 다시 입력해 주세요.');
      return;
    }
    setSaving(true);
    try {
      const updated = await updateProfile({
        nickname: nicknameChanged ? nickname.trim() : undefined,
        password: password || undefined,
      });
      onSaved(updated);
      resetCurrentUserCache(); // 상단바 닉네임도 새로 불러오게
      setPassword('');
      setPasswordCheck('');
      setMessage('저장했어요.');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5">
      <h2 className="text-sm font-bold">정보 수정</h2>
      <TextField
        id="nickname"
        label="닉네임"
        hint="회의실에서 다른 참가자에게 보이는 이름이에요"
        value={nickname}
        onChange={(e) => setNickname(e.target.value)}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          id="password"
          label="새 비밀번호"
          type="password"
          autoComplete="new-password"
          placeholder="바꿀 때만 입력"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <TextField
          id="password-check"
          label="새 비밀번호 확인"
          type="password"
          autoComplete="new-password"
          placeholder="한 번 더 입력"
          value={passwordCheck}
          onChange={(e) => setPasswordCheck(e.target.value)}
          disabled={!password}
        />
      </div>
      {error && <FormMessage type="error">{error}</FormMessage>}
      {message && <FormMessage type="success">{message}</FormMessage>}
      <div className="flex justify-end">
        <Button type="submit" disabled={!canSave}>
          {saving ? '저장 중' : '저장'}
        </Button>
      </div>
    </form>
  );
}
