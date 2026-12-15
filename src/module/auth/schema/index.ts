import { z } from 'zod'

// Messages are i18n keys; FormMessage translates them.
export const loginSchema = z.object({
  email: z.string().trim().min(1, 'validation.emailRequired').email('validation.emailInvalid'),
  password: z.string().min(1, 'validation.passwordRequired'),
  remember: z.boolean(),
})
export type LoginValues = z.infer<typeof loginSchema>
