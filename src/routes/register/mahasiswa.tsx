import { useState, type ReactNode } from 'react'
import { isAxiosError } from 'axios'
import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'
import { useForm } from '@tanstack/react-form'
import { AlertCircle, Eye, EyeOff } from 'lucide-react'
import { isValidPhoneNumber } from 'react-phone-number-input'
import { registerMahasiswa, type MahasiswaRegistrationInput } from '@/api/auth'
import { FlowBackButton } from '@/components/flow-back-button'
import { Card } from '@/components/ui/card'
import { PhoneNumberInput } from '@/components/ui/phone-number-input'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from '@/components/ui/toaster'
import { PressableGradientButton } from '@/components/ui/pressable-gradient-button'
import { Spinner } from '@/components/ui/spinner'
import { assetUrl } from '@/lib/assets'
import { mahasiswaRegistrationSeoLinks, mahasiswaRegistrationSeoMeta } from '@/lib/seo'
import Turnstile from '@/components/turnstile'
import { useTranslation } from 'react-i18next'

const backgroundMap = assetUrl('website-login-bg.webp')
const apiError = (error: unknown, fallback: string) =>
  isAxiosError<{ message?: unknown }>(error) && typeof error.response?.data?.message === 'string'
    ? error.response.data.message
    : fallback

export const Route = createFileRoute('/register/mahasiswa')({
  head: () => ({
    meta: mahasiswaRegistrationSeoMeta,
    links: mahasiswaRegistrationSeoLinks,
  }),
  component: MahasiswaRegistrationPage,
})

const ANGKATAN = 2026 as const
const PROGRAM_STUDI = [
  'Informatika',
  'Kecerdasan Artifisial',
  'Sistem Informasi',
  'Teknik Komputer',
  'Teknik Elektro',
  'Teknik Fisika',
  'Akuntansi',
  'Manajemen',
  'Ilmu Komunikasi',
  'Jurnalistik',
  'DKV',
  'Film',
  'Arsitektur',
  'Perhotelan',
] as const

const initialValues: MahasiswaRegistrationInput = {
  nim: '',
  email: '',
  name: '',
  angkatan: ANGKATAN,
  prodi: '',
  whatsapp: '',
  lineId: '',
  password: '',
}

function MahasiswaRegistrationPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [token, setToken] = useState("");
  const [turnstileResetKey, setTurnstileResetKey] = useState(0)
  const [error, setError] = useState<string | null>(null)

  const form = useForm({
    defaultValues: initialValues,
    onSubmit: async ({ value }) => {
      setError(null)

      if (!isValidPhoneNumber(value.whatsapp)) {
        setError(t('auth.whatsappInvalid'))
        return
      }

      if (!token) return

      try {
        await registerMahasiswa({ ...value, angkatan: ANGKATAN, turnstileToken: token })
        toast({
          variant: 'success',
          title: t('auth.register.successTitle'),
          description: t('auth.register.successDescription'),
        })
        await navigate({ to: '/registration-complete' })
      } catch (error) {
        const errorMessage = apiError(error, t('auth.register.failedDescription'))
        setError(errorMessage)
        toast({ variant: 'error', title: t('auth.register.failedTitle'), description: errorMessage })
        setTurnstileResetKey((key) => key + 1)
      }
    },
  })

  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-black px-4 py-8 text-black sm:px-6 sm:py-12">
      <img src={backgroundMap} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover" />
      <FlowBackButton to="/mahasiswa" />

      <Card className="mx-auto w-full max-w-xl rounded-2xl border-0 bg-white px-6 py-10 font-['Poppins',sans-serif] shadow-2xl sm:px-10">
        <h1 className="text-center font-['Libre_Baskerville',Georgia,serif] text-3xl font-bold leading-[1.12] tracking-tight sm:text-4xl">
          {t('auth.register.title').split('\n').map((line, index) => (
            <span key={line}>{index > 0 && <br />}{line}</span>
          ))}
        </h1>
        <form
          className="mt-8 space-y-3"
          onSubmit={(event) => {
            event.preventDefault()
            event.stopPropagation()
            void form.handleSubmit()
          }}
        >
          <FieldGroup className="gap-3">
            <form.Field name="name">
              {(field) => (
                <FormField label={t('auth.register.fullName')} htmlFor={field.name} required>
                  <Input id={field.name} name={field.name} className={inputClassName} placeholder={t('auth.register.fullNamePlaceholder')} value={field.state.value} onBlur={field.handleBlur} onChange={(event) => field.handleChange(event.target.value)} required />
                </FormField>
              )}
            </form.Field>
            <div className="grid grid-cols-[minmax(0,1.7fr)_minmax(0,.7fr)] gap-4">
              <form.Field name="nim">
                {(field) => (
                  <FormField label="NIM" htmlFor={field.name} required>
                    <Input id={field.name} name={field.name} className={inputClassName} placeholder={t('auth.register.nimPlaceholder')} value={field.state.value} onBlur={field.handleBlur} onChange={(event) => field.handleChange(event.target.value)} required />
                  </FormField>
                )}
              </form.Field>
              <form.Field name="angkatan">
                {(field) => (
                  <FormField label={t('auth.register.cohort')} htmlFor={field.name} required>
                    <Input id={field.name} name={field.name} className={`${inputClassName} cursor-not-allowed bg-neutral-100 text-neutral-500`} value={field.state.value} disabled />
                  </FormField>
                )}
              </form.Field>
            </div>
            <form.Field name="prodi">
              {(field) => (
                <FormField label={t('auth.register.major')} htmlFor={field.name} required>
                  <Select name={field.name} value={field.state.value} onValueChange={field.handleChange} required>
                    <SelectTrigger id={field.name} onBlur={field.handleBlur} className={`${inputClassName} flex cursor-pointer`}><SelectValue placeholder={t('auth.register.chooseMajor')} /></SelectTrigger>
                    <SelectContent className="z-100 border-neutral-200 bg-white text-neutral-900 shadow-xl">
                      {PROGRAM_STUDI.map((programStudi) => <SelectItem key={programStudi} value={programStudi}>{programStudi}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </FormField>
              )}
            </form.Field>
            <div className="grid grid-cols-2 gap-4">
              <form.Field name="whatsapp">
                {(field) => (
                  <FormField label={t('auth.register.whatsapp')} htmlFor={field.name} required>
                    <PhoneNumberInput
                      id={field.name}
                      name={field.name}
                      value={field.state.value || undefined}
                      onChange={(value) => {
                        field.handleChange(value ?? '')
                        if (error === t('auth.whatsappInvalid')) setError(null)
                      }}
                      invalid={error === t('auth.whatsappInvalid')}
                      describedBy="whatsapp-hint"
                      required
                      className="mt-1.5 min-h-12 rounded-xl"
                    />
                    <span id="whatsapp-hint" className="sr-only">{t('auth.register.whatsappHint')}</span>
                  </FormField>
                )}
              </form.Field>
              <form.Field name="lineId">
                {(field) => (
                  <FormField label={t('auth.register.lineId')} htmlFor={field.name} required>
                    <Input id={field.name} name={field.name} className={inputClassName} placeholder={t('auth.register.lineIdPlaceholder')} value={field.state.value} onBlur={field.handleBlur} onChange={(event) => field.handleChange(event.target.value)} required />
                  </FormField>
                )}
              </form.Field>
            </div>
            <form.Field name="email">
              {(field) => (
                <FormField label={t('common.email')} labelHint={t('auth.register.personalEmailNotice')} htmlFor={field.name} required>
                  <Input id={field.name} name={field.name} className={inputClassName} type="email" placeholder={t('auth.register.emailPlaceholder')} value={field.state.value} onBlur={field.handleBlur} onChange={(event) => field.handleChange(event.target.value)} required />
                </FormField>
              )}
            </form.Field>
            <form.Field name="password">
              {(field) => (
                <FormField label={t('common.password')} htmlFor={field.name} required hint={t('auth.passwordHint')}>
                  <div className="relative">
                    <Input id={field.name} name={field.name} className={`${inputClassName} pr-12`} type={showPassword ? 'text' : 'password'} value={field.state.value} onBlur={field.handleBlur} onChange={(event) => field.handleChange(event.target.value)} minLength={8} required />
                    <button type="button" aria-label={showPassword ? t('common.hidePassword') : t('common.showPassword')} onClick={() => setShowPassword((shown) => !shown)} className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-neutral-500 transition-colors hover:text-neutral-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500/40">
                      {showPassword ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
                    </button>
                  </div>
                </FormField>
              )}
            </form.Field>

            {error && <FieldError className="flex items-center gap-2 rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700"><AlertCircle className="size-4 shrink-0" />{error}</FieldError>}

            <Turnstile onSuccess={setToken} resetKey={turnstileResetKey} />

            <form.Subscribe selector={(state) => state.isSubmitting}>
              {(isSubmitting) => (
                <PressableGradientButton
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={!token || isSubmitting}
                  aria-busy={isSubmitting}
                  className="mt-5 gap-2"
                >
                  {isSubmitting && <Spinner data-icon="inline-start" className="size-5" />}
                  {isSubmitting ? t('auth.register.creating') : t('auth.register.next')}
                </PressableGradientButton>
              )}
            </form.Subscribe>
          </FieldGroup>
        </form>

        <p className="mt-5 text-center text-sm font-medium text-neutral-700">
          {t('auth.register.alreadySignedIn')}{' '}
          <Link to="/login/mahasiswa" className="font-semibold text-blue-700! underline underline-offset-4 hover:text-blue-800!">
            {t('auth.register.login')}
          </Link>
        </p>
      </Card>
    </main>
  )
}

function FormField({ children, hint, htmlFor, label, labelHint, required }: { children: ReactNode; hint?: string; htmlFor: string; label: string; labelHint?: string; required?: boolean }) {
  return (
    <Field className="gap-0">
      <FieldLabel htmlFor={htmlFor} className="text-base font-medium tracking-tight text-neutral-950">
        {label}{required && <span className="text-red-500">*</span>}
        {labelHint && <span className="ml-2 text-xs font-normal text-neutral-500">({labelHint})</span>}
      </FieldLabel>
      {children}
      {hint && <FieldDescription className="mt-1 text-xs text-neutral-500">{hint}</FieldDescription>}
    </Field>
  )
}

const inputClassName = 'mt-1.5 h-12 w-full rounded-xl border border-[#d6d6d6] bg-white px-3 text-base text-neutral-900 shadow-none placeholder:text-sm placeholder:text-[#bcbcbc] focus-visible:border-[#8f1f00] focus-visible:ring-[#8f1f00]/20'
