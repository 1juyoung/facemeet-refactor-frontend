import Link from 'next/link';
import { AuthLayout } from '../../shared/ui/AuthLayout';
import { LoginForm } from '../../features/auth/ui/LoginForm';

export function LoginView() {
  return (
    <AuthLayout
      title="로그인"
      description="이메일로 로그인하고 회의를 시작하세요"
      footer={
        <>
          계정이 없으신가요?{' '}
          <Link href="/sign-up" className="font-bold text-brand-600 hover:underline">
            회원가입
          </Link>
        </>
      }
    >
      <LoginForm />
    </AuthLayout>
  );
}
