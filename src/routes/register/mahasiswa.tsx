import { useState, type FormEvent, type ReactNode } from 'react'
import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'
import { AlertCircle, Eye, EyeOff, LoaderCircle } from 'lucide-react'
import axios from 'axios'
import { isValidPhoneNumber } from 'react-phone-number-input'
import { registerMahasiswa, type MahasiswaRegistrationInput } from '@/api/auth'
import { PhoneNumberInput } from '@/components/ui/phone-number-input'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from '@/components/ui/toaster'
import backgroundMap from '../../assets/website-login-bg.webp'

export const Route = createFileRoute('/register/mahasiswa')({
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
  const navigate = useNavigate()
  const [values, setValues] = useState(initialValues)
  const [showPassword, setShowPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const update = <Key extends keyof MahasiswaRegistrationInput>(
    key: Key,
    value: MahasiswaRegistrationInput[Key],
  ) => setValues((current) => ({ ...current, [key]: value }))

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)

    if (!isValidPhoneNumber(values.whatsapp)) {
      setError('Enter a valid WhatsApp number.')
      return
    }

    setIsSubmitting(true)

    try {
      await registerMahasiswa({ ...values, angkatan: ANGKATAN })
      toast({
        variant: 'success',
        title: 'Registration successful',
        description: 'Your account is ready. Please log in to continue.',
      })
      await navigate({ to: '/login/mahasiswa' })
    } catch (requestError) {
      const message = axios.isAxiosError(requestError)
        ? requestError.response?.data?.message
        : null
      const errorMessage = typeof message === 'string' ? message : 'We could not create your account. Please try again.'
      setError(errorMessage)
      toast({ variant: 'error', title: 'Registration failed', description: errorMessage })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-black px-4 py-8 text-black sm:px-6 sm:py-12">
      <img src={backgroundMap} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover" />
      <div className="absolute inset-0 -z-10 bg-black/25" />
      <section className="mx-auto w-full max-w-xl rounded-2xl bg-white px-6 py-10 font-['Poppins',sans-serif] shadow-2xl sm:px-10">
        <h1 className="text-center font-['Libre_Baskerville',Georgia,serif] text-3xl font-bold leading-[1.12] tracking-tight sm:text-4xl">
          Data Mahasiswa<br />Baru 2026
        </h1>
        <form className="mt-8 space-y-3" onSubmit={submit}>
          <FormField label="Nama lengkap" required>
            <Input className={inputClassName} placeholder="e.g Jimmy Donaldson" value={values.name} onChange={(event) => update('name', event.target.value)} required />
          </FormField>
          <FormField label="Email" required>
            <Input className={inputClassName} type="email" placeholder="e.g jimmy.donald@student.umn.ac.id" value={values.email} onChange={(event) => update('email', event.target.value)} required />
          </FormField>
          <div className="grid grid-cols-[minmax(0,1.7fr)_minmax(0,.7fr)] gap-4">
            <FormField label="NIM" required>
              <Input className={inputClassName} placeholder="e.g 00000113854" value={values.nim} onChange={(event) => update('nim', event.target.value)} required />
            </FormField>
            <FormField label="Angkatan" required>
              <Input className={`${inputClassName} cursor-not-allowed bg-neutral-100 text-neutral-500`} value={ANGKATAN} disabled />
            </FormField>
          </div>
          <FormField label="Program Studi" required>
            <Select value={values.prodi} onValueChange={(value) => update('prodi', value)} required>
              <SelectTrigger className={`${inputClassName} flex`}><SelectValue placeholder="e.g Informatika" /></SelectTrigger>
              <SelectContent>
                {PROGRAM_STUDI.map((programStudi) => <SelectItem key={programStudi} value={programStudi}>{programStudi}</SelectItem>)}
              </SelectContent>
            </Select>
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="ID Line" required>
              <Input className={inputClassName} placeholder="e.g User67" value={values.lineId} onChange={(event) => update('lineId', event.target.value)} required />
            </FormField>
            <FormField label="No. Whatsapp" required>
              <PhoneNumberInput
                id="whatsapp"
                name="whatsapp"
                value={values.whatsapp || undefined}
                onChange={(value) => update('whatsapp', value ?? '')}
                invalid={error === 'Enter a valid WhatsApp number.'}
                describedBy="whatsapp-hint"
                required
                className="mt-1.5 min-h-12 rounded-xl"
              />
              <span id="whatsapp-hint" className="sr-only">Include the country code, such as +62.</span>
            </FormField>
          </div>
          <FormField label="Password" required hint="At least 8 characters.">
            <div className="relative">
              <Input className={`${inputClassName} pr-12`} type={showPassword ? 'text' : 'password'} value={values.password} onChange={(event) => update('password', event.target.value)} minLength={8} required />
              <button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((shown) => !shown)} className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-neutral-500 transition-colors hover:text-neutral-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500/40">
                {showPassword ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
              </button>
            </div>
          </FormField>

          {error && <p className="flex items-center gap-2 rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700"><AlertCircle className="size-4 shrink-0" />{error}</p>}

          <button type="submit" disabled={isSubmitting} className="mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-[#8f1f00] via-[#a92603] to-[#b52c05] px-5 text-xl font-medium text-white shadow-[0_6px_0_#5d1807,0_12px_14px_rgba(32,32,32,0.22)] transition-transform duration-150 ease-out hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60 active:translate-y-1 active:shadow-[0_2px_0_#5d1807]">
            {isSubmitting && <LoaderCircle className="size-5 animate-spin" />}
            {isSubmitting ? 'Creating account…' : 'Next'}
          </button>
        </form>

        <p className="mt-5 text-center text-sm font-medium text-neutral-700">
          Already signed in?{' '}
          <Link to="/login/mahasiswa" className="font-semibold text-blue-700! underline underline-offset-4 hover:text-blue-800!">
            Log in
          </Link>
        </p>
      </section>
    </main>
  )
}

function FormField({ children, hint, label, required }: { children: ReactNode; hint?: string; label: string; required?: boolean }) {
  return <label className="block text-lg font-medium tracking-tight text-neutral-950">{label}{required && <span className="ml-1 text-red-500">*</span>} {children}{hint && <span id={label === 'angkatan' ? 'angkatan-hint' : undefined} className="mt-1 block text-xs font-normal text-neutral-500">{hint}</span>}</label>
}

const inputClassName = 'mt-1.5 h-12 w-full rounded-xl border border-[#d6d6d6] bg-white px-3 text-base text-neutral-900 shadow-none placeholder:text-sm placeholder:text-[#bcbcbc] focus-visible:border-[#8f1f00] focus-visible:ring-[#8f1f00]/20'
