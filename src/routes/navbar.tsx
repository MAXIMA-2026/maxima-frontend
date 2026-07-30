import { createFileRoute } from '@tanstack/react-router'
import { ChevronDown, Compass, MapPin, Users } from 'lucide-react'
import type { CSSProperties } from 'react'

import Navbar from '@/components/navbar/wheel/navbar'
import {
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuTrigger,
} from '@/components/ui/navigation-menu'

export const Route = createFileRoute('/navbar')({
  component: NavbarGalleryPage,
})

const styles = {
  page: {
    minHeight: '100vh',
    boxSizing: 'border-box',
    padding: '56px 24px 144px',
    backgroundColor: '#303030',
    color: '#ffffff',
    fontFamily: 'Poppins, sans-serif',
  },
  content: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 44,
    margin: '0 auto',
    maxWidth: 720,
  },
  heading: {
    margin: 0,
    fontSize: 28,
  },
  description: {
    margin: '-28px 0 0',
    color: 'rgba(255, 255, 255, 0.7)',
    textAlign: 'center',
  },
  variant: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 14,
    width: '100%',
  },
  label: {
    margin: 0,
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 12,
    fontWeight: 700,
    letterSpacing: '0.12em',
    textTransform: 'uppercase',
  },
  customLink: {
    color: '#281349',
    fontSize: 16,
    fontWeight: 700,
    textDecoration: 'none',
  },
  customActiveLink: {
    color: '#b40000',
  },
  menuTrigger: {
    display: 'flex',
    alignItems: 'center',
    gap: 4,
    padding: 0,
    border: 0,
    background: 'transparent',
    color: '#281349',
    cursor: 'pointer',
    fontFamily: 'inherit',
    fontSize: 16,
    fontWeight: 700,
  },
  menuContent: {
    position: 'absolute',
    top: 'calc(100% + 12px)',
    left: 0,
    display: 'flex',
    flexDirection: 'column',
    minWidth: 180,
    padding: 10,
    border: '1px solid rgba(40, 19, 73, 0.12)',
    borderRadius: 12,
    backgroundColor: '#ffffff',
    boxShadow: '0 12px 28px rgba(0, 0, 0, 0.2)',
  },
  menuContentLink: {
    padding: '9px 10px',
    borderRadius: 8,
    color: '#281349',
    fontSize: 14,
    fontWeight: 600,
    textDecoration: 'none',
  },
} satisfies Record<string, CSSProperties>

const linkHoverClass =
  'inline-flex transition-colors duration-200 ease-out hover:!text-[#b40000] focus-visible:!text-[#b40000] focus-visible:outline-none'

const menuItemHoverClass =
  'group flex items-center gap-2 transition-[background-color,color,transform] duration-200 ease-out hover:translate-x-0.5 hover:!bg-[#f4edff] hover:!text-[#b40000] focus-visible:translate-x-0.5 focus-visible:!bg-[#f4edff] focus-visible:!text-[#b40000] focus-visible:outline-none'

function NavbarGalleryPage() {
  return (
    <main style={styles.page}>
      <div style={styles.content}>
        <h1 style={styles.heading}>Navbar variants</h1>
        <p style={styles.description}>
          The wheel stays interactive in every variant. Use items for simple links or children for composed shadcn navigation menu content.
        </p>

        <section style={styles.variant}>
          <p style={styles.label}>Default links</p>
          <Navbar />
        </section>

        <section style={styles.variant}>
          <p style={styles.label}>Custom shadcn menu items</p>
          <Navbar activeItem="Tickets">
            <NavigationMenuItem>
              <NavigationMenuTrigger className={linkHoverClass} style={styles.menuTrigger}>
                Explore <ChevronDown className="transition-transform duration-200 ease-out group-data-[state=open]:rotate-180" size={15} />
              </NavigationMenuTrigger>
              <NavigationMenuContent style={styles.menuContent}>
                <NavigationMenuLink className={menuItemHoverClass} href="#overview" style={styles.menuContentLink}>
                  <Compass className="shrink-0 transition-transform duration-200 group-hover:scale-110" size={16} />
                  Overview
                </NavigationMenuLink>
                <NavigationMenuLink className={menuItemHoverClass} href="#speakers" style={styles.menuContentLink}>
                  <Users className="shrink-0 transition-transform duration-200 group-hover:scale-110" size={16} />
                  Speakers
                </NavigationMenuLink>
                <NavigationMenuLink className={menuItemHoverClass} href="#venue" style={styles.menuContentLink}>
                  <MapPin className="shrink-0 transition-transform duration-200 group-hover:scale-110" size={16} />
                  Venue
                </NavigationMenuLink>
              </NavigationMenuContent>
            </NavigationMenuItem>
            <NavigationMenuItem>
              <NavigationMenuLink className={linkHoverClass} href="#schedule" style={styles.customLink}>
                Schedule
              </NavigationMenuLink>
            </NavigationMenuItem>
            <NavigationMenuItem>
              <NavigationMenuLink
                active
                className={linkHoverClass}
                href="#tickets"
                style={{ ...styles.customLink, ...styles.customActiveLink }}
              >
                Tickets
              </NavigationMenuLink>
            </NavigationMenuItem>
          </Navbar>
        </section>
      </div>

      <Navbar
        floating
        activeItem="Tickets"
        items={[
          { label: 'Home', href: '#hero' },
          { label: 'Events', href: '#events' },
          { label: 'Tickets', href: '#tickets' },
        ]}
      />
    </main>
  )
}
