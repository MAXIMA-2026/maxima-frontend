import { useState } from 'react'
import { getExampleNumber } from 'libphonenumber-js'
import examples from 'libphonenumber-js/examples.mobile.json'
import PhoneInput, {
  type Country,
  type Value,
} from 'react-phone-number-input'
import flags from 'react-phone-number-input/flags'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'

interface PhoneNumberInputProps {
  id: string
  name?: string
  value?: Value
  onChange: (value?: Value) => void
  defaultCountry?: Country
  invalid?: boolean
  describedBy?: string
  className?: string
  required?: boolean
}

function PhoneNumberInput({
  id,
  name,
  value,
  onChange,
  defaultCountry = 'ID',
  invalid = false,
  describedBy,
  className,
  required = false,
}: PhoneNumberInputProps) {
  const { t } = useTranslation()
  const [country, setCountry] = useState<Country>(defaultCountry)
  const placeholder =
    getExampleNumber(country, examples)?.formatNational() ?? t('auth.phone.placeholder')

  return (
    <PhoneInput
      id={id}
      name={name}
      defaultCountry={defaultCountry}
      international
      countryCallingCodeEditable={false}
      flags={flags}
      countrySelectProps={{
        'aria-label': t('auth.phone.country'),
      }}
      limitMaxLength
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      onCountryChange={(nextCountry) => {
        if (nextCountry) setCountry(nextCountry)
      }}
      aria-invalid={invalid}
      aria-describedby={describedBy}
      className={cn(
        'flex min-h-12 items-center rounded-lg border border-[#52271a]/25 bg-white px-3 transition-[border-color,box-shadow] duration-150 ease-out focus-within:border-[#52271a] focus-within:ring-2 focus-within:ring-[#63ceff] has-[.PhoneInputInput[aria-invalid=true]]:border-[#b3261e]',
        '[&_.PhoneInputCountry]:relative [&_.PhoneInputCountry]:mr-3 [&_.PhoneInputCountry]:flex [&_.PhoneInputCountry]:items-center [&_.PhoneInputCountry]:self-stretch [&_.PhoneInputCountry]:border-r [&_.PhoneInputCountry]:border-[#52271a]/15 [&_.PhoneInputCountry]:pr-3',
        '[&_.PhoneInputCountrySelect]:absolute [&_.PhoneInputCountrySelect]:inset-0 [&_.PhoneInputCountrySelect]:z-10 [&_.PhoneInputCountrySelect]:h-full [&_.PhoneInputCountrySelect]:w-full [&_.PhoneInputCountrySelect]:cursor-pointer [&_.PhoneInputCountrySelect]:opacity-0',
        '[&_.PhoneInputCountryIcon]:h-4 [&_.PhoneInputCountryIcon]:w-6 [&_.PhoneInputCountryIcon]:shadow-none [&_.PhoneInputCountryIconImg]:block [&_.PhoneInputCountryIconImg]:h-full [&_.PhoneInputCountryIconImg]:w-full',
        '[&_.PhoneInputCountrySelectArrow]:ml-2 [&_.PhoneInputCountrySelectArrow]:block [&_.PhoneInputCountrySelectArrow]:size-1.5 [&_.PhoneInputCountrySelectArrow]:rotate-45 [&_.PhoneInputCountrySelectArrow]:border-r [&_.PhoneInputCountrySelectArrow]:border-b [&_.PhoneInputCountrySelectArrow]:border-[#52271a] [&_.PhoneInputCountrySelectArrow]:opacity-60',
        '[&_.PhoneInputInput]:min-w-0 [&_.PhoneInputInput]:flex-1 [&_.PhoneInputInput]:border-0 [&_.PhoneInputInput]:bg-transparent [&_.PhoneInputInput]:py-3 [&_.PhoneInputInput]:font-[inherit] [&_.PhoneInputInput]:text-base [&_.PhoneInputInput]:text-[#52271a] [&_.PhoneInputInput]:outline-none [&_.PhoneInputInput::placeholder]:text-[#52271a]/35',
        className,
      )}
      required={required}
    />
  )
}

export {
  PhoneNumberInput,
  type PhoneNumberInputProps,
  type Value as PhoneNumberValue,
}
