import * as React from 'react'
import { Input as InputPrimitive } from '@base-ui/react/input'

import { cn } from '@/lib/utils'

// shadcn (base-nova) متل student. variant="paper" = حقل كيت الورق تبع زدني
// autofill: يمنع خلفية الإكمال التلقائي الزرقاء تبع المتصفح
const variants = {
  default:
    'h-8 rounded-lg border-input bg-transparent px-2.5 py-1 placeholder:text-muted-foreground focus-visible:border-primary disabled:bg-input/50 md:text-sm dark:bg-input/30 dark:disabled:bg-input/80',
  paper:
    'h-13 rounded-xl border-rule bg-sheet-card px-4 text-ink placeholder:text-ink-3/60 focus-visible:border-brand autofill:shadow-[inset_0_0_0_100px_var(--color-sheet-card)] autofill:[-webkit-text-fill-color:var(--color-ink)]',
}

function Input({
  className,
  type,
  variant = 'default',
  ...props
}: React.ComponentProps<'input'> & { variant?: keyof typeof variants }) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        'w-full min-w-0 border text-base transition-colors outline-none disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive dark:aria-invalid:border-destructive/50',
        variants[variant],
        className,
      )}
      {...props}
    />
  )
}

export { Input }
