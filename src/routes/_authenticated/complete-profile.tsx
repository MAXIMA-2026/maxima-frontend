import { useState, type FormEvent } from 'react'
import { createFileRoute, redirect, useNavigate } from '@tanstack/react-router'
import { AlertCircle, ArrowRight, LogOut, Phone } from 'lucide-react'
import { isValidPhoneNumber } from 'react-phone-number-input'
import {
  PhoneNumberInput,
  type PhoneNumberValue,
} from '@/components/ui/phone-number-input'
import { useAuth } from '@/auth/use-auth'
import { Button } from '@/components/ui/button'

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
  const [whatsapp, setWhatsapp] = useState<PhoneNumberValue>()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (!user) return null
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)

    if (!whatsapp || !isValidPhoneNumber(whatsapp)) {
      setError('Enter a valid WhatsApp number.')
      return
    }

    setIsSubmitting(true)

    try {
      await completeWhatsapp(whatsapp)
      await navigate({ to: '/main' })
    } catch {
      setError('Enter a valid WhatsApp number.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#63ceff] px-5 py-10 font-['Poppins',sans-serif] text-[#52271a]">
      <section className="w-full max-w-md rounded-lg bg-white px-6 py-8 shadow-[0_16px_50px_rgba(52,23,15,0.18)] sm:px-9">
        <Phone className="size-10" aria-hidden="true" />
        <h1 className="mt-5 text-3xl font-bold">Complete your profile</h1>
        <p className="mt-3 text-sm leading-6 text-[#52271a]/70">
          Add the WhatsApp number we can use for ticket and event updates.
        </p>

        <form className="mt-7" onSubmit={handleSubmit}>
          <label htmlFor="whatsapp" className="text-sm font-semibold">
            WhatsApp number
          </label>
          <PhoneNumberInput
            id="whatsapp"
            name="whatsapp"
            defaultCountry="ID"
            value={whatsapp}
            onChange={(value) => {
              setWhatsapp(value)
              if (error) setError(null)
            }}
            invalid={Boolean(error)}
            describedBy="whatsapp-help whatsapp-error"
            className="mt-2"
            required
          />
          <p id="whatsapp-help" className="mt-2 text-xs text-[#52271a]/60">
            Choose your country, then enter the rest of your number.
          </p>

          {error && (
            <p
              id="whatsapp-error"
              role="alert"
              className="mt-3 flex gap-2 text-sm text-[#b3261e]"
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              {error}
            </p>
          )}

          <Button
            type="submit"
            disabled={isSubmitting}
            className="mt-6 min-h-12 w-full bg-[#52271a] text-white hover:bg-[#3e1c13] active:scale-[0.98]"
          >
            {isSubmitting ? 'Saving…' : 'Continue'}
            {!isSubmitting && <ArrowRight className="size-4" aria-hidden="true" />}
          </Button>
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
      </section>
    </main>
  )
}
