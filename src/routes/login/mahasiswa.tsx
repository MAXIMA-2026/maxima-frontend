import { useState, type ReactNode } from 'react'
import { isAxiosError } from 'axios'
import { Link, Navigate, createFileRoute, redirect, useNavigate } from '@tanstack/react-router'
import { useForm } from '@tanstack/react-form'
import { AlertCircle, Eye, EyeOff } from 'lucide-react'
import { loginUser } from '@/api/auth'
import { useAuth } from '@/contexts/AuthContext'
import { FlowBackButton } from '@/components/flow-back-button'
import { toast } from '@/components/ui/toaster'
import { Card } from '@/components/ui/card'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { PressableGradientButton } from '@/components/ui/pressable-gradient-button'
import { Spinner } from '@/components/ui/spinner'
import { assetUrl } from '@/lib/assets'
import Turnstile from '@/components/turnstile'
import { useTranslation } from 'react-i18next'
import { mahasiswaLoginSeoLinks, mahasiswaLoginSeoMeta } from '@/lib/seo'

const maximaCoinLogo = assetUrl('maxima-mahasiswa-coin.svg')
const backgroundMap = assetUrl('website-login-bg.webp')
const apiError = (error: unknown, fallback: string) =>
  isAxiosError<{ message?: unknown }>(error) && typeof error.response?.data?.message === 'string'
    ? error.response.data.message
    : fallback

export const Route = createFileRoute('/login/mahasiswa')({
  head: () => ({
    meta: mahasiswaLoginSeoMeta,
    links: mahasiswaLoginSeoLinks,
  }),
  beforeLoad: async ({ context }) => {
    const user = await context.auth.ensureSession()

    if (user) {
      throw redirect({ to: '/main' })
    }
  },
  component: MahasiswaLoginPage,
})

function MahasiswaLoginPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { completeLogin, logout, user } = useAuth()
  const [showPassword, setShowPassword] = useState(false)
  const [token, setToken] = useState("")
  const [turnstileResetKey, setTurnstileResetKey] = useState(0)
  const [error, setError] = useState<string | null>(null)

  const form = useForm({
    defaultValues: {
      email: '',
      password: '',
    },
    onSubmit: async ({ value }) => {
      setError(null)
      if (!token) return

      try {
        const session = await loginUser({ email: value.email, password: value.password, turnstileToken: token })
        const authenticatedUser = session.user
        if (authenticatedUser.role !== 'mahasiswa') {
          await logout()
          setTurnstileResetKey((key) => key + 1)
          const errorMessage = t('auth.login.wrongRole')
          setError(errorMessage)
          toast({ variant: 'error', title: t('auth.login.failedTitle'), description: errorMessage })
          return
        }
        completeLogin(authenticatedUser, session.accessToken)
        toast({ variant: 'success', title: t('auth.welcomeTitle'), description: t('auth.login.successDescription') })
        await navigate({ to: '/main' })
      } catch (error) {
        const errorMessage = apiError(error, t('auth.login.failed'))
        setError(errorMessage)
        toast({ variant: 'error', title: t('auth.login.failedTitle'), description: errorMessage })
        setTurnstileResetKey((key) => key + 1)
      }
    },
  })

  if (user) return <Navigate to="/main" replace />

  return <main className="relative isolate min-h-screen flex items-center justify-center bg-black px-5 text-black">
    <img src={backgroundMap} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover" />
    <FlowBackButton to="/mahasiswa" />

    <Card className="w-full max-w-md rounded-2xl border-0 bg-white px-6 py-8 text-center shadow-2xl sm:px-9">
      <img src={maximaCoinLogo} alt="MAXIMA 2026" className="mx-auto size-24 object-contain drop-shadow-xl" />
      <h1 className="mt-5 font-['Libre_Baskerville',Georgia,serif] text-3xl font-bold">{t('auth.login.title')}</h1>
      <p className="mt-3 text-sm leading-6 text-neutral-600">{t('auth.login.description')}</p>

      <form
        className="mt-7 space-y-4 text-left"
        onSubmit={(event) => {
          event.preventDefault()
          event.stopPropagation()
          void form.handleSubmit()
        }}
      >
        <FieldGroup className="gap-4">
          <form.Field name="email">
            {(field) => (
              <FormField label={t('common.email')} htmlFor={field.name}>
                <Input id={field.name} name={field.name} className={inputClassName} type="email" value={field.state.value} onBlur={field.handleBlur} onChange={(event) => field.handleChange(event.target.value)} required />
              </FormField>
            )}
          </form.Field>
          <form.Field name="password">
            {(field) => (
              <FormField label={t('common.password')} htmlFor={field.name}>
                <div className='relative'>
                  <Input id={field.name} name={field.name} className={inputClassName} type={showPassword ? 'text' : 'password'} value={field.state.value} onBlur={field.handleBlur} onChange={(event) => field.handleChange(event.target.value)} required />
                  <button type="button" aria-label={showPassword ? t('common.hidePassword') : t('common.showPassword')} onClick={() => setShowPassword((shown) => !shown)} className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-neutral-500 transition-colors hover:text-neutral-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500/40">
                    {showPassword ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
                  </button>
                </div>
              </FormField>
            )}
          </form.Field>

          <Link to="/forgot-password" className="block text-left text-sm font-semibold text-blue-700! underline underline-offset-4 hover:text-blue-800!">{t('auth.passwordReset.requestTitle')}</Link>

          <Turnstile onSuccess={setToken} resetKey={turnstileResetKey} />

          {error && <FieldError className="flex items-center gap-2 rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700"><AlertCircle className="size-4 shrink-0" />{error}</FieldError>}
          <form.Subscribe selector={(state) => state.isSubmitting}>
            {(isSubmitting) => (
              <PressableGradientButton type="submit" variant="secondary" size="sm" disabled={!token || isSubmitting} aria-busy={isSubmitting} className="gap-2">
                {isSubmitting && <Spinner data-icon="inline-start" className="size-5" />}
                {isSubmitting ? t('auth.login.loggingIn') : t('auth.login.login')}
              </PressableGradientButton>
            )}
          </form.Subscribe>
        </FieldGroup>
      </form>

      <p className="mt-6 text-sm text-neutral-600">{t('auth.login.newStudent')} <Link to="/register/mahasiswa" className="font-semibold text-blue-700! underline underline-offset-4 hover:text-blue-800!">{t('auth.login.createAccount')}</Link></p>
    </Card>
  </main>
}

function FormField({ children, hint, htmlFor, label, required }: { children: ReactNode; hint?: string; htmlFor: string; label: string; required?: boolean }) {
  return (
    <Field className="gap-0">
      <FieldLabel htmlFor={htmlFor} className="text-lg font-medium tracking-tight text-neutral-950">
        {label}{required && <span className="text-red-500">*</span>}
      </FieldLabel>
      {children}
      {hint && <FieldDescription className="mt-1 text-xs text-neutral-500">{hint}</FieldDescription>}
    </Field>
  )
}

const inputClassName = 'mt-1.5 h-12 w-full rounded-xl border border-neutral-300 bg-white px-4 text-base text-neutral-900 shadow-none outline-none transition-colors focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20'
