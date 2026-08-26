import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { LogOut } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import footerTicket from '@/assets/footerTicket.svg'
import instagramIcon from '@/assets/instagram.svg'
import lineIcon from '@/assets/line.svg'
import logoAndTitle from '@/assets/logontitle.png'
import mailIcon from '@/assets/mail.svg'
import nightTicketBg from '@/assets/nightTicketBg.png'
import whatsappIcon from '@/assets/whatsapp.svg'
import { useAuth } from '@/contexts/AuthContext'
import { useFeatureFlags } from '@/feature-flags/use-feature-flags'
import Navbar from '@/components/navbar/wheel/navbar'

interface TicketPageShellProps {
  children: ReactNode
  activeItem?: 'Home' | 'Ticket' | 'State' | 'Challenge'
  backgroundAsset?: string
  footerAsset?: string
}

type AuthenticatedNavbarActiveItem = 'Home' | 'Ticket' | 'State' | 'Challenge'

export function AuthenticatedNavbar({ activeItem }: { activeItem: AuthenticatedNavbarActiveItem }) {
  const { t } = useTranslation()
  const { logout, user } = useAuth()
  const { isEnabled, isLoading: areFlagsLoading } = useFeatureFlags()
  const navigate = useNavigate()

  if (!user) return null

  const ticketsEnabled = !areFlagsLoading && isEnabled('ticket_purchases')
  const stateEnabled = !areFlagsLoading && isEnabled('state')
  const menuItems = [
    ...(stateEnabled ? [{ label: t('nav.state'), href: '/state' }] : []),
    { label: t('nav.challenge'), href: '/maxchallenge' },
  ]
  const items = [
    { label: t('nav.home'), href: '/main' },
    ...(ticketsEnabled
      ? [{
          label: t('nav.ticket'),
          href: '/ticket',
          subItems: [
            {
              label: user.role === 'mahasiswa' ? t('ticket.claim') : t('ticket.buy'),
              href: '/ticket',
            },
            { label: t('nav.viewTicket'), href: '/my-ticket' },
          ],
        }]
      : []),
    ...(user.role === 'mahasiswa'
      ? ticketsEnabled
        ? [{
            label: t('nav.menu'),
            href: '#menu',
            subItems: menuItems,
          }]
        : menuItems
      : []),
    {
      label: t('nav.logout'),
      href: '/pick-roles',
      icon: <LogOut className="size-3.5" aria-hidden="true" />,
      variant: 'action' as const,
      onClick: async (event: MouseEvent<HTMLAnchorElement>) => {
        event.preventDefault()
        await logout()
        await navigate({ to: '/pick-roles' })
      },
    },
  ]

  return (
    <Navbar
      floating
      activeItem={
        activeItem === 'Ticket'
          ? t('nav.ticket')
          : activeItem === 'State' || activeItem === 'Challenge'
            ? t('nav.menu')
            : activeItem
      }
      items={items}
    />
  )
}

function TicketFooter({ footerAsset = footerTicket }: { footerAsset?: string }) {
  const { t } = useTranslation()

  return (
    <footer
      aria-label={t('landing.footer')}
      className="relative z-20 -mt-[8vw] aspect-1440/408 overflow-hidden text-white md:-mt-[10vw]"
    >
      <img
        src={footerAsset}
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
        className="absolute inset-x-0 top-0 h-auto w-full"
      />

      <div className="relative z-10 mx-auto h-full w-full max-w-360 px-[6%] pb-[5%] pt-[7%] font-['Poppins',sans-serif]">
        <div className="grid grid-cols-[1.15fr_1fr_0.65fr] items-start gap-[7%]">
          <div>
            <img
              src={logoAndTitle}
              alt="Helmsman MAXIMA 2026"
              loading="lazy"
              decoding="async"
              className="h-auto w-[18vw] max-w-51.25 object-contain md:w-[15vw]"
            />
            <p className="mt-[2vw] text-[clamp(7px,1.05vw,16px)] font-semibold leading-none">
              {t('landing.ticketCopyright')}
            </p>
          </div>

          <address className="not-italic">
            <h2 className="mb-[0.8vw] text-[clamp(7px,1.1vw,20px)] font-bold leading-none sm:text-[clamp(8px,1.1vw,20px)]">
              {t('landing.address')}
            </h2>
            <p className="text-[clamp(5px,0.85vw,12px)] leading-tight text-white/90 sm:text-[clamp(8px,0.95vw,14px)] sm:leading-[1.35]">
              Universitas Multimedia Nusantara
              <br />
              Scientia Boulevard Gading Serpong,
              <br />
              Tangerang Regency, Banten 15810
            </p>
          </address>

          <div>
            <h2 className="mb-[0.9vw] text-[clamp(7px,1.1vw,20px)] font-bold leading-none sm:text-[clamp(8px,1.1vw,20px)]">
              {t('landing.contacts')}
            </h2>
            <ul className="flex items-center gap-[0.55vw]" aria-label={t('landing.contactChannels')}>
              <li>
                <a
                  href="https://wa.me/6285759729954"
                  target="_blank"
                  rel="noreferrer"
                  aria-label={t('landing.whatsappGracia')}
                  title={t('landing.whatsappGracia')}
                >
                  <img src={whatsappIcon} alt="" className="size-[clamp(5px,2.35vw,34px)]" />
                </a>
              </li>
              <li>
                <a
                  href="https://line.me/ti/p/~clswjff"
                  target="_blank"
                  rel="noreferrer"
                  aria-label={t('landing.lineGracia')}
                  title={t('landing.lineGracia')}
                >
                  <img src={lineIcon} alt="" className="size-[clamp(5px,2.35vw,34px)]" />
                </a>
              </li>
              <li>
                <a
                  href="https://www.instagram.com/maximaumn?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw=="
                  target="_blank"
                  rel="noreferrer"
                  aria-label={t('landing.instagram')}
                >
                  <img src={instagramIcon} alt="" className="size-[clamp(5px,2.35vw,34px)]" />
                </a>
              </li>
              <li>
                <a href="mailto:support@mail.maximaumn.com" aria-label="Email Helmsman MAXIMA">
                  <img src={mailIcon} alt="" className="size-[clamp(5px,2.35vw,34px)]" />
                </a>
              </li>
            </ul>
          </div>
        </div>

      </div>
    </footer>
  )
}

function TicketPageFooterWithNavbar({
  activeItem,
  footerAsset,
}: {
  activeItem: 'Home' | 'Ticket' | 'State' | 'Challenge'
  footerAsset?: string
}) {
  const footerRef = useRef<HTMLDivElement>(null)
  const [isFooterVisible, setIsFooterVisible] = useState(false)

  useEffect(() => {
    const footer = footerRef.current
    if (!footer) return

    const observer = new IntersectionObserver(
      ([entry]) => setIsFooterVisible(
        window.matchMedia('(min-width: 768px)').matches && entry.intersectionRatio >= 0.5,
      ),
      { threshold: [0, 0.5] },
    )
    observer.observe(footer)
    return () => observer.disconnect()
  }, [])

  return (
    <>
      <div
        aria-hidden={isFooterVisible}
        inert={isFooterVisible}
        className={`transition-opacity duration-150 ${
          isFooterVisible ? 'pointer-events-none opacity-0' : 'opacity-100'
        }`}
      >
        <AuthenticatedNavbar activeItem={activeItem} />
      </div>
      <div ref={footerRef}>
        <TicketFooter footerAsset={footerAsset} />
      </div>
    </>
  )
}

function TicketPageShell({
  children,
  activeItem = 'Ticket',
  backgroundAsset = nightTicketBg,
  footerAsset,
}: TicketPageShellProps) {
  return (
    <div className="font-['Poppins',sans-serif] text-white">
      <section className="relative flex min-h-[calc(100svh-22vw)] flex-col overflow-hidden md:min-h-[60vw]">
        <img
          src={backgroundAsset}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 size-full object-cover object-[25%_center] md:object-center"
        />
        <div
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(8,13,29,0.2)_25%,rgba(8,13,29,0.5)_68%,rgba(3,6,17,0.82)_100%)]"
          aria-hidden="true"
        />
        <div className="relative z-10 flex flex-col">{children}</div>
      </section>
      <TicketPageFooterWithNavbar activeItem={activeItem} footerAsset={footerAsset} />
    </div>
  )
}

export { TicketPageFooterWithNavbar, TicketPageShell }
