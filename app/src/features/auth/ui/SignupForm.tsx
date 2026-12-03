'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { signup } from '@/app/src/entities/auth/api/authApi';
import { resetCurrentUserCache } from '@/app/src/entities/user/model/useCurrentUser';
import { Button, FormMessage, TextField } from '@/app/src/shared/ui/form';

export function SignupForm() {
  const router = useRouter();
  const [form, setForm] = useState({ email: '', password: '', nickname: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await signup(form);
      resetCurrentUserCache();
      router.push('/');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <TextField
        id="email"
        name="email"
        label="이메일"
        type="email"
        autoComplete="email"
        placeholder="example@email.com"
        value={form.email}
        onChange={handleChange}
        required
      />
      <TextField
        id="nickname"
        name="nickname"
        label="닉네임"
        hint="회의실에서 다른 참가자에게 보이는 이름이에요"
        placeholder="닉네임"
        value={form.nickname}
        onChange={handleChange}
        required
      />
      <TextField
        id="password"
        name="password"
        label="비밀번호"
        type="password"
        autoComplete="new-password"
        placeholder="비밀번호"
        value={form.password}
        onChange={handleChange}
        required
      />
      {error && <FormMessage type="error">{error}</FormMessage>}
      <Button type="submit" disabled={loading} className="mt-1 w-full">
        {loading ? '가입 중' : '회원가입'}
      </Button>
    </form>
  );
}
