import type { CSSProperties, MouseEventHandler, ReactNode } from 'react'
import { ChevronDown, Menu } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import maximaLogo from '@/assets/maximaLogo.png'

import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from '@/components/ui/navigation-menu'
import Wheel from './wheel'

type NavigationItem = {
  label: string
  href: string
  icon?: ReactNode
  onClick?: MouseEventHandler<HTMLAnchorElement>
  subItems?: Array<{ label: string; href: string }>
  variant?: 'link' | 'action'
}

type NavbarProps = {
  activeItem?: string
  children?: ReactNode
  floating?: boolean
  items?: NavigationItem[]
  variant?: 'default' | 'mahasiswa'
}

const linkHoverClass =
  'inline-flex items-center gap-1.5 transition-colors duration-200 ease-out hover:!text-[#b40000] focus-visible:!text-[#b40000] focus-visible:outline-none max-sm:!text-[11px]'

const navbarStyles = {
  nav: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    minHeight: 40,
    width: 'fit-content',
    maxWidth: 540,
    boxSizing: 'border-box',
    margin: '0 auto',
    padding: '4px 12px 4px 92px',
    borderRadius: 12,
    backgroundColor: '#ffffff',
    boxShadow: '0 4px 0 rgba(0, 0, 0, 0.18)',
  },
  floating: {
    position: 'fixed',
    left: '50%',
    bottom: 24,
    zIndex: 100,
    transform: 'translateX(-50%)',
  },
  wheelAnchor: {
    position: 'absolute',
    top: '-28%',
    left: 0,
    width: 82,
    height: 56,
    transform: 'translateY(-50%)',
  },
  wheel: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%) scale(0.78)',
    transformOrigin: 'center',
  },
  links: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: 'auto',
    margin: 0,
    padding: 0,
    gap: 20,
    listStyle: 'none',
  },
  link: {
    color: '#281349',
    fontSize: 16,
    fontWeight: 700,
    lineHeight: 1,
    whiteSpace: 'nowrap',
    textDecoration: 'none',
  },
  activeLink: {
    color: '#b40000',
  },
  actionLink: {
    minHeight: 32,
    padding: '6px 11px',
    border: '2px solid #671707',
    borderRadius: 8,
    backgroundColor: '#a72d16',
    color: '#ffffff',
  },
} satisfies Record<string, CSSProperties>

export default function Navbar({
  activeItem = 'Home',
  children,
  floating = false,
  items,
  variant = 'default',
}: NavbarProps) {
  const { t } = useTranslation()
  const resolvedItems = items ?? [
    { label: t('nav.home'), href: '#hero' },
    { label: t('nav.about'), href: '#about' },
    { label: t('nav.timeline'), href: '#timeline' },
    { label: t('nav.faq'), href: '#faq' },
  ]
  const resolvedActiveItem = activeItem === 'Home'
    ? t('nav.home')
    : activeItem === 'Ticket'
      ? t('nav.ticket')
      : activeItem

  if (variant === 'mahasiswa') {
    return (
      <NavigationMenu
        aria-label={t('nav.primary')}
        className="!max-w-[calc(100vw-16px)] font-['Poppins',sans-serif]"
        style={floating ? navbarStyles.floating : undefined}
      >
        <NavigationMenuList className="flex items-center gap-1.5 rounded-xl border border-[#281349]/15 bg-white/95 p-1.5 shadow-[0_4px_0_rgba(0,0,0,0.2),0_12px_24px_rgba(40,19,73,0.16)] backdrop-blur-sm">
          {resolvedItems.map((item) => (
            <NavigationMenuItem key={item.label} className="relative">
              {item.subItems?.length ? (
                <>
                  <NavigationMenuTrigger
                    aria-label={item.label}
                    className="inline-flex h-10 flex-row items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-[#281349]/15 bg-white px-3 text-sm font-bold text-[#281349] shadow-[0_2px_0_rgba(40,19,73,0.14)] transition-[background-color,transform,color] duration-150 ease-out hover:bg-[#f4ecff] hover:text-[#b40000] active:scale-[0.97] data-[state=open]:bg-[#f4ecff] data-[state=open]:text-[#b40000] sm:h-11 sm:px-4 sm:text-base"
                  >
                    <Menu className="size-5" aria-hidden="true" />
                    {item.label}
                  </NavigationMenuTrigger>
                  <NavigationMenuContent className="absolute bottom-[calc(100%+12px)] left-1/2 z-70 w-48 -translate-x-1/2 rounded-xl border border-[#281349]/15 bg-white p-2 shadow-[0_8px_30px_rgba(40,19,73,0.2)]">
                    <ul className="grid gap-1">
                      {item.subItems.map((subItem) => (
                        <li key={subItem.label}>
                          <NavigationMenuLink href={subItem.href} className="block rounded-lg px-3 py-2.5 text-sm font-bold text-[#281349] transition-colors hover:bg-[#f4ecff] hover:text-[#b40000] focus-visible:bg-[#f4ecff] focus-visible:text-[#b40000] focus-visible:outline-none">
                            {subItem.label}
                          </NavigationMenuLink>
                        </li>
                      ))}
                    </ul>
                  </NavigationMenuContent>
                </>
              ) : (
                <NavigationMenuLink
                  active={item.label === resolvedActiveItem}
                  aria-current={item.label === resolvedActiveItem ? 'page' : undefined}
                  href={item.href}
                  onClick={item.onClick}
                  aria-label={item.label === t('nav.home') ? t('nav.home') : undefined}
                  className={`flex h-10 items-center justify-center gap-1.5 rounded-lg border px-3 text-sm font-bold shadow-[0_2px_0_rgba(40,19,73,0.14)] transition-[background-color,transform,color] duration-150 ease-out active:scale-[0.97] sm:h-11 sm:px-4 sm:text-base ${item.variant === 'action' ? 'border-black bg-black text-white shadow-[0_2px_0_rgba(0,0,0,0.55)] hover:bg-[#242424]' : 'border-[#281349]/15 bg-white text-[#281349] hover:bg-[#f4ecff] hover:text-[#b40000]'}`}
                >
                  {item.label === t('nav.home') ? <img src={maximaLogo} alt="" aria-hidden="true" className="h-8 w-7 object-contain sm:h-9 sm:w-8" /> : <>{item.icon}{item.label}</>}
                </NavigationMenuLink>
              )}
            </NavigationMenuItem>
          ))}
        </NavigationMenuList>
      </NavigationMenu>
    )
  }

  return (
    <NavigationMenu
      aria-label={t('nav.primary')}
      className="!max-w-[calc(100vw-20px)] font-['Poppins',sans-serif] max-sm:!pl-[72px] max-sm:!pr-1.5"
      style={{ ...navbarStyles.nav, ...(floating ? navbarStyles.floating : {}) }}
    >
      <div style={navbarStyles.wheelAnchor}>
        <Wheel style={navbarStyles.wheel} />
      </div>

      <NavigationMenuList className="max-sm:!gap-2" style={navbarStyles.links}>
        {children ??
          resolvedItems.map((item) => (
            <NavigationMenuItem key={item.label} className="relative">
              {item.subItems?.length ? (
                <>
                  <NavigationMenuTrigger
                    className={`${linkHoverClass} bg-transparent p-0`}
                    style={{
                      ...navbarStyles.link,
                      ...(item.label === resolvedActiveItem ? navbarStyles.activeLink : {}),
                    }}
                  >
                    {item.icon}
                    {item.label}
                    <ChevronDown className="size-3 transition-transform group-data-[state=open]:rotate-180" />
                  </NavigationMenuTrigger>
                  <NavigationMenuContent className="absolute bottom-[calc(100%+16px)] left-1/2 z-70 w-44 -translate-x-1/2 rounded-xl border border-[#281349]/10 bg-white p-2 shadow-[0_8px_30px_rgba(40,19,73,0.2)]">
                    <ul className="grid gap-1">
                      {item.subItems.map((subItem) => (
                        <li key={subItem.label}>
                          <NavigationMenuLink
                            href={subItem.href}
                            className="block rounded-lg px-3 py-2.5 text-sm font-bold text-[#281349] transition-colors hover:bg-[#f4ecff] hover:text-[#b40000] focus-visible:bg-[#f4ecff] focus-visible:text-[#b40000] focus-visible:outline-none"
                          >
                            {subItem.label}
                          </NavigationMenuLink>
                        </li>
                      ))}
                    </ul>
                  </NavigationMenuContent>
                </>
              ) : (
                <NavigationMenuLink
                  active={item.label === resolvedActiveItem}
                  aria-current={item.label === resolvedActiveItem ? 'page' : undefined}
                  href={item.href}
                  onClick={item.onClick}
                  className={`${linkHoverClass} ${
                    item.variant === 'action'
                      ? 'hover:!bg-[#bd381e] hover:!text-white focus-visible:!text-white active:translate-y-0.5'
                      : ''
                  }`}
                  style={{
                    ...navbarStyles.link,
                    ...(item.label === resolvedActiveItem ? navbarStyles.activeLink : {}),
                    ...(item.variant === 'action' ? navbarStyles.actionLink : {}),
                  }}
                >
                  {item.icon}
                  {item.label}
                </NavigationMenuLink>
              )}
            </NavigationMenuItem>
          ))}
      </NavigationMenuList>
    </NavigationMenu>
  )
}
