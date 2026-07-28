import { useState } from 'react'
import { createFileRoute, redirect, useNavigate } from '@tanstack/react-router'
import { useForm } from '@tanstack/react-form'
import { AlertCircle, ArrowRight, LogOut, Phone } from 'lucide-react'
import { isValidPhoneNumber } from 'react-phone-number-input'
import {
  PhoneNumberInput,
  type PhoneNumberValue,
} from '@/components/ui/phone-number-input'
import { useAuth } from '@/auth/use-auth'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'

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
  const navigate = useNavigate()
  const { completeWhatsapp, logout, user } = useAuth()
  const [error, setError] = useState<string | null>(null)

  const form = useForm({
    defaultValues: { whatsapp: undefined } as {
      whatsapp: PhoneNumberValue | undefined
    },
    onSubmit: async ({ value }) => {
      setError(null)

      if (!value.whatsapp || !isValidPhoneNumber(value.whatsapp)) {
        setError('Enter a valid WhatsApp number.')
        return
      }

      try {
        await completeWhatsapp(value.whatsapp)
        await navigate({ to: '/main' })
      } catch {
        setError('Enter a valid WhatsApp number.')
      }
    },
  })

  if (!user) return null

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#63ceff] px-5 py-10 font-['Poppins',sans-serif] text-[#52271a]">
      <Card className="w-full max-w-md rounded-lg border-0 bg-white px-6 py-8 text-[#52271a] shadow-[0_16px_50px_rgba(52,23,15,0.18)] sm:px-9">
        <Phone className="size-10" aria-hidden="true" />
        <h1 className="mt-5 text-3xl font-bold">Complete your profile</h1>
        <p className="mt-3 text-sm leading-6 text-[#52271a]/70">
          Add the WhatsApp number we can use for ticket and event updates.
        </p>

        <form
          className="mt-7"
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
                  WhatsApp number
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
                  Choose your country, then enter the rest of your number.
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
              <Button
                type="submit"
                disabled={isSubmitting}
                className="mt-6 min-h-12 w-full bg-[#52271a] text-white hover:bg-[#3e1c13] active:scale-[0.98]"
              >
                {isSubmitting ? 'Saving…' : 'Continue'}
                {!isSubmitting && <ArrowRight className="size-4" aria-hidden="true" />}
              </Button>
            )}
          </form.Subscribe>
          </FieldGroup>
        </form>

        <Button
          type="button"
          variant="ghost"
          className="mt-3 w-full text-[#52271a]/70 hover:bg-[#52271a]/5 hover:text-[#52271a]"
          onClick={async () => {
            await logout()
            await navigate({ to: '/register/external' })
          }}
        >
          <LogOut className="size-4" aria-hidden="true" />
          Use another account
        </Button>
      </Card>
    </main>
  )
}
