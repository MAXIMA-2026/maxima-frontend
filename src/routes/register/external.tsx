import { useState } from 'react'
import { GoogleLogin } from '@react-oauth/google'
import { Navigate, createFileRoute, useNavigate } from '@tanstack/react-router'
import { AlertCircle, LoaderCircle } from 'lucide-react'
import { useAuth } from '@/auth/use-auth'
import { toast } from '@/components/ui/toaster'
import maximaCoinLogo from '../../assets/maxima-coin-logo.svg'
import backgroundMap from '../../assets/website-login-bg.webp'

export const Route = createFileRoute('/register/external')({
  component: ExternalRegistrationPage,
})

function ExternalRegistrationPage() {
  const navigate = useNavigate()
  const { isRestoring, signInWithGoogle, user } = useAuth()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (!isRestoring && user) {
    return <Navigate to={user.role === 'external' && user.whatsapp === null ? '/complete-profile' : '/main'} replace />
  }

  return (
    <main className="relative isolate flex min-h-screen items-center justify-center overflow-hidden bg-black px-5 py-10 text-white">
      <img
        src={backgroundMap}
        alt=""
        className="absolute inset-0 -z-20 h-full w-full object-cover"
      />
      <div className="absolute inset-0 -z-10 bg-black/55" />

      <section className="w-full max-w-md rounded-lg border border-white/15 bg-[#20252a]/90 px-6 py-8 text-center shadow-2xl backdrop-blur-md sm:px-9">
        <img
          src={maximaCoinLogo}
          alt="MAXIMA 2026"
          className="mx-auto size-28 object-contain drop-shadow-xl"
        />
        <h1 className="mt-5 font-['Libre_Baskerville',Georgia,serif] text-3xl font-bold">
          External registration
        </h1>
        <p className="mt-3 text-sm leading-6 text-white/70">
          Use your Google account to register or continue your journey.
        </p>

        <div className="mt-7 flex min-h-11 items-center justify-center">
          {isSubmitting || isRestoring ? (
            <LoaderCircle className="size-6 animate-spin" aria-label="Signing in" />
          ) : (
            <GoogleLogin
              width="300"
              shape="rectangular"
              onError={() => {
                const errorMessage = 'Google sign-in could not be completed.'
                setError(errorMessage)
                toast({ variant: 'error', title: 'Sign-in failed', description: errorMessage })
              }}
              onSuccess={async ({ credential }) => {
                if (!credential) {
                  const errorMessage = 'Google did not return a valid credential.'
                  setError(errorMessage)
                  toast({ variant: 'error', title: 'Sign-in failed', description: errorMessage })
                  return
                }

                setError(null)
                setIsSubmitting(true)
                try {
                  const authenticatedUser = await signInWithGoogle(credential)
                  toast({ variant: 'success', title: 'Welcome aboard!', description: 'You have signed in successfully.' })
                  await navigate({
                    to:
                      authenticatedUser.whatsapp === null
                        ? '/complete-profile'
                        : '/main',
                  })
                } catch {
                  const errorMessage = 'We could not sign you in. Please try again.'
                  setError(errorMessage)
                  toast({ variant: 'error', title: 'Sign-in failed', description: errorMessage })
                } finally {
                  setIsSubmitting(false)
                }
              }}
            />
          )}
        </div>

        {error && (
          <p className="mt-5 flex items-center justify-center gap-2 text-sm text-[#ffb4ab]">
            <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
            {error}
          </p>
        )}
      </section>
    </main>
  )
}
