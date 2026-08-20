import { Link } from '@tanstack/react-router'
import { ArrowLeft } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'

type FlowRoute =
  | '/'
  | '/onboarding'
  | '/pick-roles'
  | '/mahasiswa'
  | '/register/external'
  | '/register/mahasiswa'
  | '/maxchallenge'
  | '/maxchallenge/sail'
  

export function FlowBackButton({ to }: { to: FlowRoute }) {
  const { t } = useTranslation()

  return (
    <Button
      asChild
      variant="outline"
      size="sm"
      className="fixed top-4 left-4 z-30 rounded-full border-white/25 bg-[#281349]/75 px-3 text-white shadow-md backdrop-blur hover:bg-[#281349] hover:text-[#fff09a]"
    >
      <Link to={to}>
        <ArrowLeft aria-hidden="true" />
        {t('common.back')}
      </Link>
    </Button>
  )
}
