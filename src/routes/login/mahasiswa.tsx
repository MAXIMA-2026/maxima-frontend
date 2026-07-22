import { useState, type FormEvent } from 'react'
import { Link, Navigate, createFileRoute, useNavigate } from '@tanstack/react-router'
import { AlertCircle, Eye, EyeOff, LoaderCircle } from 'lucide-react'
import axios from 'axios'
import { useAuth } from '@/auth/use-auth'
import { toast } from '@/components/ui/toaster'
import maximaCoinLogo from '../../assets/maxima-coin-logo.svg'
import backgroundMap from '../../assets/website-login-bg.webp'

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

  return <main className="relative isolate flex min-h-screen items-center justify-center overflow-hidden bg-black px-5 py-10 text-black">
    <img src={backgroundMap} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover" />
    <div className="absolute inset-0 -z-10 bg-black/60" />
    <section className="w-full max-w-md rounded-2xl bg-white px-6 py-8 text-center shadow-2xl sm:px-9">
      <img src={maximaCoinLogo} alt="MAXIMA 2026" className="mx-auto size-24 object-contain drop-shadow-xl" />
      <h1 className="mt-5 font-['Libre_Baskerville',Georgia,serif] text-3xl font-bold">Mahasiswa login</h1>
      <p className="mt-3 text-sm leading-6 text-neutral-600">Use the email and password you registered with.</p>
      <form className="mt-7 space-y-4 text-left" onSubmit={submit}>
        <label className="block text-sm font-semibold">Email<input className={inputClassName} type="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
        <label className="block text-sm font-semibold">Password<div className="relative"><input className={`${inputClassName} pr-12`} type={showPassword ? 'text' : 'password'} value={password} onChange={(event) => setPassword(event.target.value)} required /><button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((shown) => !shown)} className="absolute right-3 top-[calc(50%+0.125rem)] -translate-y-1/2 rounded p-1 text-neutral-500 hover:text-neutral-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500/40">{showPassword ? <EyeOff className="size-5" /> : <Eye className="size-5" />}</button></div></label>
        {error && <p className="flex items-center gap-2 rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700"><AlertCircle className="size-4 shrink-0" />{error}</p>}
        <button type="submit" disabled={isSubmitting || isRestoring} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#f3a51d] px-5 font-bold text-[#52271a] shadow-[0_4px_0_#b56600] transition-transform duration-150 ease-out hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60 active:translate-y-1 active:shadow-none">{isSubmitting && <LoaderCircle className="size-5 animate-spin" />}{isSubmitting ? 'Logging in…' : 'Log in'}</button>
      </form>
      <p className="mt-6 text-sm text-neutral-600">New mahasiswa? <Link to="/register/mahasiswa" className="font-semibold text-blue-700! underline underline-offset-4 hover:text-blue-800!">Create an account</Link></p>
    </section>
  </main>
}

const inputClassName = 'mt-1.5 h-12 w-full rounded-xl border border-neutral-300 bg-white px-4 text-base text-neutral-900 shadow-none outline-none transition-colors focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20'
