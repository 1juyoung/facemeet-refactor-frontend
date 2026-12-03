import Link from 'next/link';
import { AuthLayout } from '../../shared/ui/AuthLayout';
import { SignupForm } from '../../features/auth/ui/SignupForm';

export function SignupView() {
  return (
    <AuthLayout
      title="회원가입"
      description="회의에서 쓸 닉네임과 계정을 만들어 주세요"
      footer={
        <>
          이미 계정이 있으신가요?{' '}
          <Link href="/login" className="font-bold text-brand-600 hover:underline">
            로그인
          </Link>
        </>
      }
    >
      <SignupForm />
    </AuthLayout>
  );
}
