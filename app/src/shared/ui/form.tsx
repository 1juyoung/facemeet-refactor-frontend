import { cn } from '@/lib/utils';

/** 대시보드와 같은 입력창 스타일 */
export const inputClass =
  'w-full rounded-lg border border-line bg-line-soft px-3 py-2.5 text-sm outline-none placeholder:text-ink-faint focus:border-brand focus:bg-white disabled:opacity-60';

interface TextFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  hint?: string;
}

export function TextField({ label, hint, id, className, ...props }: TextFieldProps) {
  return (
    <label htmlFor={id} className="flex flex-col gap-1.5">
      <span className="text-xs font-bold text-ink-sub">{label}</span>
      <input id={id} className={cn(inputClass, className)} {...props} />
      {hint && <span className="text-xs text-ink-muted">{hint}</span>}
    </label>
  );
}

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'outline' | 'ghost';
}

export function Button({ variant = 'primary', className, ...props }: ButtonProps) {
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-1.5 rounded-lg px-3.5 py-2.5 text-sm font-bold transition-colors disabled:opacity-50',
        variant === 'primary' && 'bg-brand text-white hover:bg-brand-600',
        variant === 'outline' && 'border border-line bg-white text-ink hover:bg-line-soft',
        variant === 'ghost' && 'text-ink-sub hover:bg-line-soft',
        className
      )}
      {...props}
    />
  );
}

export function FormMessage({ type, children }: { type: 'error' | 'success'; children: React.ReactNode }) {
  return (
    <p
      role={type === 'error' ? 'alert' : 'status'}
      className={cn(
        'rounded-lg px-3 py-2 text-xs font-semibold',
        type === 'error' ? 'bg-red-50 text-red-600' : 'bg-brand-50 text-brand-700'
      )}
    >
      {children}
    </p>
  );
}
