import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { LogOut } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import footerState from '@/assets/footerState.svg'
import instagramIcon from '@/assets/instagram.svg'
import lineIcon from '@/assets/line.svg'
import logoAndTitle from '@/assets/logontitle.png'
import mailIcon from '@/assets/mail.svg'
import whatsappIcon from '@/assets/whatsapp.svg'
import Navbar from '@/components/navbar/wheel/navbar'
import { useAuth } from '@/contexts/AuthContext'
import { useFeatureFlags } from '@/feature-flags/use-feature-flags'
import { transformedAssetUrl } from '@/lib/assets'

type StatePageShellProps = { children: ReactNode }

const stateBackgroundMobile = transformedAssetUrl('state/statebgfull.png', 1440)
const stateBackgroundDesktop = transformedAssetUrl('state/statebgfull.png', 1920)

function StateNavbar() {
  const { t } = useTranslation()
  const { user, logout } = useAuth()
  const { isEnabled, isLoading } = useFeatureFlags()
  const navigate = useNavigate()
  if (!user) return null

  const items = [
    { label: t('nav.home'), href: '/main' },
    { label: t('nav.ticket'), href: '/ticket', subItems: [{ label: t('nav.grabTicket'), href: '/ticket' }, { label: t('nav.viewTicket'), href: '/my-ticket' }] },
    ...(user.role === 'mahasiswa' && !isLoading && isEnabled('state') ? [{ label: t('nav.state'), href: '/state' }] : []),
    ...(user.role === 'mahasiswa' ? [{ label: t('nav.challenge'), href: '/challenge' }] : []),
    { label: t('nav.logout'), href: '/pick-roles', icon: <LogOut className="size-3.5" aria-hidden="true" />, variant: 'action' as const, onClick: async (event: MouseEvent<HTMLAnchorElement>) => { event.preventDefault(); await logout(); await navigate({ to: '/pick-roles' }) } },
  ]
  return <Navbar floating activeItem={t('nav.state')} items={items} />
}

function StateFooter() {
  const { t } = useTranslation()
  return <footer aria-label={t('landing.footer')} className="relative z-20 -mt-[5vw] aspect-1440/480 overflow-hidden text-white md:-mt-[4vw]">
    <img src={footerState} alt="" aria-hidden="true" loading="lazy" decoding="async" className="absolute inset-x-0 top-0 h-auto w-full" />
    <div className="relative z-10 mx-auto h-full w-full max-w-360 px-[6%] pb-[5%] pt-[7%] font-['Poppins',sans-serif]"><div className="grid grid-cols-[1.15fr_1fr_0.65fr] items-start gap-[7%]">
      <div><img src={logoAndTitle} alt="Helmsman MAXIMA 2026" loading="lazy" decoding="async" className="h-auto w-[18vw] max-w-51.25 object-contain md:w-[15vw]" /><p className="mt-[2vw] text-[clamp(7px,1.05vw,16px)] font-semibold leading-none">{t('landing.ticketCopyright')}</p></div>
      <address className="not-italic"><h2 className="mb-[0.8vw] text-[clamp(7px,1.1vw,20px)] font-bold leading-none">{t('landing.address')}</h2><p className="text-[clamp(5px,0.85vw,12px)] leading-tight text-white/90 sm:text-[clamp(8px,0.95vw,14px)] sm:leading-[1.35]">Universitas Multimedia Nusantara<br />Scientia Boulevard Gading Serpong,<br />Tangerang Regency, Banten 15810</p></address>
      <div><h2 className="mb-[0.9vw] text-[clamp(7px,1.1vw,20px)] font-bold leading-none">{t('landing.contacts')}</h2><ul className="flex items-center gap-[0.55vw]" aria-label={t('landing.contactChannels')}><li><a href="https://wa.me/6285759729954" target="_blank" rel="noreferrer" aria-label={t('landing.whatsappGracia')}><img src={whatsappIcon} alt="" className="size-[clamp(5px,2.35vw,34px)]" /></a></li><li><a href="https://line.me/ti/p/~clswjff" target="_blank" rel="noreferrer" aria-label={t('landing.lineGracia')}><img src={lineIcon} alt="" className="size-[clamp(5px,2.35vw,34px)]" /></a></li><li><a href="https://www.instagram.com/maximaumn" target="_blank" rel="noreferrer" aria-label={t('landing.instagram')}><img src={instagramIcon} alt="" className="size-[clamp(5px,2.35vw,34px)]" /></a></li><li><a href="mailto:support@mail.maximaumn.com" aria-label="Email Helmsman MAXIMA"><img src={mailIcon} alt="" className="size-[clamp(5px,2.35vw,34px)]" /></a></li></ul></div>
    </div></div><div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-px bg-[#1c0e0c]" />
  </footer>
}

export function StatePageShell({ children }: StatePageShellProps) {
  const footerRef = useRef<HTMLDivElement>(null)
  const [footerVisible, setFooterVisible] = useState(false)
  useEffect(() => { const element = footerRef.current; if (!element) return; const observer = new IntersectionObserver(([entry]) => setFooterVisible(entry.intersectionRatio >= 0.5), { threshold: [0, 0.5] }); observer.observe(element); return () => observer.disconnect() }, [])
  return <div className="font-['Poppins',sans-serif] text-white">
    <section className="relative min-h-[145.51vw] overflow-hidden bg-[#9ad4df]">
      <picture className="pointer-events-none absolute inset-0 z-0 block select-none" aria-hidden="true">
        <source media="(min-width: 768px)" srcSet={stateBackgroundDesktop} />
        <img
          src={stateBackgroundMobile}
          alt=""
          fetchPriority="high"
          decoding="async"
          className="size-full object-cover object-center md:object-fill"
        />
      </picture>
      <div className="relative z-10 flex min-h-[145.51vw] flex-col">{children}</div>
    </section>
    <div ref={footerRef}><StateFooter /></div>
    <div aria-hidden={footerVisible} inert={footerVisible} className={footerVisible ? 'pointer-events-none opacity-0' : 'opacity-100'}><StateNavbar /></div>
  </div>
}
