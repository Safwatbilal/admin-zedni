import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import ZedniLogo from '@/components/ZedniLogo'
import { Button } from '@/components/ui/button'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { ApiError } from '@/lib/api'
import { errorText } from '@/lib/error-text'
import { useT } from '@/lib/i18n'
import { PasswordInput } from '@/module/auth/components/PasswordInput'
import { useLoginMutation } from '@/module/auth/hook'
import { loginSchema, type LoginValues } from '@/module/auth/schema'

export default function Login() {
  const t = useT()
  const [formError, setFormError] = useState<string | null>(null)
  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '', remember: true },
  })

  const loginMutation = useLoginMutation({
    onError: (error) => {
      const code = error instanceof ApiError ? error.code : 'errors.server'
      if (code === 'auth.errors.notAdmin') form.setError('email', { message: code })
      else if (code === 'auth.errors.invalidCredentials') form.setError('password', { message: code })
      // validation.failed: each field's key goes under its input (e.g. email → validation.emailInvalid)
      else if (error instanceof ApiError && Object.keys(error.fields).length)
        for (const [name, key] of Object.entries(error.fields)) form.setError(name as keyof LoginValues, { message: key })
      else setFormError(errorText(t, error))
    },
  })

  const submit = (values: LoginValues) => {
    setFormError(null)
    loginMutation.mutate(values)
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-muted/40 px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center gap-3 text-center">
          <ZedniLogo className="h-9 w-auto text-foreground" color="currentColor" animate />
          <h1 className="text-xl font-bold">{t('auth.title')}</h1>
          <p className="text-sm text-muted-foreground">{t('auth.subtitle')}</p>
        </div>

        <div className="rounded-2xl bg-card p-6 shadow-sheet-card">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(submit)} className="space-y-4" noValidate>
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('auth.fields.email')}</FormLabel>
                    <FormControl>
                      <Input {...field} type="email" dir="ltr" autoComplete="username" placeholder="admin@zedni.sy" className="h-11 text-left" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('auth.fields.password')}</FormLabel>
                    <FormControl>
                      <PasswordInput {...field} autoComplete="current-password" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="remember"
                render={({ field }) => (
                  <label className="flex cursor-pointer items-center gap-2 text-sm text-muted-foreground select-none">
                    <input type="checkbox" checked={field.value} onChange={(e) => field.onChange(e.target.checked)} className="size-4 accent-primary" />
                    {t('auth.remember')}
                  </label>
                )}
              />
              {formError && (
                <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
                  {t(formError)}
                </p>
              )}
              <Button type="submit" variant="auth" size="auth" className="w-full" disabled={loginMutation.isPending}>
                {loginMutation.isPending ? t('auth.submitting') : t('auth.submit')}
              </Button>
            </form>
          </Form>
        </div>
      </div>
    </main>
  )
}
