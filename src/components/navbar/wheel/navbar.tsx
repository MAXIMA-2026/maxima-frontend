import type { CSSProperties, MouseEventHandler, ReactNode } from 'react'

import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
} from '@/components/ui/navigation-menu'
import Wheel from './wheel'

type NavigationItem = {
  label: string
  href: string
  icon?: ReactNode
  onClick?: MouseEventHandler<HTMLAnchorElement>
  variant?: 'link' | 'action'
}

type NavbarProps = {
  activeItem?: string
  children?: ReactNode
  floating?: boolean
  items?: NavigationItem[]
}

const defaultItems: NavigationItem[] = [
  { label: 'Home', href: '#hero' },
  { label: 'About', href: '#about' },
  { label: 'Timeline', href: '#timeline' },
  { label: 'FAQ', href: '#faq' },
]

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
    zIndex: 60,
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
  items = defaultItems,
}: NavbarProps) {
  return (
    <NavigationMenu
      aria-label="Primary navigation"
      className="!max-w-[calc(100vw-20px)] max-sm:!pl-[72px] max-sm:!pr-1.5"
      style={{ ...navbarStyles.nav, ...(floating ? navbarStyles.floating : {}) }}
    >
      <div style={navbarStyles.wheelAnchor}>
        <Wheel style={navbarStyles.wheel} />
      </div>

      <NavigationMenuList className="max-sm:!gap-2" style={navbarStyles.links}>
        {children ??
          items.map((item) => (
            <NavigationMenuItem key={item.label}>
              <NavigationMenuLink
                active={item.label === activeItem}
                aria-current={item.label === activeItem ? 'page' : undefined}
                href={item.href}
                onClick={item.onClick}
                className={`${linkHoverClass} ${
                  item.variant === 'action'
                    ? 'hover:!bg-[#bd381e] hover:!text-white focus-visible:!text-white active:translate-y-0.5'
                    : ''
                }`}
                style={{
                  ...navbarStyles.link,
                  ...(item.label === activeItem ? navbarStyles.activeLink : {}),
                  ...(item.variant === 'action' ? navbarStyles.actionLink : {}),
                }}
              >
                {item.icon}
                {item.label}
              </NavigationMenuLink>
            </NavigationMenuItem>
          ))}
      </NavigationMenuList>
    </NavigationMenu>
  )
}
