import { useState, type FormEvent, type ReactNode } from 'react'
import { Link, Navigate, createFileRoute, useNavigate } from '@tanstack/react-router'
import { AlertCircle, Eye, EyeOff, LoaderCircle } from 'lucide-react'
import axios from 'axios'
import { useAuth } from '@/auth/use-auth'
import { toast } from '@/components/ui/toaster'
import maximaCoinLogo from '../../assets/maxima-mahasiswa-coin.svg'
import backgroundMap from '../../assets/website-login-bg.webp'
import { Input } from '@/components/ui/input'
import { PressableGradientButton } from '@/components/ui/pressable-gradient-button'

export const Route = createFileRoute('/login/mahasiswa')({ component: MahasiswaLoginPage })

function MahasiswaLoginPage() {
  const navigate = useNavigate()
  const { isRestoring, logout, signInWithPassword, user } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (!isRestoring && user) return <Navigate to="/main" replace />

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)
    setIsSubmitting(true)
    try {
      const authenticatedUser = await signInWithPassword(email, password)
      if (authenticatedUser.role !== 'mahasiswa') {
        await logout()
        const errorMessage = 'This login is only for mahasiswa accounts.'
        setError(errorMessage)
        toast({ variant: 'error', title: 'Login failed', description: errorMessage })
        return
      }
      toast({ variant: 'success', title: 'Welcome aboard!', description: 'You have logged in successfully.' })
      await navigate({ to: '/main' })
    } catch (requestError) {
      const message = axios.isAxiosError(requestError) ? requestError.response?.data?.message : null
      const errorMessage = typeof message === 'string' ? message : 'We could not log you in. Please try again.'
      setError(errorMessage)
      toast({ variant: 'error', title: 'Login failed', description: errorMessage })
    } finally {
      setIsSubmitting(false)
    }
  }

  return <main className="relative isolate min-h-screen flex items-center justify-center bg-black px-5 text-black">
    <img src={backgroundMap} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover" />

    <section className="w-full max-w-md rounded-2xl bg-white px-6 py-8 text-center shadow-2xl sm:px-9">
      <img src={maximaCoinLogo} alt="MAXIMA 2026" className="mx-auto size-24 object-contain drop-shadow-xl" />
      <h1 className="mt-5 font-['Libre_Baskerville',Georgia,serif] text-3xl font-bold">Mahasiswa login</h1>
      <p className="mt-3 text-sm leading-6 text-neutral-600">Use the email and password you registered with.</p>

      <form className="mt-7 space-y-4 text-left" onSubmit={submit}>
        <FormField label="Email">
          <Input className={inputClassName} type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
        </FormField>
        <FormField label="Password">
          <div className='relative'>
            <Input className={inputClassName} type={showPassword ? 'text' : 'password'} value={password} onChange={(event) => setPassword(event.target.value)} required />
            <button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((shown) => !shown)} className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-neutral-500 transition-colors hover:text-neutral-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500/40">
              {showPassword ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
            </button>
          </div>
        </FormField>

        {error && <p className="flex items-center gap-2 rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700"><AlertCircle className="size-4 shrink-0" />{error}</p>}
        <PressableGradientButton asChild variant="secondary" size="sm">
          <button type="submit" disabled={isSubmitting || isRestoring}>
            {isSubmitting && <LoaderCircle className="size-5 animate-spin" />}
            {isSubmitting ? 'Logging in…' : 'Log in'}
          </button>
        </PressableGradientButton>
      </form>

      <p className="mt-6 text-sm text-neutral-600">New mahasiswa? <Link to="/register/mahasiswa" className="font-semibold text-blue-700! underline underline-offset-4 hover:text-blue-800!">Create an account</Link></p>
    </section>
  </main>
}

function FormField({ children, hint, label, required }: { children: ReactNode; hint?: string; label: string; required?: boolean }) {
  return <label className="block text-lg font-medium tracking-tight text-neutral-950">{label}{required && <span className="ml-1 text-red-500">*</span>} {children}{hint && <span id={label === 'angkatan' ? 'angkatan-hint' : undefined} className="mt-1 block text-xs font-normal text-neutral-500">{hint}</span>}</label>
}

const inputClassName = 'mt-1.5 h-12 w-full rounded-xl border border-neutral-300 bg-white px-4 text-base text-neutral-900 shadow-none outline-none transition-colors focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20'
