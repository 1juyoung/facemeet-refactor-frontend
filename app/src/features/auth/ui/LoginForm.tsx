'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { login } from '@/app/src/entities/auth/api/authApi';
import { resetCurrentUserCache } from '@/app/src/entities/user/model/useCurrentUser';
import { Button, FormMessage, TextField } from '@/app/src/shared/ui/form';

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login({ email, password });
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
        label="이메일"
        type="email"
        autoComplete="email"
        placeholder="example@email.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />
      <TextField
        id="password"
        label="비밀번호"
        type="password"
        autoComplete="current-password"
        placeholder="비밀번호"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
      />
      {error && <FormMessage type="error">{error}</FormMessage>}
      <Button type="submit" disabled={loading} className="mt-1 w-full">
        {loading ? '로그인 중' : '로그인'}
      </Button>
    </form>
  );
}
