import { useState } from 'react'
import { createFileRoute, redirect, useNavigate } from '@tanstack/react-router'
import { useForm } from '@tanstack/react-form'
import { AlertCircle, ArrowRight, LogOut } from 'lucide-react'
import { isValidPhoneNumber } from 'react-phone-number-input'
import {
  PhoneNumberInput,
  type PhoneNumberValue,
} from '@/components/ui/phone-number-input'
import { updateMyWhatsapp } from '@/api/auth'
import { useAuth } from '@/contexts/AuthContext'
import { Card } from '@/components/ui/card'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { PressableGradientButton } from '@/components/ui/pressable-gradient-button'
import { assetUrl } from '@/lib/assets'
import { useTranslation } from 'react-i18next'

const backgroundMap = assetUrl('website-login-bg.webp')

export const Route = createFileRoute('/_authenticated/complete-profile')({
  beforeLoad: async ({ context }) => {
    const user = await context.auth.ensureSession()
    if (!user) return
    if (user.role !== 'external' || user.whatsapp !== null) {
      throw redirect({ to: '/main' })
    }
  },
  component: CompleteProfilePage,
})

function CompleteProfilePage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { logout, updateUser, user } = useAuth()
  const [error, setError] = useState<string | null>(null)

  const form = useForm({
    defaultValues: { whatsapp: undefined } as {
      whatsapp: PhoneNumberValue | undefined
    },
    onSubmit: async ({ value }) => {
      setError(null)

      if (!value.whatsapp || !isValidPhoneNumber(value.whatsapp)) {
        setError(t('auth.whatsappInvalid'))
        return
      }

      try {
        const updatedUser = await updateMyWhatsapp(value.whatsapp)
        updateUser(updatedUser)
        await navigate({ to: '/main' })
      } catch {
        setError(t('auth.whatsappInvalid'))
      }
    },
  })

  if (!user) return null

  return (
    <main className="relative isolate flex min-h-screen items-center justify-center overflow-hidden bg-black px-5 py-10 font-['Poppins',sans-serif] text-[#52271a]">
      <img
        src={backgroundMap}
        alt=""
        className="absolute inset-0 -z-20 h-full w-full object-cover object-center"
      />

      <Card className="w-full max-w-md rounded-lg border-0 bg-white px-6 py-8 text-[#52271a] shadow-[0_16px_50px_rgba(52,23,15,0.18)] sm:px-9">
        <h1 className="mt-5 font-['Libre_Baskerville',Georgia,serif] text-3xl font-bold">
          {t('auth.profile.title')}
        </h1>
        <p className="mt-3 text-sm leading-6 text-[#52271a]/70 font-medium">
          {t('auth.profile.description')}
        </p>

        <form
          className="mt-4"
          onSubmit={(event) => {
            event.preventDefault()
            event.stopPropagation()
            void form.handleSubmit()
          }}
        >
          <FieldGroup className="gap-0">
          <form.Field name="whatsapp">
            {(field) => (
              <Field className="gap-0">
                <FieldLabel htmlFor={field.name} className="text-sm font-semibold">
                  {t('auth.profile.whatsapp')}
                </FieldLabel>
                <PhoneNumberInput
                  id={field.name}
                  name={field.name}
                  defaultCountry="ID"
                  value={field.state.value}
                  onChange={(value) => {
                    field.handleChange(value)
                    if (error) setError(null)
                  }}
                  invalid={Boolean(error)}
                  describedBy="whatsapp-help whatsapp-error"
                  className="mt-2"
                  required
                />
                <FieldDescription id="whatsapp-help" className="mt-2 text-xs text-[#52271a]/60">
                  {t('auth.profile.whatsappHelp')}
                </FieldDescription>
              </Field>
            )}
          </form.Field>

          {error && (
            <FieldError
              id="whatsapp-error"
              className="mt-3 flex gap-2 text-sm text-[#b3261e]"
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              {error}
            </FieldError>
          )}

          <form.Subscribe selector={(state) => state.isSubmitting}>
            {(isSubmitting) => (
              <PressableGradientButton
                type="submit"
                variant="primary"
                size="sm"
                disabled={isSubmitting}
                className="mt-6 gap-2"
              >
                {isSubmitting ? t('auth.profile.saving') : t('common.continue')}
                {!isSubmitting && <ArrowRight className="size-4" aria-hidden="true" />}
              </PressableGradientButton>
            )}
          </form.Subscribe>
          </FieldGroup>
        </form>

        <PressableGradientButton
          type="button"
          variant="secondary"
          size="sm"
          className="mt-5 gap-2"
          onClick={async () => {
            await logout()
            await navigate({ to: '/register/external' })
          }}
        >
          <LogOut className="size-4" aria-hidden="true" />
          {t('auth.profile.anotherAccount')}
        </PressableGradientButton>
      </Card>
    </main>
  )
}
