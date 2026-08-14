import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { GoogleLogin } from '@react-oauth/google'
import { Navigate, createFileRoute, useNavigate } from '@tanstack/react-router'
import { AlertCircle } from 'lucide-react'
import { authenticateWithGoogle, logoutUser } from '@/api/auth'
import { useAuth } from '@/contexts/AuthContext'
import { Card } from '@/components/ui/card'
import { PressableGradientButton } from '@/components/ui/pressable-gradient-button'
import { Spinner } from '@/components/ui/spinner'
import { FlowBackButton } from '@/components/flow-back-button'
import { toast } from '@/components/ui/toaster'
import { assetUrl } from '@/lib/assets'
import Turnstile from '@/components/turnstile'

const maximaCoinLogo = assetUrl('maxima-external-coin.svg')
const backgroundMap = assetUrl('website-login-bg.webp')

export const Route = createFileRoute('/register/external')({
  component: ExternalRegistrationPage,
})

function ExternalRegistrationPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { completeLogin, user } = useAuth()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [token, setToken] = useState("")
  const [turnstileResetKey, setTurnstileResetKey] = useState(0)
  const [error, setError] = useState<string | null>(null)

  if (user) {
    return <Navigate to={user.role === 'external' && user.whatsapp === null ? '/complete-profile' : '/main'} replace />
  }

  return (
    <main className="relative isolate flex min-h-screen items-center justify-center overflow-hidden bg-black px-5 py-10 text-black">
      <img
        src={backgroundMap}
        alt=""
        className="absolute inset-0 -z-20 h-full w-full object-cover"
      />
      <FlowBackButton to="/pick-roles" />

      <Card className="w-full max-w-md rounded-lg border border-black/5 bg-white px-6 py-8 text-center font-['Poppins',sans-serif] shadow-2xl sm:px-9">
        <img
          src={maximaCoinLogo}
          alt="MAXIMA 2026"
          className="mx-auto size-28 object-contain drop-shadow-xl"
        />
        <h1 className="mt-5 font-['Libre_Baskerville',Georgia,serif] text-3xl font-bold">
          {t('auth.external.title')}
        </h1>
        <p className="mt-3 text-sm leading-6 text-neutral-600">
          {t('auth.external.description')}
        </p>

        <Turnstile onSuccess={setToken} resetKey={turnstileResetKey} />

        <div className="group relative mt-7 flex min-h-12 w-full items-center justify-center rounded-xl focus-within:ring-4 focus-within:ring-white/60" aria-busy={isSubmitting}>
          <PressableGradientButton
            asChild
            variant="secondary"
            size="sm"
            className="pointer-events-none gap-2 group-hover:-translate-y-0.5 group-hover:from-[#c04a06] group-hover:via-[#df8730] group-hover:to-[#ffb033] group-active:translate-y-2 group-active:shadow-[0_0_0_0_var(--tw-shadow-color),0_6px_10px_0_rgba(32,32,32,0.35)]"
          >
            <div aria-hidden={isSubmitting ? undefined : true}>
              {isSubmitting ? (
                <>
                  <Spinner data-icon="inline-start" className="size-5" />
                  <span>{t('auth.external.signingIn')}</span>
                </>
              ) : (
                <>
                  <span className="flex size-7 items-center justify-center rounded-full bg-white">
                    <svg viewBox="0 0 24 24" className="size-4.5" aria-hidden="true">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.31v2.77h3.56c2.09-1.92 3.28-4.74 3.28-8.09Z" />
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.56-2.77c-.99.66-2.24 1.06-3.72 1.06-2.87 0-5.3-1.94-6.17-4.54H2.15v2.85A11 11 0 0 0 12 23Z" />
                      <path fill="#FBBC05" d="M5.83 14.09A6.63 6.63 0 0 1 5.48 12c0-.73.13-1.43.35-2.09V7.06H2.15A11 11 0 0 0 1 12c0 1.77.42 3.44 1.15 4.94l3.68-2.85Z" />
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15A10.55 10.55 0 0 0 12 1a11 11 0 0 0-9.85 6.06l3.68 2.85C6.7 7.31 9.13 5.38 12 5.38Z" />
                    </svg>
                  </span>
                  <span>{t('auth.external.googleButton')}</span>
                </>
              )}
            </div>
          </PressableGradientButton>
          {token && !isSubmitting ? <GoogleLogin
                width="400"
                shape="rectangular"
                containerProps={{
                  className: 'absolute inset-0 z-10! w-full overflow-hidden opacity-0 [&>div]:h-full! [&>div]:w-full! [&_iframe]:h-full! [&_iframe]:w-full!',
                  style: { height: '100%', width: '100%' },
                }}
                onError={() => {
                  const errorMessage = t('auth.external.googleFailed')
                  setError(errorMessage)
                  toast({ variant: 'error', title: t('auth.external.failedTitle'), description: errorMessage })
                }}
                onSuccess={async ({ credential }) => {
                  if (!credential) {
                    const errorMessage = t('auth.external.noCredential')
                    setError(errorMessage)
                    toast({ variant: 'error', title: t('auth.external.failedTitle'), description: errorMessage })
                    return
                  }

                  setError(null)
                  setIsSubmitting(true)
                  try {
                    const session = await authenticateWithGoogle(credential, token)
                    if (session.user.role !== 'external') {
                      await logoutUser()
                      throw new Error(t('auth.external.wrongRole'))
                    }
                    completeLogin(session.user, session.accessToken)
                    const authenticatedUser = session.user
                    toast({ variant: 'success', title: t('auth.welcomeTitle'), description: t('auth.external.successDescription') })
                    await navigate({
                      to:
                        authenticatedUser.whatsapp === null
                          ? '/complete-profile'
                          : '/main',
                    })
                  } catch {
                    const errorMessage = t('auth.external.failed')
                    setError(errorMessage)
                    toast({ variant: 'error', title: t('auth.external.failedTitle'), description: errorMessage })
                    setTurnstileResetKey((key) => key + 1)
                  } finally {
                    setIsSubmitting(false)
                  }
                }}
          /> : null}
        </div>

        {error && (
          <p className="mt-5 flex items-center justify-center gap-2 text-sm text-red-700">
            <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
            {error}
          </p>
        )}
      </Card>
    </main>
  )
}
