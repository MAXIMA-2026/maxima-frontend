export const SITE_URL = (
  import.meta.env.VITE_SITE_URL || 'https://maximaumn.com'
).replace(/\/$/, '')

export const SITE_NAME = 'MAXIMA 2026'
export const HOME_TITLE = 'MAXIMA 2026 — Malam Ekspresi Mahasiswa UMN'
export const HOME_DESCRIPTION =
  "Discover MAXIMA 2026, UMN's largest event series for new students to explore campus organizations, activities, and communities."
export const SOCIAL_IMAGE_URL =
  'https://assets.maximaumn.com/femxm/2026-v1/highlightPhotos/highlight1.webp'

export const defaultSeoMeta = [
  { title: SITE_NAME },
  { name: 'robots', content: 'noindex, nofollow' },
]

export const homeSeoMeta = [
  { title: HOME_TITLE },
  { name: 'description', content: HOME_DESCRIPTION },
  {
    name: 'robots',
    content: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
  },
  { property: 'og:type', content: 'website' },
  { property: 'og:site_name', content: SITE_NAME },
  { property: 'og:title', content: HOME_TITLE },
  { property: 'og:description', content: HOME_DESCRIPTION },
  { property: 'og:url', content: `${SITE_URL}/` },
  { property: 'og:image', content: SOCIAL_IMAGE_URL },
  { property: 'og:image:alt', content: 'MAXIMA UMN event highlight' },
  { property: 'og:locale', content: 'en_ID' },
  { property: 'og:locale:alternate', content: 'id_ID' },
  { name: 'twitter:card', content: 'summary_large_image' },
  { name: 'twitter:title', content: HOME_TITLE },
  { name: 'twitter:description', content: HOME_DESCRIPTION },
  { name: 'twitter:image', content: SOCIAL_IMAGE_URL },
  { name: 'twitter:image:alt', content: 'MAXIMA UMN event highlight' },
]

export const homeSeoLinks = [{ rel: 'canonical', href: `${SITE_URL}/` }]

function indexablePageSeoMeta(title: string, description: string) {
  return [
    { title },
    { name: 'description', content: description },
    {
      name: 'robots',
      content: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    },
  ]
}

export const mahasiswaGatewaySeoMeta = indexablePageSeoMeta(
  'MAXIMA 2026 Mahasiswa Baru — Register or Log in',
  'Register for MAXIMA 2026 as a new UMN student, or log in to your existing student account.',
)

export const mahasiswaGatewaySeoLinks = [{ rel: 'canonical', href: `${SITE_URL}/mahasiswa` }]

export const mahasiswaRegistrationSeoMeta = indexablePageSeoMeta(
  'Register for MAXIMA 2026 — Mahasiswa Baru UMN',
  'Create your MAXIMA 2026 account for Mahasiswa Baru UMN.',
)

export const mahasiswaRegistrationSeoLinks = [
  { rel: 'canonical', href: `${SITE_URL}/register/mahasiswa` },
]

export const mahasiswaLoginSeoMeta = indexablePageSeoMeta(
  'Log in to MAXIMA 2026 — Mahasiswa Baru UMN',
  'Log in to your MAXIMA 2026 Mahasiswa Baru UMN account.',
)

export const mahasiswaLoginSeoLinks = [
  { rel: 'canonical', href: `${SITE_URL}/login/mahasiswa` },
]

export const homeStructuredData = JSON.stringify([
  {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${SITE_URL}/#organization`,
    name: 'MAXIMA UMN',
    url: `${SITE_URL}/`,
    logo: `${SITE_URL}/maxima-coin-logo.svg`,
    email: 'support@mail.maximaumn.com',
    sameAs: ['https://www.instagram.com/maximaumn'],
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Jl. Scientia Boulevard, Serpong',
      addressLocality: 'Tangerang',
      addressRegion: 'Banten',
      postalCode: '15810',
      addressCountry: 'ID',
    },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'Event',
    '@id': `${SITE_URL}/#event`,
    name: HOME_TITLE,
    description: HOME_DESCRIPTION,
    url: `${SITE_URL}/`,
    image: [SOCIAL_IMAGE_URL],
    startDate: '2026-08-22',
    endDate: '2026-09-26',
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    location: {
      '@type': 'Place',
      name: 'Universitas Multimedia Nusantara',
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'Jl. Scientia Boulevard, Serpong',
        addressLocality: 'Tangerang',
        addressRegion: 'Banten',
        postalCode: '15810',
        addressCountry: 'ID',
      },
    },
    organizer: { '@id': `${SITE_URL}/#organization` },
  },
])
