import { useState } from 'react'
import { IconRenderer } from '@/assets/icons/iconRenderer'
import { Input } from '@/components/ui/input'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'

export function PasswordInput({ className, ...props }: React.ComponentProps<'input'>) {
  const t = useT()
  const [show, setShow] = useState(false)
  return (
    <div className="relative">
      <Input {...props} type={show ? 'text' : 'password'} dir="ltr" className={cn('h-11 pe-10 text-left', className)} />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        className="absolute inset-y-0 end-0 flex w-10 cursor-pointer items-center justify-center text-muted-foreground hover:text-foreground"
        aria-label={t(show ? 'auth.hidePassword' : 'auth.showPassword')}
      >
        <IconRenderer name={show ? 'eye_invisible_outlined' : 'eye_visible_outlined'} width={18} height={18} />
      </button>
    </div>
  )
}
